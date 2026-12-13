// TODO: write the schema and model for Driver.
// See Part 2 (Data models) on the assignment page.
import mongoose from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';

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
  // Set to false when the driver is given an order (PATCH /api/orders/:id/driver)
  isAvailable: {
    type: Boolean,
    default: true,
  },
});

driverSchema.plugin(mongoosePaginate);

export const Driver = mongoose.model('Driver', driverSchema);
