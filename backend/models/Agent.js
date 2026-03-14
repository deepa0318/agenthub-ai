const mongoose = require('mongoose');

const agentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  category: {
    type: String,
    required: true,
    enum: ['Coding', 'Writing', 'Study', 'Marketing', 'Image', 'Productivity']
  },
  toolType: {
    type: String,
    enum: ['Chatbot', 'API Tool', 'Workflow Agent'],
    default: 'Chatbot'
  },
  apiEndpoint: { type: String, default: '' },
  inputFields: [{ name: String, type: String, required: Boolean }],
  outputFormat: { type: String, default: 'text' },
  creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  creatorName: { type: String, required: true },
  isVerifiedDeveloper: { type: Boolean, default: false },
  systemPrompt: { type: String, required: true },
  icon: { type: String, default: '🤖' },
  tags: [{ type: String }],
  rating: { type: Number, default: 0, min: 0, max: 5 },
  ratingCount: { type: Number, default: 0 },
  usageCount: { type: Number, default: 0 },
  totalRequests: { type: Number, default: 0 },
  isFeatured: { type: Boolean, default: false },
  isTrending: { type: Boolean, default: false },
  isPublished: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Agent', agentSchema);