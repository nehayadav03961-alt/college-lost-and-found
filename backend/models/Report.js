const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    itemName: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    date: { type: String, required: true },
    reportType: { type: String, enum: ['Lost', 'Found'], required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Report', reportSchema);
