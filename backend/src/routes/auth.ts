import { Router } from 'express';
import { body } from 'express-validator';
import { handleValidationErrors } from '../middleware/validate';
import { verifyCaptcha } from '../middleware/captcha';
import * as authController from '../controllers/authController';
import { authenticate } from '../middleware/authenticate';

const router = Router();

router.post(
  '/register',
  verifyCaptcha,
  [
    body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 255 }),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  ],
  handleValidationErrors,
  authController.register
);

router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  handleValidationErrors,
  authController.login
);

router.post('/logout', authController.logout);

router.post('/refresh', authController.refresh);

router.get('/me', authenticate, authController.me);

export default router;
