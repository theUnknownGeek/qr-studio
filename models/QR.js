const mongoose = require('mongoose');

const qrSchema = new mongoose.Schema({
  text: { type: String, required: true },
  qrImage: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('QR', qrSchema);