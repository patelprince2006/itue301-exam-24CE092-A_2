require('dotenv').config();
const connectDB = require('./config/db');
const app = require('./app');

// Register EventEmitter notification listener once at application startup
require('./listeners/notificationListener');

const PORT = Number(process.env.PORT) || 5000;

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`SwiftParcel API server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start SwiftParcel server:', err.message);
    process.exit(1);
  }
};

startServer();
