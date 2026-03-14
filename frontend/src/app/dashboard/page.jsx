'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { agentsAPI } from '@/lib/api';
import axios from 'axios';
import { Plus, Star, Users, Trash2, Zap, TrendingUp, BarChart2, Eye } from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (!user) { router.push('/devlogin'); return; }
    if (user.role !== 'developer') { router.push('/'); return; }
    fetchAnalytics();
  }, [user]);

  const fetchAnalytics = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://127.0.0.1:5000/api/analytics/developer', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAnalytics(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this agent?')) return;
    setDeleting(id);
    try {
      await agentsAPI.delete(id);
      fetchAnalytics();
    } catch (err) {
      console.error(err);
    } finally {
      setDeleting(null);
    }
  };

  if (loading) return (
    <div style={{ background: '#0f172a', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="spinner" />
    </div>
  );

  const maxCount = Math.max(...(analytics?.last7Days?.map(d => d.count) || [1]), 1);

  return (
    <div style={{ background: '#0f172a', minHeight: '100vh', padding: '40px 24px' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
              <h1 style={{ fontSize: 28, fontWeight: 800, color: '#f1f5f9', margin: 0 }}>Developer Dashboard</h1>
              {user?.isVerified && (
                <span style={{ background: '#06b6d422', color: '#06b6d4', border: '1px solid #06b6d444', borderRadius: 20, padding: '3px 10px', fontSize: 12, fontWeight: 700 }}>
                  ✓ Verified
                </span>
              )}
            </div>
            <p style={{ color: '#64748b', fontSize: 14 }}>Welcome back, {user?.name} 👋</p>
          </div>
          <button onClick={() => router.push('/builder')} className="btn-primary" style={{ padding: '10px 24px' }}>
            <Plus size={16} /> New Agent
          </button>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 32 }}>
          {[
            { label: 'Total Agents', value: analytics?.totalAgents || 0, icon: '🤖', color: '#6366f1' },
            { label: 'Total Users', value: analytics?.totalUsage || 0, icon: '👥', color: '#06b6d4' },
            { label: 'Total Requests', value: analytics?.totalRequests || 0, icon: '⚡', color: '#f59e0b' },
            { label: 'Avg Rating', value: (analytics?.avgRating || 0) + '★', icon: '⭐', color: '#10b981' },
          ].map(s => (
            <div key={s.label} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 14, padding: 20, textAlign: 'center' }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>{s.icon}</div>
              <div style={{ fontSize: 26, fontWeight: 800, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 12, color: '#64748b' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
          {['overview', 'my-tools', 'analytics'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{
              padding: '8px 20px', borderRadius: 10, border: `1px solid ${activeTab === tab ? '#6366f1' : '#334155'}`,
              background: activeTab === tab ? '#6366f122' : '#1e293b',
              color: activeTab === tab ? '#818cf8' : '#64748b',
              cursor: 'pointer', fontSize: 13, fontWeight: 600, textTransform: 'capitalize'
            }}>
              {tab === 'my-tools' ? 'My Tools' : tab === 'analytics' ? 'Analytics' : 'Overview'}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 20, padding: 28 }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: '#f1f5f9', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
              <TrendingUp size={18} color="#6366f1" /> Last 7 Days Usage
            </h2>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 120 }}>
              {analytics?.last7Days?.map((d, i) => (
                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                  <div style={{ fontSize: 11, color: '#64748b' }}>{d.count}</div>
                  <div style={{
                    width: '100%', borderRadius: 6,
                    height: `${Math.max((d.count / maxCount) * 80, 4)}px`,
                    background: d.count > 0 ? 'linear-gradient(135deg, #6366f1, #4f46e5)' : '#334155',
                    transition: 'height 0.3s ease'
                  }} />
                  <div style={{ fontSize: 11, color: '#475569' }}>{d.date}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* My Tools Tab */}
        {activeTab === 'my-tools' && (
          <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 20, overflow: 'hidden' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #334155' }}>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: '#f1f5f9', margin: 0 }}>
                My Agents ({analytics?.agents?.length || 0})
              </h2>
            </div>
            {!analytics?.agents?.length ? (
              <div style={{ padding: '60px 24px', textAlign: 'center' }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>🤖</div>
                <h3 style={{ color: '#94a3b8', fontWeight: 600, marginBottom: 8 }}>No agents yet</h3>
                <button onClick={() => router.push('/builder')} className="btn-primary">
                  <Plus size={16} /> Create Agent
                </button>
              </div>
            ) : (
              analytics.agents.map((agent, i) => (
                <div key={agent._id} style={{
                  padding: '18px 24px', display: 'flex', alignItems: 'center', gap: 16,
                  borderBottom: i < analytics.agents.length - 1 ? '1px solid #1e293b' : 'none',
                  flexWrap: 'wrap'
                }}>
                  <div style={{ width: 44, height: 44, borderRadius: 10, background: '#6366f122', border: '1px solid #6366f144', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>
                    {agent.icon}
                  </div>
                  <div style={{ flex: 1, minWidth: 140 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontWeight: 700, color: '#f1f5f9', fontSize: 15 }}>{agent.name}</span>
                      <span style={{ background: '#334155', color: '#94a3b8', fontSize: 10, padding: '2px 6px', borderRadius: 4, fontWeight: 600 }}>
                        {agent.toolType || 'Chatbot'}
                      </span>
                    </div>
                    <div style={{ color: '#64748b', fontSize: 12 }}>{agent.category}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 20 }}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ color: '#f59e0b', fontSize: 13, fontWeight: 600 }}>⭐ {agent.rating?.toFixed(1)}</div>
                      <div style={{ color: '#475569', fontSize: 11 }}>rating</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ color: '#06b6d4', fontSize: 13, fontWeight: 600 }}>{agent.usageCount || 0}</div>
                      <div style={{ color: '#475569', fontSize: 11 }}>users</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ color: '#a78bfa', fontSize: 13, fontWeight: 600 }}>{agent.totalRequests || 0}</div>
                      <div style={{ color: '#475569', fontSize: 11 }}>requests</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => router.push(`/chat/${agent._id}`)} className="btn-primary" style={{ padding: '7px 14px', fontSize: 12 }}>
                      <Zap size={13} /> Test
                    </button>
                    <button onClick={() => setActiveTab('analytics')} style={{ padding: '7px 12px', borderRadius: 8, border: '1px solid #6366f144', background: '#6366f111', color: '#818cf8', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontSize: 12 }}>
                      <BarChart2 size={13} /> Stats
                    </button>
                    <button onClick={() => handleDelete(agent._id)} disabled={deleting