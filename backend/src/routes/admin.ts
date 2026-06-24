import { Router } from 'express';
import { body, query } from 'express-validator';
import { authenticate } from '../middleware/authenticate';
import { requireAdmin } from '../middleware/authorize';
import { handleValidationErrors } from '../middleware/validate';
import * as adminController from '../controllers/adminController';

const router = Router();

router.use(authenticate);
router.use(requireAdmin());

router.get(
  '/weddings',
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('pageSize').optional().isInt({ min: 1, max: 100 }).toInt(),
  ],
  handleValidationErrors,
  adminController.listWeddings
);

router.get('/weddings/:weddingId', adminController.getWedding);

router.get(
  '/users',
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('pageSize').optional().isInt({ min: 1, max: 100 }).toInt(),
  ],
  handleValidationErrors,
  adminController.listUsers
);

router.patch(
  '/users/:userId',
  [body('role').optional().isIn(['editor', 'admin']), body('name').optional().trim().notEmpty()],
  handleValidationErrors,
  adminController.updateUser
);

export default router;
