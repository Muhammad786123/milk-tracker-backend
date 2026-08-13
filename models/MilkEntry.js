// models/MilkEntry.js
// A "Model" in MVC = the shape of our data + validation rules.
//
// Design mirrors the validated CLI prototype:
//  - date is stored as 'YYYY-MM-DD' (a plain string) so "one entry per day" is trivial to enforce
//  - pricePerLiter is LOCKED IN on this entry at the moment it's created/updated for "today" —
//    editing a past entry's liters later does NOT change this, so old bills don't retroactively change
//  - amount is precomputed server-side (liters * pricePerLiter) so the client never has to
//    replicate that math or risk it drifting out of sync

const mongoose = require('mongoose');

const milkEntrySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: {
      type: String, // 'YYYY-MM-DD'
      required: [true, 'Date is required'],
    },
    liters: {
      type: Number,
      required: true,
      min: [0, 'Litres cannot be negative'],
      default: 0,
    },
    pricePerLiter: {
      type: Number,
      required: true,
      min: 0,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Enforces "one entry per user per day" at the database level — a second
// attempt to insert the same {user, date} pair will throw a duplicate-key error.
milkEntrySchema.index({ user: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('MilkEntry', milkEntrySchema);
