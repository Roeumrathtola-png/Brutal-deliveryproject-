// TODO: write the controller functions. See Part 5, endpoints 6-10.
import { MenuItem } from '../models/MenuItem.js';
import {
  sendError,
  sendDbError,
  findEmptyFields,
  isValidId,
  isValidPrice,
  parsePagination,
  buildSearchQuery,
  parseSort,
} from '../utils/helper.js';
const NOT_FOUND_MESSAGE = 'Menu item not found';

// Controller function to get all menu items
//body:{page:1, limit:10, sortBy:"range of price", sortOrder:"asc or desc of(price)", filterBy:"category or restaurant", filterValue:"value"}
export const getAllMenuItems = async (req, res) => {
  try {
    const { page, limit, error } = parsePagination(req.query);
    if (error) return sendError(res, 400, error);

    const result = await MenuItem.paginate(buildSearchQuery(req.query.search), {
      page,
      limit,
      sort: parseSort(req.query, 'price'),
      lean: true,
      customLabels: {
        docs: 'menuItems',
        totalDocs: 'total',
        meta: 'pagination',
      },
    });

    res.status(200).json({ success: true, ...result });
  } catch (error) {
    sendDbError(res, error, 'Error fetching menu items');
  }
};

// Controller function to get a menu item by ID
export const getMenuItemById = async (req, res) => {
  if (!isValidId(req.params.id)) return sendError(res, 400, 'Invalid ID');

  try {
    const menuItem = await MenuItem.findById(req.params.id);
    if (!menuItem) return sendError(res, 404, NOT_FOUND_MESSAGE);

    res.status(200).json({ success: true, menuItem });
  } catch (error) {
    sendDbError(res, error, 'Error fetching menu item');
  }
};

// Controller function to create a new menu item
export const createMenuItem = async (req, res) => {
  // Validate BEFORE saving so bad data never reaches the database
  const requiredFields = ['name', 'description', 'price', 'restaurant'];
  const missingFields = findEmptyFields(req.body, requiredFields);
  if (missingFields.length > 0) {
    return sendError(
      res,
      400,
      `Missing required fields: ${missingFields.join(', ')}`,
    );
  }
  if (!isValidPrice(req.body.price, 0.5)) {
    return sendError(res, 400, 'Price must be at least 0.5');
  }
  if (!isValidId(req.body.restaurant)) {
    return sendError(res, 400, 'Invalid restaurant ID');
  }

  try {
    const savedMenuItem = await new MenuItem(req.body).save();
    res.status(201).json({ success: true, menuItem: savedMenuItem });
  } catch (error) {
    sendDbError(res, error, 'Error creating menu item');
  }
};

// Controller function to update a menu item by ID
// Send only the fields you want to change (PATCH); none may be empty
export const updateMenuItemById = async (req, res) => {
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

    // Price, when provided, must be a number greater than 0
    if ('price' in updates && !isValidPrice(updates.price, Number.MIN_VALUE)) {
      return sendError(res, 400, 'Price must be a number greater than 0');
    }

    const updatedMenuItem = await MenuItem.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true },
    );
    if (!updatedMenuItem) return sendError(res, 404, NOT_FOUND_MESSAGE);

    res.status(200).json({ success: true, menuItem: updatedMenuItem });
  } catch (error) {
    sendDbError(res, error, 'Error updating menu item');
  }
};

// Controller function to delete a menu item by ID
export const deleteMenuItemById = async (req, res) => {
  if (!isValidId(req.params.id)) return sendError(res, 400, 'Invalid ID');

  try {
    const deletedMenuItem = await MenuItem.findByIdAndDelete(req.params.id);
    if (!deletedMenuItem) return sendError(res, 404, NOT_FOUND_MESSAGE);

    res.status(200).json({
      success: true,
      message: 'Menu item deleted successfully',
      menuItem: deletedMenuItem,
    });
  } catch (error) {
    sendDbError(res, error, 'Error deleting menu item');
  }
};
