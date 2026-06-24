import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { WeddingUser } from '../db/models/WeddingUser';

export function requireAdmin() {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({
        error: { code: 'FORBIDDEN', message: 'Admin access required' },
      });
    }
    return next();
  };
}

export function requireWeddingEditor(paramName = 'weddingId') {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
      });
    }

    if (req.user.role === 'admin') {
      return next();
    }

    const weddingId = req.params[paramName];
    const membership = await WeddingUser.findOne({
      where: { weddingId, userId: req.user.id },
    });

    if (!membership) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Wedding not found' },
      });
    }

    return next();
  };
}
