// TODO: write the controller functions. See Part 5, endpoints 6-10.
import { MenuItem } from '../models/MenuItem.js';
const NOT_FOUND = { message: 'Menu item not found' };

// Controller function to get all menu items
//body:{page:1, limit:10, sortBy:"range of price", sortOrder:"asc or desc of(price)", filterBy:"category or restaurant", filterValue:"value"}
export const getAllMenuItems = async (req, res) => {
  try {
    // Extract query parameters for pagination, sorting, and searching
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Validate page and limit
    if (page < 1) {
      return res.status(404).json({
        success: false,
        message: 'Page must be greater than 0',
      });
    }

    if (limit < 1 || limit > 100) {
      return res.status(404).json({
        success: false,
        message: 'Limit must be between 1 and 100',
      });
    }

    const sortBy = req.query.sortBy || 'price';
    const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
    const search = req.query.search || '';

    // Escape special characters in the search string to prevent regex injection
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const query = search
      ? { name: { $regex: escapedSearch, $options: 'i' } }
      : {};

    const total = await MenuItem.countDocuments(query);
    const menuItems = await MenuItem.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ [sortBy]: sortOrder });

    res.status(200).json({
      success: true,
      menuItems,
      pagination: {
        page,
        limit,
        total,
        hasNextPage: total > page * limit,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'minPrice must be a number',
      error,
    });
  }
};

// Controller function to get a menu item by ID
export const getMenuItemById = async (req, res) => {
  try {
    const menuItem = await MenuItem.findById(req.params.id);
    if (!menuItem) {
      return res.status(400).json({
        success: false,
        message: 'Menu item not found',
      });
    }
    res.status(200).json({
      success: true,
      menuItem,
    });
  } catch (error) {
    res.status(404).json({ success: false, message: 'invalid ID' });
  }
};

// Controller function to create a new menu item
export const createMenuItem = async (req, res) => {
  try {
    const newMenuItem = new MenuItem(req.body);
    const savedMenuItem = await newMenuItem.save();
    const requiredFields = ['name', 'description', 'price', 'restaurant'];
    const isEmpty = (value) =>
      value === undefined ||
      value === null ||
      (typeof value === 'string' && value.trim() === '');

    const missingFields = requiredFields.filter((field) =>
      isEmpty(req.body[field]),
    );
    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing required fields: ${missingFields.join(', ')}`,
      });
    }
    if (isNaN(req.body.price) || req.body.price < 0.5) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields:Price must be at least 0.5',
      });
    }

    res.status(201).json({
      success: true,
      menuItem: savedMenuItem,
    });
  } catch (error) {
    res.status(404).json({ success: false, message: 'Restaurant not found' });
  }
};

// Controller function to update a menu item by ID

export const updateMenuItemById = async (req, res) => {
  try {
    const missingResponse = checkRequiredFields(req, res, [
      'name',
      'description',
      'price',
      'restaurant',
    ]);
    if (missingResponse) {
      return; // If required fields are missing, the response has already been sent
    }
    const updatedMenuItem = await MenuItem.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true },
    );

    if (!updatedMenuItem) {
      return res.status(404).json(NOT_FOUND);
    }
    res.status(200).json({
      success: true,
      menuItem: updatedMenuItem,
    });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: 'Error updating menu item', error });
  }
};

// Controller function to delete a menu item by ID
export const deleteMenuItemById = async (req, res) => {
  try {
    const deletedMenuItem = await MenuItem.findByIdAndDelete(req.params.id);
    if (!deletedMenuItem) {
      return res.status(404).json({ success: false, message: 'invalid ID ' });
    }
    res.status(200).json({
      success: true,
      message: 'Menu item deleted successfully',
      menuItem: deletedMenuItem,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'item not found' });
  }
};
