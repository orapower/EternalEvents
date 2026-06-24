import { Router } from 'express';
import { body, query } from 'express-validator';
import { authenticate } from '../middleware/authenticate';
import { handleValidationErrors } from '../middleware/validate';
import * as notesController from '../controllers/notesController';

const router = Router();

router.use(authenticate);

router.get(
  '/',
  [
    query('notableType').isIn(['wedding', 'event', 'guest']).withMessage('notableType required'),
    query('notableId').isUUID().withMessage('notableId must be a UUID'),
  ],
  handleValidationErrors,
  notesController.list
);

router.post(
  '/',
  [
    body('notableType').isIn(['wedding', 'event', 'guest']),
    body('notableId').isUUID(),
    body('body').notEmpty().withMessage('Note body is required'),
  ],
  handleValidationErrors,
  notesController.create
);

router.put(
  '/:noteId',
  [body('body').notEmpty()],
  handleValidationErrors,
  notesController.update
);

router.delete('/:noteId', notesController.remove);

export default router;
