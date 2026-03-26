const mongoose = require('mongoose');

const photoSchema = new mongoose.Schema({
  photographerName: {
    type: String,
    required: true,
  },
  imageUrl: {
    type: String, // We will store the path/URL to the image here
    required: true,
  },
  // EXIF Data Fields
  cameraMake: {
    type: String,
    required: true, // This is our strict rule: No Make, No Entry.
  },
  cameraModel: {
    type: String,
    required: true,
  },
  exposureTime: {
    type: String,
  },
  iso: {
    type: String,
  },
  // Admin Moderation Flow
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected'],
    default: 'Pending', // Everything starts as pending automatically
  }
}, {
  timestamps: true // Automatically adds 'createdAt' and 'updatedAt' dates
});

module.exports = mongoose.model('Photo', photoSchema);