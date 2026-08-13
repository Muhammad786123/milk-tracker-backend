// utils/generateToken.js
// A JWT has 3 parts: header.payload.signature
//   - header: metadata (algorithm used)
//   - payload: the actual data we embed (here: just the user's id)
//   - signature: created using our JWT_SECRET, proves the token wasn't tampered with
//
// Anyone can READ a JWT's payload (it's just base64, not encrypted!) — never put
// passwords or sensitive data in it. But nobody can FORGE a valid one without our secret.

const jwt = require('jsonwebtoken');

const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },           // payload: what we embed in the token
    process.env.JWT_SECRET,  // secret key used to sign it
    { expiresIn: '30d' }     // token becomes invalid after 30 days
  );
};

module.exports = generateToken;
