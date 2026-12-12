// TODO: write the controller functions. See Part 7, endpoints 16-20.
import { Review } from '../models/Review.js';
import {
  sendError,
  sendDbError,
  isValidId,
  parsePagination,
} from '../utils/helper.js';
const NOT_FOUND_MESSAGE = 'Review not found';

// Controller function to get all reviews
export const getAllReviews = async (req, res) => {
  try {
    const { page, limit, error } = parsePagination(req.query);
    if (error) return sendError(res, 400, error);

    const result = await Review.paginate(
      {},
      {
        page,
        limit,
        sort: { _id: -1 },
        lean: true,
        customLabels: {
          docs: 'reviews',
          meta: 'pagination',
        },
      },
    );

    res.status(200).json({ success: true, ...result });
  } catch (error) {
    sendDbError(res, error, 'Error fetching reviews');
  }
};

// Controller function to get a review by ID
export const getReviewById = async (req, res) => {
  if (!isValidId(req.params.id)) return sendError(res, 400, 'Invalid ID');

  try {
    const review = await Review.findById(req.params.id);
    if (!review) return sendError(res, 404, NOT_FOUND_MESSAGE);

    res.status(200).json({ review });
  } catch (error) {
    sendDbError(res, error, 'Error fetching review');
  }
};

// Controller function to create a new review
export const createReview = async (req, res) => {
  try {
    const savedReview = await new Review(req.body).save();
    res.status(201).json({ review: savedReview });
  } catch (error) {
    sendDbError(res, error, 'Error creating review');
  }
};

// Controller function to update a review by ID
export const updateReviewById = async (req, res) => {
  if (!isValidId(req.params.id)) return sendError(res, 400, 'Invalid ID');

  try {
    const updatedReview = await Review.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true },
    );
    if (!updatedReview) return sendError(res, 404, NOT_FOUND_MESSAGE);

    res.status(200).json({ review: updatedReview });
  } catch (error) {
    sendDbError(res, error, 'Error updating review');
  }
};

// Controller function to delete a review by ID
export const deleteReviewById = async (req, res) => {
  if (!isValidId(req.params.id)) return sendError(res, 400, 'Invalid ID');

  try {
    const deletedReview = await Review.findByIdAndDelete(req.params.id);
    if (!deletedReview) return sendError(res, 404, NOT_FOUND_MESSAGE);

    res.status(200).json({ message: 'Review deleted successfully' });
  } catch (error) {
    sendDbError(res, error, 'Error deleting review');
  }
};
