'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { agentsAPI } from '@/lib/api';
import AgentCard from '@/components/agent/AgentCard';
import { Search, Zap, Star, TrendingUp, ArrowRight, Bot, Code, PenTool, BookOpen, Megaphone, Image, BarChart } from 'lucide-react';

const CATEGORIES = [
  { name: 'Coding', icon: <Code size={20} />, color: '#06b6d4' },
  { name: 'Writing', icon: <PenTool size={20} />, color: '#a78bfa' },
  { name: 'Study', icon: <BookOpen size={20} />, color: '#10b981' },
  { name: 'Marketing', icon: <Megaphone size={20} />, color: '#f87171' },
  { name: 'Image', icon: <Image size={20} />, color: '#fbbf24' },
  { name: 'Productivity', icon: <BarChart size={20} />, color: '#818cf8' },
];

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [trending, setTrending] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      agentsAPI.getAll({ featured: true, limit: 6 }),
      agentsAPI.getAll({ sort: 'usage', limit: 6 }),
    ]).then(([featRes, trendRes]) => {
      setFeatured(featRes.data.agents);
      setTrending(trendRes.data.agents);
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) window.location.href = `/explore?search=${encodeURIComponent(search)}`;
  };

  return (
    <div style={{ background: '#0f172a', minHeight: '100vh' }}>

      <section style={{
        padding: '80px 24px 60px',
        textAlign: 'center',
        background: 'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(99,102,241,0.15), transparent)',
      }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#6366f122', border: '1px solid #6366f144', borderRadius: 20, padding: '6px 16px', fontSize: 13, color: '#818cf8', fontWeight: 500, marginBottom: 24 }}>
            <Zap size={14} /> The AI Agent Marketplace
          </div>

          <h1 style={{ fontSize: 'clamp(36px, 6vw, 64px)', fontWeight: 900, lineHeight: 1.1, marginBottom: 20 }}>
            Discover, Build and Use<br />
            <span className="gradient-text">AI Agents</span> in One Platform
          </h1>

          <p style={{ color: '#94a3b8', fontSize: 18, marginBottom: 40, maxWidth: 520, margin: '0 auto 40px', lineHeight: 1.7 }}>
            Browse 100+ specialized AI agents. One click to start chatting.
          </p>

          <form onSubmit={handleSearch} style={{ maxWidth: 520, margin: '0 auto 40px', position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: '#475569' }} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search AI agents..."
              style={{ paddingLeft: 48, paddingRight: 120, height: 52, fontSize: 15, borderRadius: 14 }}
            />
            <button type="submit" className="btn-primary" style={{ position: 'absolute', right: 6, top: 6, padding: '8px 20px', borderRadius: 10 }}>
              Search
            </button>
          </form>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <Link href="/explore" className="btn-primary" style={{ textDecoration: 'none', padding: '12px 28px', fontSize: 15 }}>
              <Search size={16} /> Explore Agents
            </Link>
            <Link href="/signup" className="btn-outline" style={{ textDecoration: 'none', padding: '12px 28px', fontSize: 15 }}>
              Build Your Agent →
            </Link>
          </div>
        </div>
      </section>

      <section style={{ padding: '0 24px 60px' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
          {[
            { label: 'AI Agents', value: '100+', icon: <Bot size={20} /> },
            { label: 'Categories', value: '6', icon: <Zap size={20} /> },
            { label: 'Total Uses', value: '50K+', icon: <TrendingUp size={20} /> },
            { label: 'Avg Rating', value: '4.7★', icon: <Star size={20} /> },
          ].map(s => (
            <div key={s.label} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 14, padding: '20px', textAlign: 'center' }}>
              <div style={{ color: '#6366f1', marginBottom: 8, display: 'flex', justifyContent: 'center' }}>{s.icon}</div>
              <div style={{ fontSize: 28, fontWeight: 800, color: '#f1f5f9' }}>{s.value}</div>
              <div style={{ fontSize: 13, color: '#64748b' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ padding: '0 24px 60px' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <SectionHeader title="Browse by Category" subtitle="Find the perfect agent" href="/explore" />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 14 }}>
            {CATEGORIES.map(cat => (
              <Link key={cat.name} href={`/explore?category=${cat.name}`} style={{ textDecoration: 'none' }}>
                <div className="card-hover" style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 14, padding: '24px 16px', textAlign: 'center', cursor: 'pointer' }}>
                  <div style={{ width: 48, height: 48, borderRadius: 12, background: cat.color + '22', border: `1px solid ${cat.color}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', color: cat.color }}>
                    {cat.icon}
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 14, color: '#f1f5f9' }}>{cat.name} AI</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section style={{ padding: '0 24px 60px' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <SectionHeader title="⭐ Featured Agents" subtitle="Hand-picked top performers" href="/explore" />
          {loading ? <LoadingGrid /> : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
              {featured.map(agent => <AgentCard key={agent._id} agent={agent} />)}
            </div>
          )}
        </div>
      </section>

      <section style={{ padding: '0 24px 80px' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <SectionHeader title="🔥 Trending Now" subtitle="Most used agents this week" href="/explore?sort=usage" />
          {loading ? <LoadingGrid /> : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
              {trending.map(agent => <AgentCard key={agent._id} agent={agent} />)}
            </div>
          )}
        </div>
      </section>

      <section style={{ padding: '0 24px 80px' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', background: 'linear-gradient(135deg, #6366f1, #4f46e5)', borderRadius: 24, padding: '48px 40px', textAlign: 'center' }}>
          <h2 style={{ fontSize: 32, fontWeight: 800, color: 'white', marginBottom: 12 }}>Build Your Own AI Agent</h2>
          <p style={{ color: '#c7d2fe', marginBottom: 28, fontSize: 16 }}>No code required. Create and publish in minutes.</p>
          <Link href="/signup" style={{ textDecoration: 'none', background: 'white', color: '#4f46e5', padding: '12px 32px', fontSize: 15, borderRadius: 10, fontWeight: 700 }}>
            Start Building Free →
          </Link>
        </div>
      </section>
    </div>
  );
}

function SectionHeader({ title, subtitle, href }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24 }}>
      <div>
        <h2 style={{ fontSize: 24, fontWeight: 800, color: '#f1f5f9', marginBottom: 4 }}>{title}</h2>
        <p style={{ color: '#64748b', fontSize: 14 }}>{subtitle}</p>
      </div>
      <Link href={href} style={{ color: '#6366f1', fontSize: 14, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 500 }}>
        View all <ArrowRight size={14} />
      </Link>
    </div>
  );
}

function LoadingGrid() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
      {[...Array(6)].map((_, i) => (
        <div key={i} style={{ background: '#1e293b', borderRadius: 16, height: 260 }} />
      ))}
    </div>
  );
}