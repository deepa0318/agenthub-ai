'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { agentsAPI } from '@/lib/api';
import { Plus, Edit, Trash2, Users, Star, Eye, BarChart3, Zap } from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    if (!user) return;
    if (user.role !== 'developer') { router.push('/builder'); return; }
    fetchAgents();
  }, [user]);

  const fetchAgents = async () => {
    try {
      const res = await agentsAPI.myAgents();
      setAgents(res.data.agents);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const deleteAgent = async (id) => {
    if (!confirm('Delete this agent? This cannot be undone.')) return;
    setDeleting(id);
    try {
      await agentsAPI.delete(id);
      setAgents(prev => prev.filter(a => a._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed');
    } finally {
      setDeleting(null);
    }
  };

  if (!user) return (
    <div style={{ textAlign: 'center', padding: 80, color: '#64748b' }}>
      <p style={{ marginBottom: 16 }}>Please login to view your dashboard</p>
      <button onClick={() => router.push('/login')} className="btn-primary">Login</button>
    </div>
  );

  const totalUsage = agents.reduce((s, a) => s + (a.usageCount || 0), 0);
  const avgRating = agents.length ? (agents.reduce((s, a) => s + (a.rating || 0), 0) / agents.length).toFixed(1) : '0.0';
  const totalReviews = agents.reduce((s, a) => s + (a.ratingCount || 0), 0);

  return (
    <div style={{ background: '#0f172a', minHeight: '100vh', padding: '40px 24px' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto' }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16, marginBottom: 32 }}>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 800, color: '#f1f5f9', marginBottom: 4 }}>Developer Dashboard</h1>
            <p style={{ color: '#64748b' }}>Welcome back, {user.name} 👋</p>
          </div>
          <button onClick={() => router.push('/builder')} className="btn-primary">
            <Plus size={16} /> Create New Agent
          </button>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 32 }}>
          {[
            { label: 'Total Agents', value: agents.length, icon: <Zap size={20} />, color: '#6366f1' },
            { label: 'Total Usage', value: totalUsage.toLocaleString(), icon: <Users size={20} />, color: '#10b981' },
            { label: 'Avg Rating', value: `${avgRating}★`, icon: <Star size={20} />, color: '#f59e0b' },
            { label: 'Total Reviews', value: totalReviews, icon: <BarChart3 size={20} />, color: '#a78bfa' },
          ].map(s => (
            <div key={s.label} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 14, padding: '20px' }}>
              <div style={{ color: s.color, marginBottom: 8 }}>{s.icon}</div>
              <div style={{ fontSize: 26, fontWeight: 800, color: '#f1f5f9' }}>{s.value}</div>
              <div style={{ fontSize: 13, color: '#64748b' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Agent list */}
        <h2 style={{ fontSize: 18, fontWeight: 700, color: '#f1f5f9', marginBottom: 16 }}>Your Agents</h2>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}>
            <div className="spinner" style={{ width: 36, height: 36 }} />
          </div>
        ) : agents.length === 0 ? (
          <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 16, padding: '60px', textAlign: 'center' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🤖</div>
            <p style={{ color: '#94a3b8', marginBottom: 20, fontSize: 16 }}>No agents yet. Create your first one!</p>
            <button onClick={() => router.push('/builder')} className="btn-primary">
              <Plus size={16} /> Create Agent
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {agents.map(agent => (
              <div key={agent._id} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 14, padding: '20px', display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                <div style={{ fontSize: 32, width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f172a', borderRadius: 10, border: '1px solid #334155', flexShrink: 0 }}>
                  {agent.icon}
                </div>

                <div style={{ flex: 1, minWidth: 200 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <h3 style={{ fontWeight: 700, color: '#f1f5f9', fontSize: 15, margin: 0 }}>{agent.name}</h3>
                    <span style={{ background: '#6366f122', color: '#818cf8', fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 4, border: '1px solid #6366f144' }}>
                      {agent.category}
                    </span>
                    <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 4, background: agent.isPublished ? '#10b98122' : '#ef444422', color: agent.isPublished ? '#10b981' : '#f87171', border: `1px solid ${agent.isPublished ? '#10b98144' : '#ef444444'}` }}>
                      {agent.isPublished ? '● LIVE' : '○ DRAFT'}
                    </span>
                  </div>
                  <p style={{ color: '#64748b', fontSize: 13, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 400 }}>
                    {agent.description}
                  </p>
                </div>

                {/* Metrics */}
                <div style={{ display: 'flex', gap: 20, flexShrink: 0 }}>
                  <Metric icon={<Users size={14} />} value={agent.usageCount?.toLocaleString() || '0'} label="Uses" />
                  <Metric icon={<Star size={14} color="#f59e0b" />} value={agent.rating?.toFixed(1) || '0.0'} label="Rating" />
                  <Metric icon={<Eye size={14} />} value={agent.ratingCount || '0'} label="Reviews" />
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                  <button
                    onClick={() => router.push(`/chat/${agent._id}`)}
                    style={{ background: '#6366f122', border: '1px solid #6366f144', borderRadius: 8, padding: '8px 14px', color: '#818cf8', cursor: 'pointer', fontSize: 13, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 5 }}
                  >
                    <Zap size={13} /> Try
                  </button>
                  <button
                    onClick={() => deleteAgent(agent._id)}
                    disabled={deleting === agent._id}
                    style={{ background: '#ef444422', border: '1px solid #ef444444', borderRadius: 8, padding: '8px 12px', color: '#f87171', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                  >
                    {deleting === agent._id ? '...' : <Trash2 size={14} />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Metric({ icon, value, label }) {
  return (
    <div style={{ textAlign: 'center', minWidth: 50 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, justifyContent: 'center', color: '#94a3b8', marginBottom: 2 }}>{icon}</div>
      <div style={{ fontWeight: 700, color: '#f1f5f9', fontSize: 15 }}>{value}</div>
      <div style={{ color: '#475569', fontSize: 11 }}>{label}</div>
    </div>
  );
}
