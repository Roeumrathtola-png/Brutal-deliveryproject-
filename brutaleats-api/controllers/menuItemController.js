// TODO: write the controller functions. See Part 5, endpoints 6-10.
import { MenuItem } from '../models/MenuItem.js';
const NOT_FOUND = { message: 'Menu item not found' };

// Controller function to get all menu items
export const getAllMenuItems = async (req, res) => {
  try {
    const menuItems = await MenuItem.find();
    res.status(200).json({ menuItems });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching menu items', error });
  }
};

// Controller function to get a menu item by ID
export const getMenuItemById = async (req, res) => {
  try {
    const menuItem = await MenuItem.findById(req.params.id);
    if (!menuItem) {
      return res.status(404).json(NOT_FOUND);
    }
    res.status(200).json({ menuItem });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching menu item', error });
  }
};

// Controller function to create a new menu item
export const createMenuItem = async (req, res) => {
  try {
    const newMenuItem = new MenuItem(req.body);
    const savedMenuItem = await newMenuItem.save();
    res.status(201).json({ menuItem: savedMenuItem });
  } catch (error) {
    res.status(500).json({ message: 'Error creating menu item', error });
  }
};

// Controller function to update a menu item by ID
export const updateMenuItemById = async (req, res) => {
  try {
    const updatedMenuItem = await MenuItem.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedMenuItem) {
      return res.status(404).json(NOT_FOUND);
    }
    res.status(200).json({ menuItem: updatedMenuItem });
  } catch (error) {
    res.status(500).json({ message: 'Error updating menu item', error });
  }
};

// Controller function to delete a menu item by ID
export const deleteMenuItemById = async (req, res)  => {
  try {
    const deletedMenuItem = await MenuItem.findByIdAndDelete(req.params.id);    
    if (!deletedMenuItem) {
      return res.status(404).json(NOT_FOUND);
    }
    res.status(200).json({ message: 'Menu item deleted successfully', menuItem: deletedMenuItem });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting menu item', error });
  }
};
