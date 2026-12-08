// TODO: write the schema and model for Restaurant.
// See Part 2 (Data models) on the assignment page.
const mongoose = require('mongoose');

const restaurantSchema = new mongoose.Schema({
  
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
});
module.exports = mongoose.model('Restaurant', restaurantSchema);
