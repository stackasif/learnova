import express from 'express';
import {
  getSettings,
  importInstituteData,
  resetDemoData,
  updateSettings,
} from '../controllers/settingsController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getSettings);
router.put('/', updateSettings);
router.post('/import', importInstituteData);
router.post('/reset-demo', resetDemoData);

export default router;
