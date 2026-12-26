import express from 'express';
import rateLimit from 'express-rate-limit';
import {
  getCsrfToken,
  getMe,
  login,
  logout,
  register,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { verifyCsrf } from '../middleware/csrfMiddleware.js';

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again after 15 minutes.',
  },
});

router.get('/csrf-token', getCsrfToken);
router.post('/register', authLimiter, verifyCsrf, register);
router.post('/login', authLimiter, verifyCsrf, login);
router.post('/logout', verifyCsrf, logout);
router.get('/me', protect, getMe);

export default router;
