const express = require('express');
const Review = require('../models/Review');
const Agent = require('../models/Agent');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/reviews/:agentId
router.get('/:agentId', async (req, res) => {
  try {
    const reviews = await Review.find({ agentId: req.params.agentId }).sort({ createdAt: -1 });
    res.json({ reviews });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/reviews/:agentId
router.post('/:agentId', protect, async (req, res) => {
  try {
    const { rating, comment } = req.body;

    // Upsert review
    const review = await Review.findOneAndUpdate(
      { userId: req.user._id, agentId: req.params.agentId },
      { rating, comment, userName: req.user.name },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    // Recalculate agent rating
    const reviews = await Review.find({ agentId: req.params.agentId });
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

    await Agent.findByIdAndUpdate(req.params.agentId, {
      rating: Math.round(avgRating * 10) / 10,
      ratingCount: reviews.length
    });

    res.status(201).json({ review });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
