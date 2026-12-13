// TODO: create the router. See Part 7, endpoints 16-20.
import express from 'express';
import {
  getAllReviews,
  getReviewById,
  createReview,
  updateReviewById,
  deleteReviewById,
} from '../controllers/reviewController.js';

const reviewRouter = express.Router();

// Define routes for review endpoints
reviewRouter.get('/:restaurantID/reviews', getAllReviews); //http://localhost:3000/api/
reviewRouter.get('/:id', getReviewById); //http://localhost:3000/api/reviews/:id
reviewRouter.post('/:restaurantID/reviews', createReview); //http://localhost:3000/api/reviews
reviewRouter.put('/:id', updateReviewById); //http://localhost:3000/api/reviews/:id
reviewRouter.delete('/:id', deleteReviewById); //http://localhost:3000/api/reviews/:id

export default reviewRouter;
