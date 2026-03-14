const express = require('express');
const Agent = require('../models/Agent');
const ToolUsage = require('../models/ToolUsage');
const Review = require('../models/Review');
const jwt = require('jsonwebtoken');

const router = express.Router();

const protect = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Not authorized' });
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// Developer overall analytics
router.get('/developer', protect, async (req, res) => {
  try {
    const agents = await Agent.find({ creator: req.user.id });
    const agentIds = agents.map(a => a._id);

    const totalUsage = await ToolUsage.countDocuments({ toolId: { $in: agentIds } });
    const totalRequests = agents.reduce((sum, a) => sum + (a.totalRequests || 0), 0);
    const avgRating = agents.length
      ? (agents.reduce((sum, a) => sum + (a.rating || 0), 0) / agents.length).toFixed(1)
      : 0;

    // Last 7 days usage
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const start = new Date(date.setHours(0, 0, 0, 0));
      const end = new Date(date.setHours(23, 59, 59, 999));
      const count = await ToolUsage.countDocuments({
        toolId: { $in: agentIds },
        timestamp: { $gte: start, $lte: end }
      });
      last7Days.push({
        date: start.toLocaleDateString('en-US', { weekday: 'short' }),
        count
      });
    }

    res.json({
      totalAgents: agents.length,
      totalUsage,
      totalRequests,
      avgRating,
      last7Days,
      agents: agents.map(a => ({
        _id: a._id,
        name: a.name,
        icon: a.icon,
        category: a.category,
        toolType: a.toolType,
        usageCount: a.usageCount,
        totalRequests: a.totalRequests,
        rating: a.rating,
        ratingCount: a.ratingCount,
      }))
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Single tool analytics
router.get('/tool/:id', protect, async (req, res) => {
  try {
    const agent = await Agent.findById(req.params.id);
    if (!agent) return res.status(404).json({ message: 'Agent not found' });
    if (agent.creator.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const reviews = await Review.find({ agentId: req.params.id });

    // Last 7 days
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const start = new Date(date.setHours(0, 0, 0, 0));
      const end = new Date(date.setHours(23, 59, 59, 999));
      const count = await ToolUsage.countDocuments({
        toolId: req.params.id,
        timestamp: { $gte: start, $lte: end }
      });
      last7Days.push({
        date: start.toLocaleDateString('en-US', { weekday: 'short' }),
        count
      });
    }

    res.json({
      agent,
      totalUsage: agent.usageCount,
      totalRequests: agent.totalRequests,
      avgRating: agent.rating,
      reviewCount: reviews.length,
      last7Days,
      recentReviews: reviews.slice(0, 5)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;