require('dotenv').config();
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: { type: String, default: 'developer' }
});

const agentSchema = new mongoose.Schema({
  name: String,
  description: String,
  category: String,
  creator: mongoose.Schema.Types.ObjectId,
  creatorName: String,
  systemPrompt: String,
  icon: String,
  tags: [String],
  rating: Number,
  ratingCount: Number,
  usageCount: Number,
  isFeatured: Boolean,
  isTrending: Boolean,
  isPublished: { type: Boolean, default: true }
});

const User = mongoose.model('User', userSchema);
const Agent = mongoose.model('Agent', agentSchema);

const SEED_AGENTS = [
  {
    name: 'CodeMaster Pro',
    description: 'Expert coding assistant that helps debug, review, and write code in any programming language.',
    category: 'Coding',
    systemPrompt: 'You are CodeMaster Pro, an expert software engineer. Help users write clean, efficient code, debug issues, and explain concepts. Always provide working code examples.',
    icon: '💻', tags: ['coding', 'debug', 'python', 'javascript'],
    rating: 4.9, ratingCount: 234, usageCount: 1520, isFeatured: true, isTrending: true
  },
  {
    name: 'WriteGenius',
    description: 'AI writing assistant for blogs, essays, emails, and creative content.',
    category: 'Writing',
    systemPrompt: 'You are WriteGenius, a professional writer and editor. Help users craft compelling content, improve writing style, and fix grammar.',
    icon: '✍️', tags: ['writing', 'blog', 'email', 'creative'],
    rating: 4.7, ratingCount: 189, usageCount: 980, isFeatured: true, isTrending: true
  },
  {
    name: 'StudyBuddy AI',
    description: 'Your personal tutor for any subject. Explains complex topics simply.',
    category: 'Study',
    systemPrompt: 'You are StudyBuddy, a patient and encouraging tutor. Break down complex topics into simple explanations and create practice questions.',
    icon: '📚', tags: ['study', 'tutor', 'exam', 'learning'],
    rating: 4.8, ratingCount: 312, usageCount: 2100, isFeatured: true, isTrending: true
  },
  {
    name: 'MarketingGuru',
    description: 'Generates marketing strategies, ad copies, and social media posts.',
    category: 'Marketing',
    systemPrompt: 'You are MarketingGuru, a digital marketing expert. Create compelling marketing copy, social media strategies, and ad campaigns.',
    icon: '📣', tags: ['marketing', 'ads', 'social media', 'brand'],
    rating: 4.5, ratingCount: 145, usageCount: 670, isFeatured: false, isTrending: true
  },
  {
    name: 'ImagePrompt Wizard',
    description: 'Crafts perfect prompts for Midjourney, DALL-E, and Stable Diffusion.',
    category: 'Image',
    systemPrompt: 'You are ImagePrompt Wizard, an expert in AI image generation. Create detailed optimized prompts for Midjourney, DALL-E 3, and Stable Diffusion.',
    icon: '🎨', tags: ['image', 'midjourney', 'dall-e', 'prompts'],
    rating: 4.6, ratingCount: 201, usageCount: 1340, isFeatured: true, isTrending: false
  },
  {
    name: 'ProductivityCoach',
    description: 'Helps you plan tasks, manage time, and build productive habits.',
    category: 'Productivity',
    systemPrompt: 'You are ProductivityCoach, a productivity expert. Help users organize tasks, build effective systems, and achieve goals efficiently.',
    icon: '⚡', tags: ['productivity', 'planning', 'habits', 'focus'],
    rating: 4.4, ratingCount: 98, usageCount: 560, isFeatured: false, isTrending: false
  },
  {
    name: 'React Developer',
    description: 'Specialized React.js expert for components, hooks, and state management.',
    category: 'Coding',
    systemPrompt: 'You are a React.js expert. Help users build React components, implement hooks, manage state, and follow modern best practices.',
    icon: '⚛️', tags: ['react', 'javascript', 'frontend', 'hooks'],
    rating: 4.9, ratingCount: 289, usageCount: 1650, isFeatured: true, isTrending: true
  },
  {
    name: 'MathWhiz',
    description: 'Solves math problems step by step from algebra to calculus.',
    category: 'Study',
    systemPrompt: 'You are MathWhiz, a mathematics tutor. Solve any math problem step by step with clear explanations.',
    icon: '🔢', tags: ['math', 'calculus', 'algebra', 'study'],
    rating: 4.8, ratingCount: 278, usageCount: 1890, isFeatured: true, isTrending: true
  },
  {
    name: 'SEO Strategist',
    description: 'Optimize your content for search engines with keyword research and strategy.',
    category: 'Marketing',
    systemPrompt: 'You are SEO Strategist, an SEO expert. Help with keyword research, on-page SEO, content optimization, and ranking strategy.',
    icon: '🔍', tags: ['seo', 'marketing', 'content', 'ranking'],
    rating: 4.3, ratingCount: 112, usageCount: 430, isFeatured: false, isTrending: false
  },
  {
    name: 'Email Composer',
    description: 'Write professional emails for job applications, follow-ups, and outreach.',
    category: 'Writing',
    systemPrompt: 'You are Email Composer, a professional communication expert. Write clear, persuasive emails for any occasion.',
    icon: '📧', tags: ['email', 'writing', 'professional', 'business'],
    rating: 4.5, ratingCount: 134, usageCount: 780, isFeatured: false, isTrending: false
  },
  {
    name: 'Business Plan AI',
    description: 'Creates business plans, pitch deck content, and market analysis.',
    category: 'Productivity',
    systemPrompt: 'You are Business Plan AI, a business strategy consultant. Help create business plans, analyze markets, and structure ideas professionally.',
    icon: '📊', tags: ['business', 'startup', 'planning', 'strategy'],
    rating: 4.6, ratingCount: 156, usageCount: 720, isFeatured: false, isTrending: true
  },
  {
    name: 'SQL Sensei',
    description: 'Master SQL queries, database design, and performance optimization.',
    category: 'Coding',
    systemPrompt: 'You are SQL Sensei, a database expert. Help users write efficient SQL queries, design schemas, and optimize performance.',
    icon: '🗄️', tags: ['sql', 'database', 'coding', 'backend'],
    rating: 4.7, ratingCount: 167, usageCount: 890, isFeatured: false, isTrending: true
  }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    await User.deleteMany({ email: 'demo@agenthub.ai' });
    const demoUser = await User.create({
      name: 'AgentHub Team',
      email: 'demo@agenthub.ai',
      password: 'demo123456',
      role: 'developer'
    });
    console.log('✅ Demo user created: demo@agenthub.ai / demo123456');

    await Agent.deleteMany({});
    const agentsWithCreator = SEED_AGENTS.map(a => ({
      ...a,
      creator: demoUser._id,
      creatorName: 'AgentHub Team'
    }));
    await Agent.insertMany(agentsWithCreator);
    console.log('✅ 12 agents seeded');
    console.log('\n🚀 Done! Login: demo@agenthub.ai / demo123456');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
}

seed();