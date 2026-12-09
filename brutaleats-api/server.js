import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import router from './routes/driverRoutes.js'; // Import the router from driverRoutes.js
import menuItemRouter from './routes/menuItemRoutes.js'; // Import the router from menuItemRoutes.js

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

// TODO: import your routers from ./routes and use them here
// TODO: add the "Route not found" handler
// TODO: add your error handler (it must be last)

// Connect to MongoDB, then start the server
try {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('MongoDB connected');
  app.listen(PORT, () => console.log(`Server: http://localhost:${PORT}`));
} catch (error) {
  console.error('MongoDB connection failed:', error.message);
  process.exit(1);
}
