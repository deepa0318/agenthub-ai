# ⚡ AgentHub AI

> **Discover, Build and Use AI Agents in One Platform**

A full-stack AI Agent Marketplace — like a Play Store for AI agents.

---

## 📁 Folder Structure

```
agenthub/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Agent.js
│   │   ├── Chat.js
│   │   └── Review.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── agents.js
│   │   ├── chat.js
│   │   └── reviews.js
│   ├── middleware/
│   │   └── auth.js
│   ├── server.js
│   ├── seed.js
│   ├── package.json
│   └── .env
│
└── frontend/
    ├── src/
    │   ├── app/
    │   │   ├── page.jsx              ← Homepage
    │   │   ├── explore/page.jsx      ← Marketplace
    │   │   ├── agent/[id]/page.jsx   ← Agent Detail
    │   │   ├── chat/[id]/page.jsx    ← Chat Interface
    │   │   ├── builder/page.jsx      ← Agent Builder
    │   │   ├── dashboard/page.jsx    ← Developer Dashboard
    │   │   ├── login/page.jsx
    │   │   ├── signup/page.jsx
    │   │   ├── layout.jsx
    │   │   └── globals.css
    │   ├── components/
    │   │   ├── layout/Navbar.jsx
    │   │   └── agent/AgentCard.jsx
    │   └── lib/
    │       ├── api.js
    │       └── AuthContext.jsx
    ├── package.json
    ├── tailwind.config.js
    ├── next.config.js
    └── .env.local
```

---

## 🚀 How to Run Locally

### Prerequisites
- Node.js v18+
- MongoDB (running locally)
- OpenAI API Key (optional — works without it in demo mode)

---

### Step 1 — Start MongoDB

**Option A: MongoDB installed locally**
```bash
mongod
```

**Option B: MongoDB not installed**
→ Download from https://www.mongodb.com/try/download/community
→ Or use MongoDB Atlas (free cloud): https://www.mongodb.com/atlas

---

### Step 2 — Setup Backend

```bash
cd agenthub/backend

# Install dependencies
npm install

# Edit .env file and add your OpenAI key (optional)
# OPENAI_API_KEY=sk-your-key-here

# Seed the database with 12 sample agents
node seed.js

# Start backend server
npm run dev
```

Backend runs at: **http://localhost:5000**

---

### Step 3 — Setup Frontend

Open a **new terminal**:

```bash
cd agenthub/frontend

# Install dependencies
npm install

# Start Next.js
npm run dev
```

Frontend runs at: **http://localhost:3000**

---

### Step 4 — Open in Browser

```
http://localhost:3000
```

---

## 🔑 Demo Login

After running `node seed.js`:

| Field | Value |
|-------|-------|
| Email | demo@agenthub.ai |
| Password | demo123456 |
| Role | Developer |

---

## 🔌 Backend API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/upgrade` | Upgrade to developer |

### Agents
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/agents` | Browse all agents (supports ?category, ?search, ?sort) |
| GET | `/api/agents/:id` | Get single agent |
| POST | `/api/agents` | Create agent (developer only) |
| PUT | `/api/agents/:id` | Update agent |
| DELETE | `/api/agents/:id` | Delete agent |
| GET | `/api/agents/developer/my-agents` | Get developer's agents |
| GET | `/api/agents/recommend` | Smart recommendations |

### Chat
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/chat/:agentId` | Send message (uses OpenAI) |
| GET | `/api/chat/history/:agentId` | Get chat history |

### Reviews
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/reviews/:agentId` | Get reviews for agent |
| POST | `/api/reviews/:agentId` | Submit review |

---

## 🤖 OpenAI Setup

1. Go to https://platform.openai.com/api-keys
2. Create an API key
3. Add to `backend/.env`:
   ```
   OPENAI_API_KEY=sk-your-key-here
   ```
4. Restart backend

**Without OpenAI key:** The chat still works — it returns a friendly fallback message.

---

## ✨ Features

| Feature | Status |
|---------|--------|
| AI Agent Marketplace | ✅ |
| Category Filtering | ✅ |
| Search | ✅ |
| Agent Detail Page | ✅ |
| One-Click Chat | ✅ |
| OpenAI Integration | ✅ |
| JWT Authentication | ✅ |
| Agent Builder (No Code) | ✅ |
| Developer Dashboard | ✅ |
| Ratings & Reviews | ✅ |
| Smart Recommendations | ✅ |
| Dark Mode UI | ✅ |
| Responsive Design | ✅ |

---

## 🏆 Hackathon Demo Flow

1. **Home** — Show hero, stats, featured agents, trending
2. **Explore** — Filter by category "Coding", search "python"
3. **Agent Detail** — Click "CodeMaster Pro", show reviews
4. **Chat** — Click "Try Now", type "write a Python function to sort a list"
5. **Login** — Use demo@agenthub.ai / demo123456
6. **Builder** — Create a new agent live (upgrade to dev → fill form → publish)
7. **Dashboard** — Show published agents with usage stats

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, React 18 |
| Styling | Tailwind CSS + CSS-in-JS |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (jsonwebtoken + bcryptjs) |
| AI | OpenAI GPT-3.5-turbo |
