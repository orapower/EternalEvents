import { Response } from 'express';
import { AuthRequest } from '../types';
import { Wedding } from '../db/models/Wedding';
import { User } from '../db/models/User';
import { WeddingUser } from '../db/models/WeddingUser';
import { Guest } from '../db/models/Guest';
import { Event } from '../db/models/Event';

export async function listWeddings(req: AuthRequest, res: Response) {
  const page = (req.query.page as number | undefined) ?? 1;
  const pageSize = (req.query.pageSize as number | undefined) ?? 20;
  const offset = (page - 1) * pageSize;

  const { count, rows } = await Wedding.findAndCountAll({
    limit: pageSize,
    offset,
    order: [['createdAt', 'DESC']],
  });

  const data = await Promise.all(
    rows.map(async (wedding) => {
      const [guestCount, eventCount] = await Promise.all([
        Guest.count({ where: { weddingId: wedding.id } }),
        Event.count({ where: { weddingId: wedding.id } }),
      ]);
      return { ...wedding.toJSON(), guestCount, eventCount };
    })
  );

  return res.status(200).json({
    data,
    meta: { page, pageSize, total: count, totalPages: Math.ceil(count / pageSize) },
  });
}

export async function getWedding(req: AuthRequest, res: Response) {
  const { weddingId } = req.params;

  const wedding = await Wedding.findByPk(weddingId);
  if (!wedding) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Wedding not found' } });
  }

  const [guestCount, eventCount, editors] = await Promise.all([
    Guest.count({ where: { weddingId } }),
    Event.count({ where: { weddingId } }),
    WeddingUser.findAll({
      where: { weddingId },
      include: [{ model: User, attributes: ['id', 'name', 'email'] }],
    }),
  ]);

  const editorData = (editors as any[]).map(m => ({
    id: m.User.id,
    name: m.User.name,
    email: m.User.email,
    isOwner: m.isOwner,
  }));

  return res.status(200).json({
    data: { ...wedding.toJSON(), guestCount, eventCount, editors: editorData },
  });
}

export async function listUsers(req: AuthRequest, res: Response) {
  const page = (req.query.page as number | undefined) ?? 1;
  const pageSize = (req.query.pageSize as number | undefined) ?? 20;
  const offset = (page - 1) * pageSize;

  const { count, rows } = await User.findAndCountAll({
    limit: pageSize,
    offset,
    order: [['createdAt', 'DESC']],
    attributes: ['id', 'name', 'email', 'role', 'createdAt'],
  });

  return res.status(200).json({
    data: rows,
    meta: { page, pageSize, total: count, totalPages: Math.ceil(count / pageSize) },
  });
}

export async function updateUser(req: AuthRequest, res: Response) {
  const { userId } = req.params;
  const { role, name } = req.body;

  if (userId === req.user!.id && role === 'editor') {
    return res.status(400).json({
      error: { code: 'BAD_REQUEST', message: 'Admin cannot demote themselves' },
    });
  }

  const user = await User.findByPk(userId);
  if (!user) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'User not found' } });
  }

  if (role !== undefined) user.role = role;
  if (name !== undefined) user.name = name;
  await user.save();

  return res.status(200).json({
    data: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
}
