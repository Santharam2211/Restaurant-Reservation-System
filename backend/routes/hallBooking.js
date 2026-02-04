import express from 'express';
import {
  createHallBooking,
  getUserHallBookings,
  getAllHallBookings,
  updateHallBookingStatus,
  getHallBookingById,
} from '../controllers/hallBookingController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, createHallBooking);
router.get('/user', protect, getUserHallBookings);
router.get('/all', protect, admin, getAllHallBookings);
router.get('/:id', protect, getHallBookingById);
router.put('/:id', protect, admin, updateHallBookingStatus);

export default router;
