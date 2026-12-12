// TODO: write the controller functions. See Part 6, endpoints 11-15.

import { Order } from '../models/Order.js';
const NOT_FOUND = { message: 'Order not found' };

// Controller function to get all orders

export const getAllOrders = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    if (page < 1) {
      return res.status(400).json({
        success: false,
        message: 'Page must be greater than 0',
      });
    }
    if (limit < 1 || limit > 100) {
      return res.status(400).json({
        success: false,
        message: 'Limit must be between 1 and 100',
      });
    }

    // Order has no createdAt field, so newest-first is approximated by _id
    const result = await Order.paginate({}, {
      page,
      limit,
      sort: { _id: -1 },
      lean: true,
      customLabels: {
        docs: 'orders',
        meta: 'pagination',
      },
    });

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching orders', error });
  }
};

// Controller function to get an order by ID
export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json(NOT_FOUND);
    }
    res.status(200).json({ order });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching order', error });
  }
};

// Controller function to create a new order
export const createOrder = async (req, res) => {
  try {
    const newOrder = new Order(req.body);
    const savedOrder = await newOrder.save();
    res.status(201).json({ order: savedOrder });
  } catch (error) {
    res.status(500).json({ message: 'Error creating order', error });
  }
};

// Controller function to update an order by ID
export const updateOrderById = async (req, res) => {
  try {
    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true },
    );
    if (!updatedOrder) {
      return res.status(404).json(NOT_FOUND);
    }
    res.status(200).json({ order: updatedOrder });
  } catch (error) {
    res.status(500).json({ message: 'Error updating order', error });
  }
};

// Controller function to delete an order by ID
export const deleteOrderById = async (req, res) => {
  try {
    const deletedOrder = await Order.findByIdAndDelete(req.params.id);
    if (!deletedOrder) {
      return res.status(404).json(NOT_FOUND);
    }
    res.status(200).json({ message: 'Order deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting order', error });
  }
};
