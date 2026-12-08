// TODO: write the schema and model for MenuItem.
// See Part 2 (Data models) on the assignment page.
const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
 
  name: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  available: {
    type: Boolean,
    default: true,
  },
  restaurant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant',
    required: true,
  },
});

module.exports = mongoose.model('MenuItem', menuItemSchema);
