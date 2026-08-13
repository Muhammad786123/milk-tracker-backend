// controllers/authController.js
const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// @route   POST /api/auth/register
// @desc    Create a new user account
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if a user with this email already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // This triggers the pre('save') hook in User.js, which hashes the password
    const user = await User.create({ name, email, password });

    // Respond with user info + a fresh JWT so they're immediately logged in
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(400).json({ message: 'Invalid data', error: error.message });
  }
};

// @route   POST /api/auth/login
// @desc    Authenticate a user and return a token
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    // Important: we check "user exists AND password matches" in one combined
    // condition, and give the SAME error message either way. This prevents
    // leaking which emails are registered (a small but real security detail).
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { registerUser, loginUser };
