import { Router } from 'express';
import {
  getApplications,
  getDashboardStats,
  getApplicationById,
  createApplication,
  updateApplication,
  updateApplicationStatus,
  deleteApplication,
} from '../controllers/applicationController.js';
import { protect } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';
import {
  createApplicationValidator,
  updateApplicationValidator,
  applicationIdValidator,
  updateStatusValidator,
  listApplicationsValidator,
} from '../validators/applicationValidators.js';

const router = Router();

router.use(protect);

router.get('/stats', getDashboardStats);
router.get('/', listApplicationsValidator, handleValidation, getApplications);
router.post('/', createApplicationValidator, handleValidation, createApplication);
router.get('/:id', applicationIdValidator, handleValidation, getApplicationById);
router.put('/:id', updateApplicationValidator, handleValidation, updateApplication);
router.patch(
  '/:id/status',
  updateStatusValidator,
  handleValidation,
  updateApplicationStatus
);
router.delete('/:id', applicationIdValidator, handleValidation, deleteApplication);

export default router;
