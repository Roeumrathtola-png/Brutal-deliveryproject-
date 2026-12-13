import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import router from './routes/driverRoutes.js'; // Import the router from driverRoutes.js
import menuItemRouter from './routes/menuItemRoutes.js'; // Import the router from menuItemRoutes.js
import orderRouter from './routes/orderRoutes.js'; // Import the router from orderRoutes.js
import restaurantRouter from './routes/restaurantRoutes.js'; // Import the router from restaurantRoutes.js
import reviewRouter from './routes/reviewRoutes.js'; // Import the router from reviewRoutes.js
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';
const PORT = process.env.PORT || 3000;
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// TODO: add your logger middleware

// Test route
app.get('/api/health', (req, res) => {
  res.json({ success: true, data: 'API is running' });
});
app.use('/api/drivers', router); // Use the driver router for /api/drivers endpoints
app.use('/api/menu-items', menuItemRouter); // Use the menu item router for /api/menu-items endpoints
app.use('/api/orders', orderRouter); // Use the order router for /api/orders endpoints
app.use('/api/restaurants', restaurantRouter); // Use the restaurant router for /api/restaurants endpoints
app.use('/api/restaurants', reviewRouter); // Use the review router for /api/reviews endpoints

// Route not found handler (after all routes)
app.use(notFoundHandler);

// Error handler (must be last)
app.use(errorHandler);

// Connect to MongoDB, then start the server
try {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('MongoDB connected');
  app.listen(PORT, () => console.log(`Server: http://localhost:${PORT}`));
} catch (error) {
  console.error('MongoDB connection failed:', error.message);
  process.exit(1);
}
