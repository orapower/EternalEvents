import { Router } from 'express';
import { body, query } from 'express-validator';
import { authenticate } from '../middleware/authenticate';
import { requireWeddingEditor } from '../middleware/authorize';
import { handleValidationErrors } from '../middleware/validate';
import * as invitationsController from '../controllers/invitationsController';

const router = Router({ mergeParams: true });

router.use(authenticate);
router.use(requireWeddingEditor());

router.get(
  '/',
  [
    query('eventId').optional().isUUID(),
    query('guestId').optional().isUUID(),
    query('status').optional().isIn(['newly_added', 'invited', 'accepted', 'declined']),
  ],
  handleValidationErrors,
  invitationsController.list
);

router.post(
  '/',
  [
    body('guestId').isUUID().withMessage('Valid guestId required'),
    body('eventId').isUUID().withMessage('Valid eventId required'),
  ],
  handleValidationErrors,
  invitationsController.create
);

router.put(
  '/:invitationId',
  [body('status').isIn(['newly_added', 'invited', 'accepted', 'declined'])],
  handleValidationErrors,
  invitationsController.updateStatus
);

router.delete('/:invitationId', invitationsController.remove);

export default router;
