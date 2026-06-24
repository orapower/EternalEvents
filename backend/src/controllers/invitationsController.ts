import { Response } from 'express';
import { AuthRequest } from '../types';
import { Invitation } from '../db/models/Invitation';
import { Guest } from '../db/models/Guest';
import { Event } from '../db/models/Event';
import { WeddingUser } from '../db/models/WeddingUser';

export async function list(req: AuthRequest, res: Response) {
  const { weddingId } = req.params;
  const { eventId, guestId, status } = req.query as Record<string, string | undefined>;

  const guestIds = (
    await Guest.findAll({ where: { weddingId }, attributes: ['id'] })
  ).map(g => g.id);

  const where: Record<string, any> = { guestId: guestIds };
  if (eventId) where.eventId = eventId;
  if (guestId) where.guestId = guestId;
  if (status) where.status = status;

  const invitations = await Invitation.findAll({
    where,
    include: [
      { model: Guest, attributes: ['id', 'name', 'invitedBy'] },
      { model: Event, as: 'event', attributes: ['id', 'name', 'eventDatetime'] },
    ],
  });

  return res.status(200).json({ data: invitations });
}

export async function create(req: AuthRequest, res: Response) {
  const { weddingId } = req.params;
  const { guestId, eventId } = req.body;

  const [guest, event] = await Promise.all([
    Guest.findOne({ where: { id: guestId, weddingId } }),
    Event.findOne({ where: { id: eventId, weddingId } }),
  ]);

  if (!guest) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Guest not found in this wedding' } });
  }
  if (!event) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Event not found in this wedding' } });
  }

  try {
    const invitation = await Invitation.create({ guestId, eventId, status: 'newly_added' });
    return res.status(201).json({ data: invitation });
  } catch (err: any) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ error: { code: 'CONFLICT', message: 'Guest already assigned to this event' } });
    }
    throw err;
  }
}

export async function updateStatus(req: AuthRequest, res: Response) {
  const { weddingId, invitationId } = req.params;
  const { status } = req.body;

  const guestIds = (
    await Guest.findAll({ where: { weddingId }, attributes: ['id'] })
  ).map(g => g.id);

  const invitation = await Invitation.findOne({
    where: { id: invitationId, guestId: guestIds },
  });

  if (!invitation) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Invitation not found' } });
  }

  invitation.status = status;
  await invitation.save();

  return res.status(200).json({ data: invitation });
}

export async function remove(req: AuthRequest, res: Response) {
  const { weddingId, invitationId } = req.params;

  const guestIds = (
    await Guest.findAll({ where: { weddingId }, attributes: ['id'] })
  ).map(g => g.id);

  const invitation = await Invitation.findOne({
    where: { id: invitationId, guestId: guestIds },
  });

  if (!invitation) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Invitation not found' } });
  }

  await invitation.destroy();
  return res.status(204).send();
}

export async function removeByGuest(req: AuthRequest, res: Response) {
  const { weddingId, guestId } = req.params;

  const guest = await Guest.findOne({ where: { id: guestId, weddingId } });
  if (!guest) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Guest not found' } });
  }

  await Invitation.destroy({ where: { guestId } });
  return res.status(204).send();
}

export async function removeByEvent(req: AuthRequest, res: Response) {
  const { weddingId, eventId } = req.params;

  const event = await Event.findOne({ where: { id: eventId, weddingId } });
  if (!event) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Event not found' } });
  }

  await Invitation.destroy({ where: { eventId } });
  return res.status(204).send();
}
