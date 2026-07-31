const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const env = require('./config/env');
const logger = require('./config/logger');
const { apiLimiter } = require('./middleware/rateLimit');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const routes = require('./routes');

const app = express();

// ---- Security ----
app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL === '*' ? true : env.CLIENT_URL, credentials: true }));

// ---- Body parsing ----
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ---- Request logging ----
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.originalUrl}`);
  next();
});

// ---- Rate limiting (global) ----
app.use('/api', apiLimiter);

// ---- Health check ----
app.get('/api/health', (req, res) => res.json({ success: true, message: 'Marketing Automation API is running' }));

// ---- Routes ----
app.use('/api', routes);

// ---- 404 + error handler ----
app.use(notFound);
app.use(errorHandler);

module.exports = app;
