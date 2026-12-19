import { Router } from 'express';
import {
  register,
  login,
  getMe,
  updateMe,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';
import {
  registerValidator,
  loginValidator,
  updateProfileValidator,
} from '../validators/authValidators.js';

const router = Router();

router.post('/register', registerValidator, handleValidation, register);
router.post('/login', loginValidator, handleValidation, login);
router.get('/me', protect, getMe);
router.patch('/me', protect, updateProfileValidator, handleValidation, updateMe);

export default router;
