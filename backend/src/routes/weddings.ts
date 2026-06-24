import { Router } from 'express';
import { body, param } from 'express-validator';
import { authenticate } from '../middleware/authenticate';
import { requireWeddingEditor } from '../middleware/authorize';
import { handleValidationErrors } from '../middleware/validate';
import * as weddingsController from '../controllers/weddingsController';

const router = Router();

router.use(authenticate);

router.get('/', weddingsController.list);

router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 255 }),
    body('weddingDate').isISO8601().withMessage('Valid date is required (YYYY-MM-DD)'),
    body('description').optional({ nullable: true }).isString(),
  ],
  handleValidationErrors,
  weddingsController.create
);

router.get(
  '/:weddingId',
  requireWeddingEditor(),
  weddingsController.getOne
);

router.put(
  '/:weddingId',
  requireWeddingEditor(),
  [
    body('name').optional().trim().notEmpty().isLength({ max: 255 }),
    body('weddingDate').optional().isISO8601(),
    body('description').optional({ nullable: true }).isString(),
  ],
  handleValidationErrors,
  weddingsController.update
);

router.delete('/:weddingId', requireWeddingEditor(), weddingsController.remove);

router.get('/:weddingId/dashboard', requireWeddingEditor(), weddingsController.dashboard);
router.get('/:weddingId/summary', requireWeddingEditor(), weddingsController.summary);

router.get('/:weddingId/users', requireWeddingEditor(), weddingsController.listEditors);

router.post(
  '/:weddingId/users',
  requireWeddingEditor(),
  [body('email').isEmail().normalizeEmail()],
  handleValidationErrors,
  weddingsController.addEditor
);

router.delete(
  '/:weddingId/users/:userId',
  requireWeddingEditor(),
  weddingsController.removeEditor
);

export default router;
