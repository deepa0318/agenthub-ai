'use client';
import { useState, useEffect } from 'react';
import AgentCard from '@/components/agent/AgentCard';
import { Search, X } from 'lucide-react';
import axios from 'axios';

const CATEGORIES = ['All', 'Coding', 'Writing', 'Study', 'Marketing', 'Image', 'Productivity'];
const SORT_OPTIONS = [
  { value: 'createdAt', label: 'Newest' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'usage', label: 'Most Used' },
  { value: 'trending', label: 'Trending' },
];

export default function ExplorePage() {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [searchInput, setSearchInput] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('createdAt');

  useEffect(() => {
    fetchAgents('');
  }, [category, sort]);

  const fetchAgents = async (searchTerm) => {
    setLoading(true);
    try {
      let url = `http://127.0.0.1:5000/api/agents?sort=${sort}&limit=24`;
      if (category !== 'All') url += `&category=${category}`;
      if (searchTerm) url += `&search=${encodeURIComponent(searchTerm)}`;
      const res = await axios.get(url);
      setAgents(res.data.agents);
      setTotal(res.data.total);
    } catch (err) {
      console.error(err);
      setAgents([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchAgents(searchInput);
  };

  const clearSearch = () => {
    setSearchInput('');
    fetchAgents('');
  };

  return (
    <div style={{ background: '#0f172a', minHeight: '100vh', padding: '40px 24px' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto' }}>

        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 32, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>Explore AI Agents</h1>
          <p style={{ color: '#64748b', fontSize: 15 }}>{total > 0 ? `${total} agents available` : 'Discover AI agents'}</p>
        </div>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 24 }}>
          <form onSubmit={handleSearch} style={{ flex: 1, minWidth: 240, position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#475569' }} />
            <input
              value={searchInput}
              onChange={e => { setSearchInput(e.target.value); fetchAgents(e.target.value); }}
              placeholder="Search agents... (press Enter)"
              style={{ paddingLeft: 42, paddingRight: searchInput ? 40 : 14, height: 44 }}
            />
            {searchInput && (
              <button type="button" onClick={clearSearch}
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <X size={16} />
              </button>
            )}
          </form>
          <select value={sort} onChange={e => setSort(e.target.value)}
            style={{ width: 'auto', minWidth: 140, height: 44 }}>
            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 32 }}>
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => setCategory(cat)} style={{
              padding: '8px 18px', borderRadius: 10,
              border: `1px solid ${category === cat ? '#6366f1' : '#334155'}`,
              background: category === cat ? '#6366f122' : '#1e293b',
              color: category === cat ? '#818cf8' : '#64748b',
              cursor: 'pointer', fontSize: 13, fontWeight: 500, transition: 'all 0.2s',
            }}>
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
            {[...Array(8)].map((_, i) => <div key={i} style={{ background: '#1e293b', borderRadius: 16, height: 280 }} />)}
          </div>
        ) : agents.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: '#475569' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
            <div style={{ fontSize: 18, fontWeight: 600, color: '#94a3b8', marginBottom: 8 }}>No agents found</div>
            <div>Try a different search or category</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
            {agents.map(agent => <AgentCard key={agent._id} agent={agent} />)}
          </div>
        )}
      </div>
    </div>
  );
}
