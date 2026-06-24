import { Response } from 'express';
import { AuthRequest, PaginatedResponse } from '../types';
import { Guest } from '../db/models/Guest';
import { Invitation } from '../db/models/Invitation';
import { Event } from '../db/models/Event';

async function guestWithInvitations(guest: Guest) {
  const invitations = await Invitation.findAll({
    where: { guestId: guest.id },
    include: [{ model: Event, as: 'event', attributes: ['id', 'name', 'eventDatetime'] }],
  });

  const invitationData = invitations.map((inv: any) => ({
    invitationId: inv.id,
    event: inv.event,
    status: inv.status,
  }));

  return { ...guest.toJSON(), invitations: invitationData };
}

export async function list(req: AuthRequest, res: Response) {
  const { weddingId } = req.params;
  const page = (req.query.page as number | undefined) ?? 1;
  const pageSize = (req.query.pageSize as number | undefined) ?? 50;
  const offset = (page - 1) * pageSize;

  const { count, rows } = await Guest.findAndCountAll({
    where: { weddingId },
    order: [['name', 'ASC']],
    limit: pageSize,
    offset,
  });

  const data = await Promise.all(rows.map(guestWithInvitations));

  return res.status(200).json({
    data,
    meta: {
      page,
      pageSize,
      total: count,
      totalPages: Math.ceil(count / pageSize),
    },
  });
}

export async function create(req: AuthRequest, res: Response) {
  const { weddingId } = req.params;
  const { name, contactEmail, contactPhone, invitedBy } = req.body;

  const guest = await Guest.create({
    weddingId,
    name,
    contactEmail: contactEmail ?? null,
    contactPhone: contactPhone ?? null,
    invitedBy,
  });

  return res.status(201).json({ data: await guestWithInvitations(guest) });
}

export async function getOne(req: AuthRequest, res: Response) {
  const { weddingId, guestId } = req.params;

  const guest = await Guest.findOne({ where: { id: guestId, weddingId } });
  if (!guest) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Guest not found' } });
  }

  return res.status(200).json({ data: await guestWithInvitations(guest) });
}

export async function update(req: AuthRequest, res: Response) {
  const { weddingId, guestId } = req.params;
  const { name, contactEmail, contactPhone, invitedBy } = req.body;

  const guest = await Guest.findOne({ where: { id: guestId, weddingId } });
  if (!guest) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Guest not found' } });
  }

  if (name !== undefined) guest.name = name;
  if (contactEmail !== undefined) guest.contactEmail = contactEmail;
  if (contactPhone !== undefined) guest.contactPhone = contactPhone;
  if (invitedBy !== undefined) guest.invitedBy = invitedBy;
  await guest.save();

  return res.status(200).json({ data: await guestWithInvitations(guest) });
}

export async function remove(req: AuthRequest, res: Response) {
  const { weddingId, guestId } = req.params;

  const guest = await Guest.findOne({ where: { id: guestId, weddingId } });
  if (!guest) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Guest not found' } });
  }

  await guest.destroy();
  return res.status(204).send();
}
