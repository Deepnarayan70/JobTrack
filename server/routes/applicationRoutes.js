import express from 'express';
import {
  createApplication,
  deleteApplication,
  getApplicationById,
  getApplications,
  getApplicationStats,
  updateApplication,
} from '../controllers/applicationController.js';
import { protect } from '../middleware/authMiddleware.js';
import { verifyCsrf } from '../middleware/csrfMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(verifyCsrf);

// Specific routes MUST be registered before dynamic /:id routes
router.get('/stats', getApplicationStats);

router.route('/').get(getApplications).post(createApplication);

router
  .route('/:id')
  .get(getApplicationById)
  .put(updateApplication)
  .delete(deleteApplication);

export default router;
