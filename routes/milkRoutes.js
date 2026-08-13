// routes/milkRoutes.js
// Route order matters! Express matches top-to-bottom, so a specific static
// path like '/today' or '/reset' MUST be declared before the generic '/:id'
// pattern — otherwise Express would think "today" or "reset" IS an :id value.

const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');

const {
  getMilkEntries,
  getTotal,
  updateTodayEntry,
  editPastEntry,
  resetAll,
} = require('../controllers/milkController');

router.get('/', protect, getMilkEntries);        // GET    /api/milk        -> list all (auto-backfills today)
router.get('/total', protect, getTotal);          // GET    /api/milk/total  -> total liters + bill
router.put('/today', protect, updateTodayEntry);  // PUT    /api/milk/today  -> add/update today's entry
router.delete('/reset', protect, resetAll);       // DELETE /api/milk/reset  -> wipe everything

router.put('/:id', protect, editPastEntry);       // PUT    /api/milk/:id    -> edit a past entry (must be LAST)

module.exports = router;
