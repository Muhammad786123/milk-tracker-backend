// controllers/milkController.js
// Every function here is a direct translation of a function from the validated
// Python CLI prototype (milk_tracker_cli.py). Comments cross-reference the
// CLI function name so the logic mapping is easy to trace.

const MilkEntry = require('../models/MilkEntry');

// Small helper: today's date as 'YYYY-MM-DD' (matches str(date.today()) in Python).
// Note: uses server-local time via toISOString (UTC) — fine for now, but worth
// revisiting once real users in different timezones use this app.
const getTodayString = () => new Date().toISOString().split('T')[0];

// Mirrors ensure_today_entry() in the CLI: guarantees today has a record,
// creating one at 0 liters if it doesn't exist yet. 0 liters costs 0
// regardless of price, so we default pricePerLiter to 0 if the user hasn't
// set one yet.
const ensureTodayEntry = async (userId, currentPrice) => {
  const today = getTodayString();
  const existing = await MilkEntry.findOne({ user: userId, date: today });
  if (existing) return existing;

  return MilkEntry.create({
    user: userId,
    date: today,
    liters: 0,
    pricePerLiter: currentPrice || 0,
    amount: 0,
  });
};

// @route   GET /api/milk
// @desc    Get all milk entries for the logged-in user (auto-backfills today first)
const getMilkEntries = async (req, res) => {
  try {
    await ensureTodayEntry(req.user._id, req.user.pricePerLiter);
    const entries = await MilkEntry.find({ user: req.user._id }).sort({ date: -1 });
    res.status(200).json(entries);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @route   GET /api/milk/total
// @desc    Mirrors view_total() in the CLI: totals across all entries
const getTotal = async (req, res) => {
  try {
    const entries = await MilkEntry.find({ user: req.user._id });
    const totalLiters = entries.reduce((sum, e) => sum + e.liters, 0);
    const totalAmount = entries.reduce((sum, e) => sum + e.amount, 0);
    res.status(200).json({
      totalLiters: Math.round(totalLiters * 100) / 100,
      totalAmount: Math.round(totalAmount * 100) / 100,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @route   PUT /api/milk/today
// @desc    Mirrors update_todays_entry() in the CLI: add/update TODAY's liters
//          using the user's CURRENT price setting.
const updateTodayEntry = async (req, res) => {
  try {
    if (!req.user.pricePerLiter) {
      return res.status(400).json({ message: 'Set a price per liter first' });
    }

    const { liters } = req.body;
    if (liters === undefined || liters < 0) {
      return res.status(400).json({ message: 'liters must be a number >= 0' });
    }

    const today = getTodayString();
    const price = req.user.pricePerLiter;
    const amount = Math.round(liters * price * 100) / 100;

    // upsert: true means "create it if it somehow doesn't exist yet" — belt-and-suspenders
    // alongside ensureTodayEntry(), since this endpoint might be hit directly.
    const entry = await MilkEntry.findOneAndUpdate(
      { user: req.user._id, date: today },
      { liters, pricePerLiter: price, amount },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json(entry);
  } catch (error) {
    res.status(400).json({ message: 'Invalid data', error: error.message });
  }
};

// @route   PUT /api/milk/:id
// @desc    Mirrors edit_previous_entry() in the CLI: correct a PAST day's liters.
//          The entry's ORIGINAL locked-in pricePerLiter is preserved on purpose —
//          only liters and amount change.
const editPastEntry = async (req, res) => {
  try {
    const { liters } = req.body;
    if (liters === undefined || liters < 0) {
      return res.status(400).json({ message: 'liters must be a number >= 0' });
    }

    const entry = await MilkEntry.findOne({ _id: req.params.id, user: req.user._id });
    if (!entry) {
      return res.status(404).json({ message: 'Entry not found' });
    }

    entry.liters = liters;
    entry.amount = Math.round(liters * entry.pricePerLiter * 100) / 100; // price stays locked
    await entry.save();

    res.status(200).json(entry);
  } catch (error) {
    res.status(400).json({ message: 'Invalid data', error: error.message });
  }
};

// @route   DELETE /api/milk/reset
// @desc    Mirrors reset_data() in the CLI: wipe ALL entries AND reset the price setting
const resetAll = async (req, res) => {
  try {
    await MilkEntry.deleteMany({ user: req.user._id });
    req.user.pricePerLiter = null;
    await req.user.save();
    res.status(200).json({ message: 'All data has been reset' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getMilkEntries,
  getTotal,
  updateTodayEntry,
  editPastEntry,
  resetAll,
};
