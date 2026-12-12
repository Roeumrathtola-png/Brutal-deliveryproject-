// TODO: write the controller functions. See Part 4, endpoints 1-5.
import { Restaurant } from '../models/Restaurant.js';
import {
  sendError,
  sendDbError,
  findEmptyFields,
  isValidId,
  parsePagination,
  buildSearchQuery,
  parseSort,
} from '../utils/helper.js';
const NOT_FOUND_MESSAGE = 'Restaurant not found';

// Controller function to get all restaurants with pagination, sorting, and searching
//query:{page:1, limit:10, sortBy:'name', sortOrder:'asc' or 'desc' (default desc, -createdAt), search:'Find by part of the name, big or small letters'}
export const getAllRestaurants = async (req, res) => {
  try {
    const { page, limit, error } = parsePagination(req.query);
    if (error) return sendError(res, 400, error);

    // Fetch one page of restaurants, sorted; the plugin also returns the total count
    const result = await Restaurant.paginate(
      buildSearchQuery(req.query.search),
      {
        page,
        limit,
        sort: parseSort(req.query, 'createdAt'),
        lean: true,
        customLabels: {
          docs: 'restaurants',
          totalDocs: 'totalCount',
        },
      },
    );

    res.status(200).json({ success: true, ...result });
  } catch (error) {
    sendDbError(res, error, 'Error fetching restaurants');
  }
};

// Controller function to get a restaurant by ID
export const getRestaurantById = async (req, res) => {
  if (!isValidId(req.params.id)) return sendError(res, 400, 'Invalid ID');

  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) return sendError(res, 404, NOT_FOUND_MESSAGE);

    res.status(200).json({ success: true, restaurant });
  } catch (error) {
    sendDbError(res, error, 'Error fetching restaurant');
  }
};

// Controller function to create a new restaurant
export const createRestaurant = async (req, res) => {
  try {
    const savedRestaurant = await new Restaurant(req.body).save();
    res.status(201).json({ success: true, restaurant: savedRestaurant });
  } catch (error) {
    sendDbError(res, error, 'Error creating restaurant');
  }
};

// Controller function to update a restaurant by ID
// Required in body: name, address, phone, category
// Optional in body: rating, isopen
export const updateRestaurantById = async (req, res) => {
  if (!isValidId(req.params.id)) return sendError(res, 400, 'Invalid ID');

  try {
    // 1. Validate required information BEFORE touching the database
    const requiredFields = ['name', 'address', 'phone', 'category'];
    const missingFields = findEmptyFields(req.body, requiredFields);
    if (missingFields.length > 0) {
      return sendError(
        res,
        400,
        `Missing required fields: ${missingFields.join(', ')}`,
      );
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
    if (!updatedRestaurant) return sendError(res, 404, NOT_FOUND_MESSAGE);

    res.status(200).json({ success: true, restaurant: updatedRestaurant });
  } catch (error) {
    sendDbError(res, error, 'Error updating restaurant');
  }
};

// Controller function to delete a restaurant by ID
export const deleteRestaurantById = async (req, res) => {
  if (!isValidId(req.params.id)) return sendError(res, 400, 'Invalid ID');

  try {
    const deletedRestaurant = await Restaurant.findByIdAndDelete(req.params.id);
    if (!deletedRestaurant) return sendError(res, 404, NOT_FOUND_MESSAGE);

    res.status(200).json({
      success: true,
      message: 'Restaurant deleted successfully',
    });
  } catch (error) {
    sendDbError(res, error, 'Error deleting restaurant');
  }
};
