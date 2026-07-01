import express from 'express';
import {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaintStatus,
  assignComplaint,
  deleteComplaint,
  getDashboardKPIs
} from '../controllers/complaintController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// KPIs metrics route
router.get('/stats/kpis', protect, getDashboardKPIs);

// Base Complaint CRUDS
router.route('/')
  .post(protect, authorize('citizen'), createComplaint)
  .get(protect, getComplaints);

router.route('/:id')
  .get(protect, getComplaintById)
  .delete(protect, authorize('admin'), deleteComplaint);

// Specialized transitions routes
router.patch('/:id/status', protect, authorize('officer', 'admin'), updateComplaintStatus);
router.patch('/:id/assign', protect, authorize('admin'), assignComplaint);

export default router;
