// TODO: create the router. See Part 5, endpoints 6-10.
import express from 'express';
import {
  getAllMenuItems,
  getMenuItemById,
  createMenuItem,
  updateMenuItemById,
  deleteMenuItemById,
} from '../controllers/menuItemController.js';

const menuItemRouter = express.Router();

// Define routes for menu item endpoints
menuItemRouter.get('/', getAllMenuItems); //http://localhost:3000/api/menu-items
menuItemRouter.get('/:id', getMenuItemById); //http://localhost:3000/api/menu-items/:id
menuItemRouter.post('/', createMenuItem); //http://localhost:3000/api/menu-items
menuItemRouter.patch('/:id', updateMenuItemById); //http://localhost:3000/api/menu-items/:id
menuItemRouter.delete('/:id', deleteMenuItemById); //http://localhost:3000/api/menu-items/:id

export default menuItemRouter;
