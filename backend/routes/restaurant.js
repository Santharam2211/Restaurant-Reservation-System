import express from 'express';
import {
  getAllRestaurants,
  getRestaurantById,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant,
  getRestaurantDetails,
} from '../controllers/restaurantController.js';
import { protect, admin } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.get('/', getAllRestaurants);
router.get('/:id', getRestaurantById);
router.get('/:id/details', getRestaurantDetails);
router.post('/', protect, admin, upload.single('image'), createRestaurant);
router.put('/:id', protect, admin, upload.single('image'), updateRestaurant);
router.delete('/:id', protect, admin, deleteRestaurant);

export default router;
