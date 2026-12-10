import express from 'express';
import {
  deleteAttendanceRecord,
  getAttendanceByDate,
  getAttendanceRecords,
  markAttendanceBulk,
  updateAttendanceRecord,
} from '../controllers/attendanceController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getAttendanceRecords);
router.get('/date/:date', getAttendanceByDate);
router.post('/bulk', markAttendanceBulk);
router.put('/:id', updateAttendanceRecord);
router.delete('/:id', deleteAttendanceRecord);

export default router;
