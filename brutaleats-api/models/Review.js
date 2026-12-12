// TODO: write the schema and model for Review.
// See Part 2 (Data models) on the assignment page.
import mongoose from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';

const reviewSchema = new mongoose.Schema({
  customerName: {
    type: String,
    required: true,
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
    required: true,
  },
  comment: {
    type: String,
    required: true,
  },
  restaurant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant',
    required: true,
  },
});
reviewSchema.plugin(mongoosePaginate);

export const Review = mongoose.model('Review', reviewSchema);
