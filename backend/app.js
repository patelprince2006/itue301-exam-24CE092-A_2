const express = require('express');
const cors = require('cors');
const requestLogger = require('./middleware/requestLogger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const hubRoutes = require('./routes/hubRoutes');
const parcelRoutes = require('./routes/parcelRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim());

const isLocalDevOrigin = (origin) =>
  /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);

// 1. Global request logger
app.use(requestLogger);

// 2. JSON body parser
app.use(express.json({ limit: '1mb' }));

// 3. CORS configuration
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin) || isLocalDevOrigin(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
    exposedHeaders: ['X-Cache', 'X-Response-Time'],
  })
);

app.get('/api/v1/health', (_req, res) => {
  res.status(200).json({
    success: true,
    service: 'SwiftParcel API',
    timestamp: new Date().toISOString(),
  });
});

// 4. API routers
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);
app.use('/api/v1/admin', adminRoutes);

// 5. 404 handler
app.use(notFound);

// 6. Global error handler (must be registered last)
app.use(errorHandler);

module.exports = app;
