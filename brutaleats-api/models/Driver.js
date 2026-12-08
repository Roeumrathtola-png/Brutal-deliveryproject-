// TODO: write the schema and model for Driver.
// See Part 2 (Data models) on the assignment page.
import mongoose from 'mongoose';

const driverSchema = new mongoose.Schema({
  
  name: {
    type: String,
    required: true,
  },
  phone: {
    type: String,
    required: true,
  },
  vehicle: {
    type: String,
    required: true,
  },
});

export const Driver = mongoose.model('Driver', driverSchema);
