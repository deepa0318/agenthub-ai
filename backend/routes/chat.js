const express = require('express');
const Agent = require('../models/Agent');
const ToolUsage = require('../models/ToolUsage');
const jwt = require('jsonwebtoken');
const Groq = require('groq-sdk');

const router = express.Router();
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const optionalAuth = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (token) req.user = jwt.verify(token, process.env.JWT_SECRET);
  } catch {}
  next();
};

router.post('/:agentId', optionalAuth, async (req, res) => {
  try {
    const { message, sessionId, history = [] } = req.body;
    const agent = await Agent.findById(req.params.agentId);
    if (!agent) return res.status(404).json({ message: 'Agent not found' });

    const startTime = Date.now();

    const messages = [
      { role: 'system', content: agent.systemPrompt },
      ...history.slice(-6),
      { role: 'user', content: message }
    ];

    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages,
      max_tokens: 1024,
      temperature: 0.7,
    });

    const reply = completion.choices[0].message.content;
    const responseTime = Date.now() - startTime;

    // Track usage
    await ToolUsage.create({
      toolId: agent._id,
      userId: req.user?.id || null,
      sessionId: sessionId || null,
      responseTime,
    });

    await Agent.findByIdAndUpdate(agent._id, {
      $inc: { usageCount: 1, totalRequests: 1 }
    });

    res.json({ reply, responseTime });
  } catch (err) {
    console.error('Chat error:', err.message);
    res.status(500).json({ message: err.message });
  }
});

router.get('/history/:agentId', optionalAuth, async (req, res) => {
  res.json({ messages: [] });
});

module.exports = router;