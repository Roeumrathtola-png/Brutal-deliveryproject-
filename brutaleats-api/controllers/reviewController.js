// TODO: write the controller functions. See Part 7, endpoints 16-20.
import { Review } from '../models/Review.js';
const NOT_FOUND = { message: 'Review not found' };

// Controller function to get all reviews
export const getAllReviews = async (req, res) => {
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

    const result = await Review.paginate({}, {
      page,
      limit,
      sort: { _id: -1 },
      lean: true,
      customLabels: {
        docs: 'reviews',
        meta: 'pagination',
      },
    });

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching reviews', error });
  }
};

// Controller function to get a review by ID
export const getReviewById = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json(NOT_FOUND);
    }
    res.status(200).json({ review });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching review', error });
  }
};

// Controller function to create a new review
export const createReview = async (req, res) => {
  try {
    const newReview = new Review(req.body);
    const savedReview = await newReview.save();
    res.status(201).json({ review: savedReview });
  } catch (error) {
    res.status(500).json({ message: 'Error creating review', error });
  }
};

// Controller function to update a review by ID
export const updateReviewById = async (req, res) => {
  try {
    const updatedReview = await Review.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true },
    );
    if (!updatedReview) {
      return res.status(404).json(NOT_FOUND);
    }
    res.status(200).json({ review: updatedReview });
  } catch (error) {
    res.status(500).json({ message: 'Error updating review', error });
  }
};

// Controller function to delete a review by ID
export const deleteReviewById = async (req, res) => {
  try {
    const deletedReview = await Review.findByIdAndDelete(req.params.id);
    if (!deletedReview) {
      return res.status(404).json(NOT_FOUND);
    }
    res.status(200).json({ message: 'Review deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting review', error });
  }
};
