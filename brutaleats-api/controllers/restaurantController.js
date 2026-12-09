// TODO: write the controller functions. See Part 4, endpoints 1-5.
import { Restaurant } from '../models/Restaurant.js';
const NOT_FOUND = { message: 'Restaurant not found' };

// Controller function to get all restaurants
export const getAllRestaurants = async (req, res) => {
  try {
    const restaurants= await Restaurant.find();
    res.status(200).json({ restaurants });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching restaurants', error });     

  }
};
// Controller function to get a restaurant by ID
export const getRestaurantById = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) {
      return res.status(404).json(NOT_FOUND);
    }
    res.status(200).json({ restaurant });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching restaurant', error });
  }
};

// Controller function to create a new restaurant
export const createRestaurant = async (req, res) => {
  try {
    const newRestaurant = new Restaurant(req.body);
    const savedRestaurant = await newRestaurant.save();
    res.status(201).json({ restaurant: savedRestaurant });
  }catch(error){
    res.status(500).json({ message: 'Error creating restaurant', error });
  }
};
// Controller function to update a restaurant by ID
export const updateRestaurantById = async (req, res) => {
  try {
    const updatedRestaurant = await Restaurant.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedRestaurant) {
      return res.status(404).json(NOT_FOUND);
    }
    res.status(200).json({ restaurant: updatedRestaurant });
  } catch (error) {
    res.status(500).json({ message: 'Error updating restaurant', error });
  }
};

// Controller function to delete a restaurant by ID
export const deleteRestaurantById = async (req, res) => {
  try {
    const deletedRestaurant = await Restaurant.findByIdAndDelete(req.params.id);
    if (!deletedRestaurant) {
      return res.status(404).json(NOT_FOUND);
    }
    res.status(200).json({ message: 'Restaurant deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting restaurant', error });
  }
};
