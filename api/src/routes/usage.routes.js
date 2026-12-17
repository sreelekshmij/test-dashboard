const express = require('express');
const { listServices, listUsage } = require('../controllers/usage.controller');

const router = express.Router();
router.get('/services', listServices);
router.get('/usage', listUsage);

module.exports = router;
