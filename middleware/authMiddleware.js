// middleware/authMiddleware.js
// Middleware = a function that runs BEFORE the controller, and can either:
//   - let the request continue (call next())
//   - stop it early (send a response, e.g. 401 Unauthorized)
//
// This one checks: "does this request have a valid JWT?" If yes, we look up
// the user and attach it to req.user, so every controller after this can
// simply use req.user._id — no need to re-verify the token in every controller.

const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  // Convention: token is sent as "Authorization: Bearer <token>"
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer')) {
    try {
      // "Bearer eyJhbGci..." -> split on space, take the second part
      token = authHeader.split(' ')[1];

      // Verify the token's signature using our secret.
      // If it's invalid or expired, this throws an error (caught below).
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // decoded = { id: 'someUserId', iat: ..., exp: ... }
      // Look up the user, excluding the password field from the result
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({ message: 'User no longer exists' });
      }

      next(); // token is valid, user found -> proceed to the controller
    } catch (error) {
      return res.status(401).json({ message: 'Not authorized, token invalid or expired' });
    }
  } else {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }
};

module.exports = { protect };
