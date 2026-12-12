// TODO: write the controller functions. See Part 6, endpoints 11-15.

import { Order } from '../models/Order.js';
import {
  sendError,
  sendDbError,
  isValidId,
  parsePagination,
} from '../utils/helper.js';
const NOT_FOUND_MESSAGE = 'Order not found';

// Controller function to get all orders
export const getAllOrders = async (req, res) => {
  try {
    const { page, limit, error } = parsePagination(req.query);
    if (error) return sendError(res, 400, error);

    // Order has no createdAt field, so newest-first is approximated by _id
    const result = await Order.paginate(
      {},
      {
        page,
        limit,
        sort: { _id: -1 },
        lean: true,
        customLabels: {
          docs: 'orders',
          meta: 'pagination',
        },
      },
    );

    res.status(200).json({ success: true, ...result });
  } catch (error) {
    sendDbError(res, error, 'Error fetching orders');
  }
};

// Controller function to get an order by ID
export const getOrderById = async (req, res) => {
  if (!isValidId(req.params.id)) return sendError(res, 400, 'Invalid ID');

  try {
    const order = await Order.findById(req.params.id);
    if (!order) return sendError(res, 404, NOT_FOUND_MESSAGE);

    res.status(200).json({ order });
  } catch (error) {
    sendDbError(res, error, 'Error fetching order');
  }
};

// Controller function to create a new order
export const createOrder = async (req, res) => {
  try {
    const savedOrder = await new Order(req.body).save();
    res.status(201).json({ order: savedOrder });
  } catch (error) {
    sendDbError(res, error, 'Error creating order');
  }
};

// Controller function to update an order by ID
export const updateOrderById = async (req, res) => {
  if (!isValidId(req.params.id)) return sendError(res, 400, 'Invalid ID');

  try {
    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true },
    );
    if (!updatedOrder) return sendError(res, 404, NOT_FOUND_MESSAGE);

    res.status(200).json({ order: updatedOrder });
  } catch (error) {
    sendDbError(res, error, 'Error updating order');
  }
};

// Controller function to delete an order by ID
export const deleteOrderById = async (req, res) => {
  if (!isValidId(req.params.id)) return sendError(res, 400, 'Invalid ID');

  try {
    const deletedOrder = await Order.findByIdAndDelete(req.params.id);
    if (!deletedOrder) return sendError(res, 404, NOT_FOUND_MESSAGE);

    res.status(200).json({ message: 'Order deleted successfully' });
  } catch (error) {
    sendDbError(res, error, 'Error deleting order');
  }
};
