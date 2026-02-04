import express from 'express';
import {
  getHallsByRestaurant,
  createHall,
  updateHall,
  deleteHall,
} from '../controllers/hallController.js';
import { protect, admin } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.get('/restaurant/:restaurantId', getHallsByRestaurant);
router.post('/', protect, admin, upload.single('image'), createHall);
router.put('/:id', protect, admin, upload.single('image'), updateHall);
router.delete('/:id', protect, admin, deleteHall);

export default router;
