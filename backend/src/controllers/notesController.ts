import { Response } from 'express';
import { AuthRequest } from '../types';
import { Note, NotableType } from '../db/models/Note';
import { User } from '../db/models/User';
import { Wedding } from '../db/models/Wedding';
import { Event } from '../db/models/Event';
import { Guest } from '../db/models/Guest';
import { WeddingUser } from '../db/models/WeddingUser';

async function resolveWeddingIdForNotable(
  notableType: NotableType,
  notableId: string
): Promise<string | null> {
  if (notableType === 'wedding') {
    const w = await Wedding.findByPk(notableId);
    return w ? w.id : null;
  }
  if (notableType === 'event') {
    const e = await Event.findByPk(notableId);
    return e ? e.weddingId : null;
  }
  if (notableType === 'guest') {
    const g = await Guest.findByPk(notableId);
    return g ? g.weddingId : null;
  }
  return null;
}

export async function list(req: AuthRequest, res: Response) {
  const { notableType, notableId } = req.query as { notableType: NotableType; notableId: string };

  const notes = await Note.findAll({
    where: { notableType, notableId },
    include: [{ model: User, as: 'author', attributes: ['id', 'name'] }],
    order: [['createdAt', 'DESC']],
  });

  return res.status(200).json({ data: notes });
}

export async function create(req: AuthRequest, res: Response) {
  const { notableType, notableId, body: noteBody } = req.body;
  const userId = req.user!.id;

  const weddingId = await resolveWeddingIdForNotable(notableType, notableId);
  if (!weddingId) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Notable entity not found' } });
  }

  if (req.user!.role !== 'admin') {
    const membership = await WeddingUser.findOne({ where: { weddingId, userId } });
    if (!membership) {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Access denied' } });
    }
  }

  const note = await Note.create({ notableType, notableId, userId, body: noteBody });
  const noteWithAuthor = await Note.findByPk(note.id, {
    include: [{ model: User, as: 'author', attributes: ['id', 'name'] }],
  });

  return res.status(201).json({ data: noteWithAuthor });
}

export async function update(req: AuthRequest, res: Response) {
  const { noteId } = req.params;
  const { body: noteBody } = req.body;
  const userId = req.user!.id;

  const note = await Note.findByPk(noteId);
  if (!note) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Note not found' } });
  }

  if (note.userId !== userId && req.user!.role !== 'admin') {
    return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Only the author may edit this note' } });
  }

  note.body = noteBody;
  if (!note.editedAt) note.editedAt = new Date();
  await note.save();

  const noteWithAuthor = await Note.findByPk(note.id, {
    include: [{ model: User, as: 'author', attributes: ['id', 'name'] }],
  });

  return res.status(200).json({ data: noteWithAuthor });
}

export async function remove(req: AuthRequest, res: Response) {
  const { noteId } = req.params;
  const userId = req.user!.id;

  const note = await Note.findByPk(noteId);
  if (!note) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Note not found' } });
  }

  if (note.userId !== userId && req.user!.role !== 'admin') {
    return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Only the author or admin may delete this note' } });
  }

  await note.destroy();
  return res.status(204).send();
}
