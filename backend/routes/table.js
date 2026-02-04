import express from 'express';
import {
  getTablesByRestaurant,
  createTable,
  updateTable,
  deleteTable,
} from '../controllers/tableController.js';
import { protect, admin } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.get('/restaurant/:restaurantId', getTablesByRestaurant);
router.post('/', protect, admin, upload.single('image'), createTable);
router.put('/:id', protect, admin, upload.single('image'), updateTable);
router.delete('/:id', protect, admin, deleteTable);

export default router;
