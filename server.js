// server.js
// This is the ENTRY POINT of our backend. Its only job is to:
//  1. Load environment variables
//  2. Connect to the database
//  3. Set up middleware
//  4. Mount our routes
//  5. Start listening for requests

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

// --- Middleware ---
app.use(cors());           // allows our React frontend (different port) to call this API
app.use(express.json());   // parses incoming JSON request bodies into req.body

// --- Connect to MongoDB ---
connectDB();

// --- Health check route ---
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Milk Tracker API is running' });
});

// --- Mount our REST API routes ---
// Every request to /api/milk/* will be handled by milkRoutes.js
const milkRoutes = require('./routes/milkRoutes');
app.use('/api/milk', milkRoutes);

// Every request to /api/auth/* will be handled by authRoutes.js
const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

// Every request to /api/users/* will be handled by userRoutes.js
const userRoutes = require('./routes/userRoutes');
app.use('/api/users', userRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
