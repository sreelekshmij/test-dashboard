const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('node:path');
const fs = require('node:fs');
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
app.use('/api', notFound);

if (process.env.NODE_ENV === 'production') {
  const frontend = path.resolve(__dirname, '../../frontend/dist');
  const index = path.join(frontend, 'index.html');
  if (!fs.existsSync(index)) throw new Error('Frontend build missing. Run npm run build.');
  app.use(express.static(frontend));
  app.get('/{*path}', (req, res) => res.sendFile(index));
}

app.use(notFound);
app.use(errorHandler);

module.exports = app;
