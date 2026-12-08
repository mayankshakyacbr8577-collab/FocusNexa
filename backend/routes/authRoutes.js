import express from 'express';
import rateLimit from 'express-rate-limit';
import {
  register,
  login,
  getMe,
  forgotPassword,
  resetPassword,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Password reset endpoints are sensitive — throttle per IP
const resetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many attempts. Please try again in 15 minutes.' },
});

router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', resetLimiter, forgotPassword);
router.put('/reset-password/:token', resetLimiter, resetPassword);
router.get('/me', protect, getMe);

export default router;
