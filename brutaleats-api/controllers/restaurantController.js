// TODO: write the controller functions. See Part 4, endpoints 1-5.
import { Restaurant } from '../models/Restaurant.js';
const NOT_FOUND = { message: 'Restaurant not found' };

// Controller function to get all restaurants with pagination, sorting, and searching
//query:{page:1, limit:10, sortBy:'name', sortOrder:'asc' or 'desc' (default desc, -createdAt), search:'Find by part of the name, big or small letters'}
export const getAllRestaurants = async (req, res) => {
  try {
    // Extract query parameters for pagination, sorting, and searching
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Validate page and limit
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

    const sortBy = req.query.sortBy || 'createdAt';
    const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1; // Default to descending order

    const search = req.query.search || '';

    // Build the query object for searching
    // Escape special characters in the search string to prevent regex injection
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const query = search
      ? { name: { $regex: escapedSearch, $options: 'i' } }
      : {};

    // Fetch restaurants with pagination, sorting, and searching
    const restaurants = await Restaurant.find(query)
      .sort({ [sortBy]: sortOrder })
      .skip(skip)
      .limit(limit);

    // Get the total count of restaurants for pagination info
    const totalCount = await Restaurant.countDocuments(query);

    res.status(200).json({
      success: true,
      page,
      limit,
      totalCount,
      totalPages: Math.ceil(totalCount / limit), // Calculate total pages
      restaurants,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching restaurants',
    });
  }
};
// Controller function to get a restaurant by ID
export const getRestaurantById = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) {
      // Check if the restaurant exists
      return res.status(404).json({
        success: false,
        message: 'invalid ID',
      });
    }
    res.status(200).json({
      success: true,
      restaurant,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'No restaurant has this ID',
    });
  }
};

// Controller function to create a new restaurant
export const createRestaurant = async (req, res) => {
  try {
    const newRestaurant = new Restaurant(req.body);
    const savedRestaurant = await newRestaurant.save();
    res.status(201).json({
      success: true,
      restaurant: savedRestaurant,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Restaurant ' + error,
    });
  }
};
// Controller function to update a restaurant by ID
// Required in body: name, address, phone, category
// Optional in body: rating, isopen
export const updateRestaurantById = async (req, res) => {
  try {
    // 1. Validate required information BEFORE touching the database
    const requiredFields = ['name', 'address', 'phone', 'category'];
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

    // 2. Build the update from whitelisted fields only
    const { name, address, phone, category, rating, isopen } = req.body;
    const updates = { name, address, phone, category };
    if (rating !== undefined) updates.rating = rating;
    if (isopen !== undefined) updates.isopen = isopen;

    // 3. Update; runValidators applies the schema rules (e.g. rating 0-5)
    const updatedRestaurant = await Restaurant.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true },
    );
    if (!updatedRestaurant) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found',
      });
    }

    res.status(200).json({
      success: true,
      restaurant: updatedRestaurant,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid restaurant ID',
      });
    }
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
    res.status(500).json({
      success: false,
      message: 'Error updating restaurant',
    });
  }
};

// Controller function to delete a restaurant by ID
export const deleteRestaurantById = async (req, res) => {
  try {
    const deletedRestaurant = await Restaurant.findByIdAndDelete(req.params.id);
    if (!deletedRestaurant) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found',
      });
    }
    res.status(200).json({
      success: true,
      message: 'Restaurant deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting restaurant',
    });
  }
};
