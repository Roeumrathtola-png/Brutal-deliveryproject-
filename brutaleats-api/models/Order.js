// TODO: write the schema and model for Order (and the embedded OrderItem).
// See Part 2 (Data models) on the assignment page.
import mongoose from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';

const orderSchema = new mongoose.Schema({
  data: [
    {
      customerName: {
        type: String,
        required: true,
      },
      customerphone: {
        type: String,
        required: true,
      },
      resturant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Restaurant',
        required: true,
      },
    },
  ],
  items: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MenuItem',
      required: true,
    },
  ],
  driver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Driver',
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'in-progress', 'completed', 'cancelled'],
    default: 'pending',
  },
  total: {
    type: Number,
    required: true,
  },
});
orderSchema.plugin(mongoosePaginate);

export const Order = mongoose.model('Order', orderSchema);
