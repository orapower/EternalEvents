import { Router } from 'express';
import { body } from 'express-validator';
import { authenticate } from '../middleware/authenticate';
import { requireWeddingEditor } from '../middleware/authorize';
import { handleValidationErrors } from '../middleware/validate';
import * as eventsController from '../controllers/eventsController';

const router = Router({ mergeParams: true });

router.use(authenticate);
router.use(requireWeddingEditor());

router.get('/', eventsController.list);

router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 255 }),
    body('eventDatetime').isISO8601().withMessage('Valid datetime required'),
    body('location').trim().notEmpty().withMessage('Location is required').isLength({ max: 500 }),
  ],
  handleValidationErrors,
  eventsController.create
);

router.get('/:eventId', eventsController.getOne);

router.put(
  '/:eventId',
  [
    body('name').optional().trim().notEmpty().isLength({ max: 255 }),
    body('eventDatetime').optional().isISO8601(),
    body('location').optional().trim().notEmpty().isLength({ max: 500 }),
  ],
  handleValidationErrors,
  eventsController.update
);

router.delete('/:eventId', eventsController.remove);

export default router;
