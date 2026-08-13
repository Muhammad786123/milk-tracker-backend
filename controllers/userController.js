// controllers/userController.js
// Separate from authController on purpose: authController = "prove who you are"
// (register/login). userController = "manage your own profile/settings" once logged in.

// @route   GET /api/users/me
// @desc    Get the logged-in user's profile + current price setting
const getMe = async (req, res) => {
  // req.user was already loaded (minus password) by the `protect` middleware
  res.status(200).json({
    _id: req.user._id,
    name: req.user.name,
    email: req.user.email,
    pricePerLiter: req.user.pricePerLiter,
  });
};

// @route   PUT /api/users/price
// @desc    Set/update the price per liter (mirrors set_price() in the CLI prototype)
const setPricePerLiter = async (req, res) => {
  try {
    const { pricePerLiter } = req.body;

    if (pricePerLiter === undefined || pricePerLiter === null || pricePerLiter <= 0) {
      return res.status(400).json({ message: 'pricePerLiter must be a number greater than 0' });
    }

    req.user.pricePerLiter = pricePerLiter;
    await req.user.save();

    res.status(200).json({ pricePerLiter: req.user.pricePerLiter });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { getMe, setPricePerLiter };
