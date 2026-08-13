// models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,       // no two users can share an email
      lowercase: true,    // normalize so "A@b.com" and "a@b.com" are treated the same
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
    },
    // The user's current price setting — like the CLI prototype's global price,
    // but scoped per-user since this is now a multi-user app.
    // New MilkEntry records lock in whatever this value is AT THE TIME they're created/updated.
    pricePerLiter: {
      type: Number,
      default: null,
      min: 0,
    },
  },
  { timestamps: true }
);

// --- Mongoose "pre-save hook" ---
// This runs automatically right BEFORE any user document is saved.
// We intercept it here to hash the password, so the plain-text version
// NEVER touches the database.
//
// Note: since this function is `async`, we do NOT use a `next` callback —
// Mongoose just waits for the returned promise to resolve (or reject on error).
userSchema.pre('save', async function () {
  // Only hash the password if it's new or being changed
  // (otherwise, e.g. updating just the name would re-hash the already-hashed password — bug!)
  if (!this.isModified('password')) {
    return;
  }

  const salt = await bcrypt.genSalt(10); // "salt" = random data mixed in so identical passwords don't produce identical hashes
  this.password = await bcrypt.hash(this.password, salt);
});

// --- Instance method ---
// Lets us call `user.matchPassword('typed-password')` later during login,
// instead of manually re-hashing and comparing every time.
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
