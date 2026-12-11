// TODO: create the router. See Part 4, endpoints 1-5.
import express from 'express';
import {
  getAllRestaurants,
  getRestaurantById,
  createRestaurant,
  updateRestaurantById,
  deleteRestaurantById,
} from '../controllers/restaurantController.js';

const restaurantRouter = express.Router();

// Define routes for restaurant endpoints
restaurantRouter.get('/', getAllRestaurants); //http://localhost:3000/api/restaurants
//body: { page: 1, limit: 10, sortBy: 'name', sortOrder: 'asc', search: 'query' }
restaurantRouter.get('/:id', getRestaurantById); //http://localhost:3000/api/restaurants/:id
restaurantRouter.post('/', createRestaurant); //http://localhost:3000/api/restaurants
restaurantRouter.put('/:id', updateRestaurantById); //http://localhost:3000/api/restaurants/:id
restaurantRouter.delete('/:id', deleteRestaurantById); //http://localhost:3000/api/restaurants/:id

export default restaurantRouter;
