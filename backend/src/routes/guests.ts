import { Router } from 'express';
import { body, query } from 'express-validator';
import { authenticate } from '../middleware/authenticate';
import { requireWeddingEditor } from '../middleware/authorize';
import { handleValidationErrors } from '../middleware/validate';
import * as guestsController from '../controllers/guestsController';
import * as invitationsController from '../controllers/invitationsController';

const router = Router({ mergeParams: true });

router.use(authenticate);
router.use(requireWeddingEditor());

router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('pageSize').optional().isInt({ min: 1, max: 200 }).toInt(),
  ],
  handleValidationErrors,
  guestsController.list
);

router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 255 }),
    body('invitedBy').isIn(['bride', 'groom']).withMessage('invitedBy must be bride or groom'),
    body('contactEmail').optional({ nullable: true }).isEmail().withMessage('Valid email format if provided'),
    body('contactPhone').optional({ nullable: true }).isString().isLength({ max: 50 }),
  ],
  handleValidationErrors,
  guestsController.create
);

router.get('/:guestId', guestsController.getOne);

router.put(
  '/:guestId',
  [
    body('name').optional().trim().notEmpty().isLength({ max: 255 }),
    body('invitedBy').optional().isIn(['bride', 'groom']),
    body('contactEmail').optional({ nullable: true }).isEmail(),
    body('contactPhone').optional({ nullable: true }).isString().isLength({ max: 50 }),
  ],
  handleValidationErrors,
  guestsController.update
);

router.delete('/:guestId', guestsController.remove);
router.delete('/:guestId/invitations', invitationsController.removeByGuest);

export default router;
