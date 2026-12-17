const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { clientUrl } = require('./config/env');
const usageRoutes = require('./routes/usage.routes');
const { notFound, errorHandler } = require('./middleware/errors');

const app = express();
app.disable('x-powered-by');
app.use(cors({ origin: clientUrl }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({ status: connected ? 'ok' : 'unavailable' });
});

app.use('/api', usageRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
