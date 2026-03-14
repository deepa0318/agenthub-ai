const mongoose = require('mongoose');

const toolUsageSchema = new mongoose.Schema({
  toolId: { type: mongoose.Schema.Types.ObjectId, ref: 'Agent', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  sessionId: { type: String },
  timestamp: { type: Date, default: Date.now },
  responseTime: { type: Number, default: 0 },
});

module.exports = mongoose.model('ToolUsage', toolUsageSchema);