import express from 'express';
import {
  createReservation,
  getUserReservations,
  getAllReservations,
  updateReservationStatus,
  getReservationById,
} from '../controllers/reservationController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, createReservation);
router.get('/user', protect, getUserReservations);
router.get('/all', protect, admin, getAllReservations);
router.get('/:id', protect, getReservationById);
router.put('/:id', protect, admin, updateReservationStatus);

export default router;
