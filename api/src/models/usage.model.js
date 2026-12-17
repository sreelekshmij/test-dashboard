const mongoose = require('mongoose');
const services = require('../config/services');

const usageSchema = new mongoose.Schema({
  service: { type: String, required: true, enum: services.map(({ id }) => id) },
  date: { type: String, required: true },
  requests: { type: Number, required: true, min: 0 },
  errorCount: { type: Number, required: true, min: 0 },
  averageLatencyMs: { type: Number, required: true, min: 0 }
}, { timestamps: true });

usageSchema.index({ service: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Usage', usageSchema);
