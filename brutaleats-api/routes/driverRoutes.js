// TODO: create the router. See Part 8, endpoints 21-25.
import express from 'express';
import {
  getAllDrivers,
  getDriverById,
  createDriver,
  updateDriverById,
  deleteDriverById,
} from '../controllers/driverController.js';

const router = express.Router();

// Define routes for driver endpoints
router.get('/', getAllDrivers);//http://localhost:3000/api/drivers
router.get('/:id', getDriverById);
router.post('/', createDriver);
router.put('/:id', updateDriverById);
router.delete('/:id', deleteDriverById);

export default router;
