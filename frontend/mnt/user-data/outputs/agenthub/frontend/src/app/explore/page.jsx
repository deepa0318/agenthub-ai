'use client';
import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { agentsAPI } from '@/lib/api';
import AgentCard from '@/components/agent/AgentCard';
import { Search, SlidersHorizontal, X } from 'lucide-react';

const CATEGORIES = ['All', 'Coding', 'Writing', 'Study', 'Marketing', 'Image', 'Productivity'];
const SORT_OPTIONS = [
  { value: 'createdAt', label: 'Newest' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'usage', label: 'Most Used' },
  { value: 'trending', label: 'Trending' },
];

export default function ExplorePage() {
  const searchParams = useSearchParams();
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [sort, setSort] = useState('createdAt');
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');

  const fetchAgents = useCallback(async () => {
    setLoading(true);
    try {
      const params = { sort, limit: 24 };
      if (category !== 'All') params.category = category;
      if (search) params.search = search;
      const res = await agentsAPI.getAll(params);
      setAgents(res.data.agents);
      setTotal(res.data.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [category, sort, search]);

  useEffect(() => { fetchAgents(); }, [fetchAgents]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput);
  };

  const clearSearch = () => {
    setSearch('');
    setSearchInput('');
  };

  return (
    <div style={{ background: '#0f172a', minHeight: '100vh', padding: '40px 24px' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto' }}>

        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 32, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>Explore AI Agents</h1>
          <p style={{ color: '#64748b', fontSize: 15 }}>
            {total > 0 ? `${total} agents available` : 'Discover AI agents for every task'}
          </p>
        </div>

        {/* Search + Filters */}
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 24 }}>
          <form onSubmit={handleSearch} style={{ flex: 1, minWidth: 240, position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#475569' }} />
            <input
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              placeholder="Search agents by name, category, or tag..."
              style={{ paddingLeft: 42, paddingRight: search ? 40 : 14, height: 44 }}
            />
            {search && (
              <button type="button" onClick={clearSearch} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <X size={16} />
              </button>
            )}
          </form>

          <select value={sort} onChange={e => setSort(e.target.value)} style={{ width: 'auto', minWidth: 140, height: 44 }}>
            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        {/* Category Tabs */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 32 }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              style={{
                padding: '8px 18px', borderRadius: 10, border: `1px solid ${category === cat ? '#6366f1' : '#334155'}`,
                background: category === cat ? '#6366f122' : '#1e293b',
                color: category === cat ? '#818cf8' : '#64748b',
                cursor: 'pointer', fontSize: 13, fontWeight: 500, transition: 'all 0.2s',
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Results */}
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
            {[...Array(8)].map((_, i) => (
              <div key={i} style={{ background: '#1e293b', borderRadius: 16, height: 280 }} />
            ))}
          </div>
        ) : agents.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: '#475569' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
            <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 8, color: '#94a3b8' }}>No agents found</div>
            <div>Try a different search term or category</div>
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
