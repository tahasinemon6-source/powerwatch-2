'use strict';

/**
 * PowerWatch – server.js
 * Application entry point. Loads environment, connects to DB, starts HTTP server.
 */

require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 3000;

// Connect to MongoDB, then start server
(async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`✅  PowerWatch server running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
    });
  } catch (err) {
    console.error('❌  Failed to start server:', err.message);
    process.exit(1);
  }
})();
