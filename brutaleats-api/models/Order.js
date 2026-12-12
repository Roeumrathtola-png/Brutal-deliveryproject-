// TODO: write the schema and model for Order (and the embedded OrderItem).
// See Part 2 (Data models) on the assignment page.
import mongoose from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';
import { OrderItem } from './OrderItem.js';

const orderSchema = new mongoose.Schema({
  customerName: {
    type: String,
    required: true,
  },
  customerPhone: {
    type: String,
    required: true,
  },
  restaurant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant',
    required: true,
  },
  items: {
    type: [OrderItem.schema],
    validate: [
      (items) => items.length > 0,
      'Order must have at least one item',
    ],
  },
  // Not required: a driver is assigned after the order is created
  driver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Driver',
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'in-progress', 'completed', 'cancelled'],
    default: 'pending',
  },
  // Calculated by the server from the menu prices when the order is created
  total: {
    type: Number,
    required: true,
    min: 0,
  },
});
orderSchema.plugin(mongoosePaginate);

export const Order = mongoose.model('Order', orderSchema);
