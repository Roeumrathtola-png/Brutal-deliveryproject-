// TODO: write the schema and model for Restaurant.
// See Part 2 (Data models) on the assignment page.
import mongoose from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';

const restaurantSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    address: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    isopen: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);
restaurantSchema.plugin(mongoosePaginate);

export const Restaurant = mongoose.model('Restaurant', restaurantSchema);
