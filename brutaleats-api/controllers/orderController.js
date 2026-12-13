// TODO: write the controller functions. See Part 6, endpoints 11-15.

import { Order } from '../models/Order.js';
import { Restaurant } from '../models/Restaurant.js';
import { MenuItem } from '../models/MenuItem.js';
import { Driver } from '../models/Driver.js';
import {
  sendError,
  sendDbError,
  findEmptyFields,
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
  // Validate BEFORE saving so bad data never reaches the database
  const requiredFields = [
    'customerName',
    'customerPhone',
    'restaurant',
    'items',
  ];
  const missingFields = findEmptyFields(req.body, requiredFields);
  if (missingFields.length > 0) {
    return sendError(
      res,
      400,
      `Missing required fields: ${missingFields.join(', ')}`,
    );
  }

  const { restaurant, items } = req.body;// check  
  if (
    !Array.isArray(items) ||
    items.length === 0 ||
    items.some((item) => !item || typeof item !== 'object')
  ) {
    return sendError(res, 400, 'Items must be a non-empty list of menu items');
  }

  // quantity must be a whole number, 1 or more (0, -1 and 1.5 are rejected)
  const badQuantity = items.some(
    (item) => !Number.isInteger(item.quantity) || item.quantity < 1,
  );
  if (badQuantity) {
    return sendError(res, 400, 'Quantity must be a whole number, 1 or more');
  }

  try {
    const restaurantDoc = await Restaurant.findById(restaurant);
    if (!restaurantDoc) return sendError(res, 400, 'Restaurant not found');
    if (!restaurantDoc.isOpen) {
      return sendError(res, 400, 'Restaurant is closed');
    }

    // Prices and names come from the menu, never from the client
    const menuItems = await Promise.all(
      items.map((item) => MenuItem.findById(item.menuItem)),
    );
    const unavailableIndex = menuItems.findIndex(
      (menuItem) =>
        !menuItem ||
        !menuItem.available ||
        menuItem.restaurant.toString() !== restaurant,
    );
    if (unavailableIndex !== -1) {
      return sendError(
        res,
        400,
        `Menu item is not available from this restaurant: ${items[unavailableIndex].menuItem}`,
      );
    }

    const orderItems = items.map((item, index) => ({
      menuItem: item.menuItem,
      name: menuItems[index].name,
      quantity: item.quantity,
      price: menuItems[index].price,
    }));

    // Round to cents to avoid floating-point noise such as 9.600000000000001
    const total =
      Math.round(
        orderItems.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0,
        ) * 100,
      ) / 100;

    // Pick the fields explicitly so the client cannot set total, status or driver.
    // A new order is always pending; a driver is given only by endpoint 25.
    const savedOrder = await new Order({
      customerName: req.body.customerName,
      customerPhone: req.body.customerPhone,
      restaurant,
      items: orderItems,
      total,
      status: 'pending',
    }).save();
    res.status(201).json({ order: savedOrder });
  } catch (error) {
    sendDbError(res, error, 'Error creating order');
  }
};

// Controller function to update an order by ID
export const updateOrderById = async (req, res) => {
  if (!isValidId(req.params.id)) return sendError(res, 400, 'Invalid ID');

  try {
    const updates = req.body || {};

    if (Object.keys(updates).length === 0) {
      return sendError(
        res,
        400,
        'Request body must contain at least one field to update',
      );
    }

    // Every field sent must have a value: null, undefined, "" or whitespace-only is rejected
    const emptyFields = findEmptyFields(updates);
    if (emptyFields.length > 0) {
      return sendError(
        res,
        400,
        `Fields must not be empty: ${emptyFields.join(', ')}`,
      );
    }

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

// Only orders in these statuses can be given a driver
const ASSIGNABLE_STATUSES = ['pending', 'preparing'];

// Controller function to give an order to a driver (PATCH /api/orders/:id/driver)
// This endpoint's contract uses { success, data } and { success: false, error }
export const assignDriverToOrder = async (req, res) => {
  const fail = (status, error) =>
    res.status(status).json({ success: false, error });

  if (!isValidId(req.params.id)) return fail(400, 'Invalid ID');
  if (findEmptyFields(req.body, ['driver']).length > 0) {
    return fail(400, 'Driver is required');
  }
  const driverId = req.body.driver;
  if (!isValidId(driverId)) return fail(400, 'Invalid ID');

  try {
    const order = await Order.findById(req.params.id);
    if (!order) return fail(404, NOT_FOUND_MESSAGE);

    // An order gets one driver only, and it cannot be changed later
    if (order.driver) return fail(400, 'This order already has a driver.');
    if (!ASSIGNABLE_STATUSES.includes(order.status)) {
      return fail(400, 'Order must be pending or preparing');
    }

    const driver = await Driver.findById(driverId);
    if (!driver) return fail(404, 'Driver not found');
    if (!driver.isAvailable) return fail(400, 'Driver is not available');

    // Claim the driver in one atomic update, so two orders cannot take the same driver.
    // Drivers saved before isAvailable existed have no value, so "not false" counts as available.
    const claimedDriver = await Driver.findOneAndUpdate(
      { _id: driverId, isAvailable: { $ne: false } },
      { isAvailable: false },
    );
    if (!claimedDriver) return fail(400, 'Driver is not available');

    // Set the driver on the order only if it still has none and is still assignable
    const updatedOrder = await Order.findOneAndUpdate(
      {
        _id: order._id,
        driver: { $exists: false },
        status: { $in: ASSIGNABLE_STATUSES },
      },
      { driver: driverId },
      { returnDocument: 'after' },
    );
    if (!updatedOrder) {
      // The order changed under us, so release the driver we claimed
      await Driver.updateOne({ _id: driverId }, { isAvailable: true });
      return fail(400, 'Order can no longer be given a driver');
    }

    await updatedOrder.populate('driver', 'name phone');
    res.status(200).json({ success: true, data: updatedOrder });
  } catch (error) {
    if (error.name === 'CastError') return fail(400, 'Invalid ID');
    fail(500, 'Error assigning driver to order');
  }
};
