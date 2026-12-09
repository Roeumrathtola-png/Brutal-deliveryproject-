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
router.get('/:id', getDriverById);//http://localhost:3000/api/drivers/:id
router.post('/', createDriver);//http://localhost:3000/api/drivers
router.put('/:id', updateDriverById);//http://localhost:3000/api/drivers/:id
router.delete('/:id', deleteDriverById);//http://localhost:3000/api/drivers/:id

export default router;
