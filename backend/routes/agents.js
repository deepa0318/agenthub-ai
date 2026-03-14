const express = require('express');
const Agent = require('../models/Agent');
const jwt = require('jsonwebtoken');

const router = express.Router();

const optionalAuth = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;
    }
  } catch {}
  next();
};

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

router.get('/', optionalAuth, async (req, res) => {
  try {
    const { category, search, sort, featured, trending, limit = 20, page = 1 } = req.query;
    const query = { isPublished: true };
    if (category && category !== 'All') query.category = category;
    if (featured === 'true') query.isFeatured = true;
    if (trending === 'true') query.isTrending = true;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    let sortObj = { createdAt: -1 };
    if (sort === 'rating') sortObj = { rating: -1 };
    if (sort === 'usage') sortObj = { usageCount: -1 };
    if (sort === 'trending') sortObj = { usageCount: -1, rating: -1 };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const agents = await Agent.find(query).sort(sortObj).skip(skip).limit(parseInt(limit));
    const total = await Agent.countDocuments(query);
    res.json({ agents, total, pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/recommend', optionalAuth, async (req, res) => {
  try {
    const { category } = req.query;
    let agents;
    if (category) {
      agents = await Agent.find({ category, isPublished: true }).sort({ rating: -1 }).limit(6);
    } else {
      agents = await Agent.find({ isPublished: true, isFeatured: true }).sort({ usageCount: -1 }).limit(6);
    }
    res.json({ agents });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/developer/my-agents', protect, async (req, res) => {
  try {
    const agents = await Agent.find({ creator: req.user.id }).sort({ createdAt: -1 });
    res.json({ agents });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const agent = await Agent.findById(req.params.id);
    if (!agent) return res.status(404).json({ message: 'Agent not found' });
    res.json({ agent });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const { name, description, category, systemPrompt, icon, tags } = req.body;
    const user = await require('../models/User').findById(req.user.id);
    const agent = await Agent.create({
      name, description, category, systemPrompt,
      icon: icon || '🤖',
      tags: tags || [],
      creator: req.user.id,
      creatorName: user?.name || 'Developer'
    });
    res.status(201).json({ agent });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', protect, async (req, res) => {
  try {
    const agent = await Agent.findById(req.params.id);
    if (!agent) return res.status(404).json({ message: 'Agent not found' });
    if (agent.creator.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const updated = await Agent.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ agent: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    const agent = await Agent.findById(req.params.id);
    if (!agent) return res.status(404).json({ message: 'Agent not found' });
    if (agent.creator.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await Agent.findByIdAndDelete(req.params.id);
    res.json({ message: 'Agent deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;