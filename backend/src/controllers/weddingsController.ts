import { Response } from 'express';
import { Op } from 'sequelize';
import { AuthRequest } from '../types';
import { Wedding } from '../db/models/Wedding';
import { WeddingUser } from '../db/models/WeddingUser';
import { Event } from '../db/models/Event';
import { Guest } from '../db/models/Guest';
import { Invitation } from '../db/models/Invitation';
import { Note } from '../db/models/Note';
import { User } from '../db/models/User';
import { sequelize } from '../db';

async function getWeddingWithCounts(weddingId: string, userId: string) {
  const membership = await WeddingUser.findOne({ where: { weddingId, userId } });
  const wedding = await Wedding.findByPk(weddingId);
  if (!wedding) return null;

  const [guestCount, eventCount] = await Promise.all([
    Guest.count({ where: { weddingId } }),
    Event.count({ where: { weddingId } }),
  ]);

  return { wedding, membership, guestCount, eventCount };
}

function weddingResponse(wedding: Wedding, membership: WeddingUser | null, guestCount: number, eventCount: number) {
  return {
    id: wedding.id,
    name: wedding.name,
    weddingDate: wedding.weddingDate,
    description: wedding.description,
    isOwner: membership?.isOwner ?? false,
    guestCount,
    eventCount,
    createdAt: wedding.createdAt,
    updatedAt: wedding.updatedAt,
  };
}

export async function list(req: AuthRequest, res: Response) {
  const userId = req.user!.id;
  const memberships = await WeddingUser.findAll({
    where: { userId },
    include: [{ model: Wedding, as: 'Wedding' }],
  });

  const results = await Promise.all(
    memberships.map(async (m) => {
      const weddingId = m.weddingId;
      const [guestCount, eventCount] = await Promise.all([
        Guest.count({ where: { weddingId } }),
        Event.count({ where: { weddingId } }),
      ]);
      const wedding = await Wedding.findByPk(weddingId);
      return weddingResponse(wedding!, m, guestCount, eventCount);
    })
  );

  return res.status(200).json({ data: results });
}

export async function create(req: AuthRequest, res: Response) {
  const { name, weddingDate, description } = req.body;
  const userId = req.user!.id;

  const wedding = await Wedding.create({ name, weddingDate, description: description ?? null });
  await WeddingUser.create({ weddingId: wedding.id, userId, isOwner: true });

  return res.status(201).json({
    data: weddingResponse(wedding, { isOwner: true } as WeddingUser, 0, 0),
  });
}

export async function getOne(req: AuthRequest, res: Response) {
  const { weddingId } = req.params;
  const userId = req.user!.id;

  const wedding = await Wedding.findByPk(weddingId);
  if (!wedding) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Wedding not found' } });
  }

  const membership = await WeddingUser.findOne({ where: { weddingId, userId } });
  const [guestCount, eventCount] = await Promise.all([
    Guest.count({ where: { weddingId } }),
    Event.count({ where: { weddingId } }),
  ]);

  const editorMemberships = await WeddingUser.findAll({
    where: { weddingId },
    include: [{ model: User, attributes: ['id', 'name', 'email'] }],
  });
  const editors = editorMemberships.map((m: any) => ({
    id: m.User.id,
    name: m.User.name,
    email: m.User.email,
    isOwner: m.isOwner,
  }));

  return res.status(200).json({
    data: { ...weddingResponse(wedding, membership, guestCount, eventCount), editors },
  });
}

export async function update(req: AuthRequest, res: Response) {
  const { weddingId } = req.params;
  const { name, weddingDate, description } = req.body;

  const wedding = await Wedding.findByPk(weddingId);
  if (!wedding) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Wedding not found' } });
  }

  if (name !== undefined) wedding.name = name;
  if (weddingDate !== undefined) wedding.weddingDate = weddingDate;
  if (description !== undefined) wedding.description = description;
  await wedding.save();

  const membership = await WeddingUser.findOne({ where: { weddingId, userId: req.user!.id } });
  const [guestCount, eventCount] = await Promise.all([
    Guest.count({ where: { weddingId } }),
    Event.count({ where: { weddingId } }),
  ]);

  return res.status(200).json({ data: weddingResponse(wedding, membership, guestCount, eventCount) });
}

export async function remove(req: AuthRequest, res: Response) {
  const { weddingId } = req.params;

  const membership = await WeddingUser.findOne({ where: { weddingId, userId: req.user!.id } });
  if (!membership?.isOwner) {
    return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Only the owner may delete the wedding' } });
  }

  await Wedding.destroy({ where: { id: weddingId } });
  return res.status(204).send();
}

export async function dashboard(req: AuthRequest, res: Response) {
  const { weddingId } = req.params;

  const events = await Event.findAll({
    where: { weddingId },
    order: [['eventDatetime', 'ASC']],
  });

  const eventsWithCounts = await Promise.all(
    events.map(async (event) => {
      const invitations = await Invitation.findAll({ where: { eventId: event.id } });
      const counts = {
        total: invitations.length,
        newlyAdded: invitations.filter(i => i.status === 'newly_added').length,
        invited: invitations.filter(i => i.status === 'invited').length,
        accepted: invitations.filter(i => i.status === 'accepted').length,
        declined: invitations.filter(i => i.status === 'declined').length,
      };
      return {
        id: event.id,
        name: event.name,
        eventDatetime: event.eventDatetime,
        location: event.location,
        counts,
      };
    })
  );

  return res.status(200).json({ data: eventsWithCounts });
}

export async function listEditors(req: AuthRequest, res: Response) {
  const { weddingId } = req.params;
  const memberships = await WeddingUser.findAll({
    where: { weddingId },
    include: [{ model: User, attributes: ['id', 'name', 'email'] }],
  });
  const editors = memberships.map((m: any) => ({
    id: m.User.id,
    name: m.User.name,
    email: m.User.email,
    isOwner: m.isOwner,
  }));
  return res.status(200).json({ data: editors });
}

export async function addEditor(req: AuthRequest, res: Response) {
  const { weddingId } = req.params;
  const { email } = req.body;

  const user = await User.findOne({ where: { email } });
  if (!user) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'No user found with that email' } });
  }

  const existing = await WeddingUser.findOne({ where: { weddingId, userId: user.id } });
  if (existing) {
    return res.status(409).json({ error: { code: 'CONFLICT', message: 'User already has access to this wedding' } });
  }

  await WeddingUser.create({ weddingId, userId: user.id, isOwner: false });
  return res.status(200).json({ data: { id: user.id, name: user.name, email: user.email, isOwner: false } });
}

export async function removeEditor(req: AuthRequest, res: Response) {
  const { weddingId, userId } = req.params;

  const requestorMembership = await WeddingUser.findOne({ where: { weddingId, userId: req.user!.id } });
  if (!requestorMembership?.isOwner) {
    return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Only the owner may remove editors' } });
  }

  const allEditors = await WeddingUser.findAll({ where: { weddingId } });
  if (allEditors.length <= 1) {
    return res.status(400).json({ error: { code: 'BAD_REQUEST', message: 'Cannot remove the sole editor' } });
  }

  const target = await WeddingUser.findOne({ where: { weddingId, userId } });
  if (!target) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Editor not found' } });
  }

  await target.destroy();
  return res.status(204).send();
}

export async function summary(req: AuthRequest, res: Response) {
  const { weddingId } = req.params;
  const userId = req.user!.id;

  const membership = await WeddingUser.findOne({ where: { weddingId, userId } });
  if (!membership) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Wedding not found' } });
  }

  const [events, guests, weddingNotes] = await Promise.all([
    Event.findAll({ where: { weddingId }, order: [['eventDatetime', 'ASC']] }),
    Guest.findAll({ where: { weddingId }, order: [['name', 'ASC']] }),
    Note.findAll({
      where: { notableType: 'wedding', notableId: weddingId },
      order: [['createdAt', 'ASC']],
    }),
  ]);

  const eventsWithData = await Promise.all(
    events.map(async (event) => {
      const [invitations, notes] = await Promise.all([
        Invitation.findAll({ where: { eventId: event.id } }),
        Note.findAll({
          where: { notableType: 'event', notableId: event.id },
          order: [['createdAt', 'ASC']],
        }),
      ]);
      return {
        id: event.id,
        name: event.name,
        eventDatetime: event.eventDatetime,
        location: event.location,
        counts: {
          total: invitations.length,
          newlyAdded: invitations.filter(i => i.status === 'newly_added').length,
          invited: invitations.filter(i => i.status === 'invited').length,
          accepted: invitations.filter(i => i.status === 'accepted').length,
          declined: invitations.filter(i => i.status === 'declined').length,
        },
        notes: notes.map(n => ({ id: n.id, body: n.body, createdAt: n.createdAt })),
      };
    })
  );

  const eventMap = new Map(events.map(e => [e.id, e.name]));

  const guestsWithData = await Promise.all(
    guests.map(async (guest) => {
      const [invitations, notes] = await Promise.all([
        Invitation.findAll({ where: { guestId: guest.id } }),
        Note.findAll({
          where: { notableType: 'guest', notableId: guest.id },
          order: [['createdAt', 'ASC']],
        }),
      ]);
      return {
        id: guest.id,
        name: guest.name,
        invitedBy: guest.invitedBy,
        contactEmail: guest.contactEmail,
        invitations: invitations.map(inv => ({
          invitationId: inv.id,
          eventId: inv.eventId,
          eventName: eventMap.get(inv.eventId) ?? '',
          status: inv.status,
        })),
        notes: notes.map(n => ({ id: n.id, body: n.body, createdAt: n.createdAt })),
      };
    })
  );

  return res.status(200).json({
    data: {
      events: eventsWithData,
      guests: guestsWithData,
      weddingNotes: weddingNotes.map(n => ({ id: n.id, body: n.body, createdAt: n.createdAt })),
    },
  });
}
