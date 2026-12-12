// TODO: write the controller functions. See Part 8, endpoints 21-25.
import { Driver } from '../models/Driver.js';
const NOT_FOUND = { message: 'Driver not found' };

// Controller function to get all drivers
export const getAllDrivers = async (req, res) => {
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

    const result = await Driver.paginate({}, {
      page,
      limit,
      sort: { _id: -1 },
      lean: true,
      customLabels: {
        docs: 'drivers',
        meta: 'pagination',
      },
    });

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
// Controller function to get a driver by ID
export const getDriverById = async (req, res) => {
  try {
    const driver = await Driver.findById(req.params.id);
    if (!driver) {
      return res.status(404).json(NOT_FOUND);
    }
    res.status(200).json({ driver });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Controller function to create a new driver
export const createDriver = async (req, res) => {
  try {
    const newDriver = new Driver(req.body);
    const savedDriver = await newDriver.save();
    res.status(201).json({ driver: savedDriver });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Controller function to update a driver by ID
export const updateDriverById = async (req, res) => {
  try {
    const updatedDriver = await Driver.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedDriver) {
      return res.status(404).json(NOT_FOUND);
    }
    res.status(200).json({ driver: updatedDriver });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Controller function to delete a driver by ID
export const deleteDriverById = async (req, res) => {
  try {const deletedDriver = await Driver.findByIdAndDelete(req.params.id);
    if (!deletedDriver) {
      return res.status(404).json(NOT_FOUND);
    }
    res.status(200).json({ message: 'Driver deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
// controller function to give an order to a driver
export const assignOrderToDriver = async (req, res) => {
  try {
    const driver =await Driver.findById(req.params.id);
    if (!driver) {
      return res.status(404).json(NOT_FOUND);
    }
    driver.orders.push(req.body.orderId);
    await driver.save();
    res.status(200).json({ driver });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

