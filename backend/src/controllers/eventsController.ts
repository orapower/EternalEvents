import { Response } from 'express';
import { AuthRequest } from '../types';
import { Event } from '../db/models/Event';
import { Invitation } from '../db/models/Invitation';
import { Guest } from '../db/models/Guest';

export async function list(req: AuthRequest, res: Response) {
  const { weddingId } = req.params;
  const events = await Event.findAll({
    where: { weddingId },
    order: [['eventDatetime', 'ASC']],
    include: [{
      model: Invitation,
      as: 'invitations',
      include: [{ model: Guest, attributes: ['id', 'name', 'invitedBy'] }],
    }],
  });
  return res.status(200).json({ data: events });
}

export async function create(req: AuthRequest, res: Response) {
  const { weddingId } = req.params;
  const { name, eventDatetime, location } = req.body;

  const event = await Event.create({ weddingId, name, eventDatetime, location });
  return res.status(201).json({ data: event });
}

export async function getOne(req: AuthRequest, res: Response) {
  const { weddingId, eventId } = req.params;

  const event = await Event.findOne({ where: { id: eventId, weddingId } });
  if (!event) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Event not found' } });
  }

  const invitations = await Invitation.findAll({
    where: { eventId },
    include: [{ model: Guest, attributes: ['id', 'name', 'invitedBy'] }],
  });

  return res.status(200).json({ data: { ...event.toJSON(), invitations } });
}

export async function update(req: AuthRequest, res: Response) {
  const { weddingId, eventId } = req.params;
  const { name, eventDatetime, location } = req.body;

  const event = await Event.findOne({ where: { id: eventId, weddingId } });
  if (!event) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Event not found' } });
  }

  if (name !== undefined) event.name = name;
  if (eventDatetime !== undefined) event.eventDatetime = eventDatetime;
  if (location !== undefined) event.location = location;
  await event.save();

  return res.status(200).json({ data: event });
}

export async function remove(req: AuthRequest, res: Response) {
  const { weddingId, eventId } = req.params;

  const event = await Event.findOne({ where: { id: eventId, weddingId } });
  if (!event) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Event not found' } });
  }

  await event.destroy();
  return res.status(204).send();
}
