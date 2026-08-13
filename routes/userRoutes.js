// routes/userRoutes.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { getMe, setPricePerLiter } = require('../controllers/userController');

router.get('/me', protect, getMe);           // GET /api/users/me
router.put('/price', protect, setPricePerLiter); // PUT /api/users/price

module.exports = router;
