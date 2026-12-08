import express from 'express';
import router from './driverRoutes.js';
const app = express();
app.use('/api/drivers', router);
