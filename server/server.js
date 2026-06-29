const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Route Imports
const authRoutes = require('./routes/auth');
const postRoutes = require('./routes/posts');
const feedRoutes = require('./routes/feed');
const logRoutes = require('./routes/logs');

// Service Imports
const { startScheduler } = require('./services/scheduler');

// App Initialization
const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors({
  origin: '*', // In production, replace with specific frontend domain
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// API Routes Configuration
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/feed', feedRoutes);
app.use('/api/logs', logRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date() });
});

// Global Error Handler Middleware
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err.stack);
  res.status(500).json({ error: 'An unexpected error occurred on the server.' });
});

// Start express application and scheduler
app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(` Multi-Channel Publisher Server running on port ${PORT}`);
  console.log(`==================================================`);
  
  // Start the background cron scheduler polling for scheduled posts
  startScheduler();
});
