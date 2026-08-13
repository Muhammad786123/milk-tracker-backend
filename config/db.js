// config/db.js
// Keeping DB connection logic separate keeps server.js clean.
// This is a small taste of "separation of concerns" — the same idea behind MVC.

const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1); // stop the app if DB connection fails — no point running without a DB
  }
};

module.exports = connectDB;
