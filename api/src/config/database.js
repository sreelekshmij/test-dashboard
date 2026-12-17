const mongoose = require('mongoose');
const { mongoUri } = require('./env');

async function connectDatabase() {
  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
}

async function disconnectDatabase() {
  await mongoose.disconnect();
}

module.exports = { connectDatabase, disconnectDatabase };
