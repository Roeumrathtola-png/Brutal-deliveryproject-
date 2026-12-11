// TODO: create the router. See Part 6, endpoints 11-15
import express from 'express';
import {
  getAllOrders,
  getOrderById,
  createOrder,
  updateOrderById,
  deleteOrderById,
} from '../controllers/orderController.js';

const orderRouter = express.Router();

// Define routes for order endpoints
orderRouter.get('/', getAllOrders); //http://localhost:3000/api/orders
orderRouter.get('/:id', getOrderById); //http://localhost:3000/api/orders/:id
orderRouter.post('/', createOrder); //http://localhost:3000/api/orders
orderRouter.put('/:id', updateOrderById); //http://localhost:3000/api/orders/:id
orderRouter.delete('/:id', deleteOrderById); //http://localhost:3000/api/orders/:id

export default orderRouter;