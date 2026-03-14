'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { agentsAPI, authAPI } from '@/lib/api';
import { Zap, Bot, Wand2, CheckCircle } from 'lucide-react';

const CATEGORIES = ['Coding', 'Writing', 'Study', 'Marketing', 'Image', 'Productivity'];
const ICONS = ['🤖', '💻', '✍️', '📚', '📣', '🎨', '⚡', '🧠', '🔍', '📊', '🚀', '🎯', '💡', '🔧', '🌟'];

export default function BuilderPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({
    name: '', description: '', category: 'Coding',
    systemPrompt: '', icon: '🤖', tags: '',
  });
  const [loading, setLoading] = useState(false);
  const [upgrading, setUpgrading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const upgradeToDeveloper = async () => {
    if (!user) return router.push('/login');
    setUpgrading(true);
    try {
      await authAPI.upgrade();
      window.location.reload();
    } catch {
      setError('Failed to upgrade');
    } finally {
      setUpgrading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = { ...form, tags: form.tags.split(',').map(t => t.trim()).filter(Boolean) };
      await agentsAPI.create(data);
      setSuccess(true);
      setTimeout(() => router.push('/dashboard'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create agent');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return (
    <div style={{ textAlign: 'center', padding: '80px 24px', color: '#64748b' }}>
      <Bot size={48} color="#6366f1" style={{ margin: '0 auto 16px' }} />
      <h2 style={{ color: '#f1f5f9', marginBottom: 8 }}>Login to Build Agents</h2>
      <p style={{ marginBottom: 24 }}>Create an account to start building AI agents</p>
      <button onClick={() => router.push('/login')} className="btn-primary">Login / Sign Up</button>
    </div>
  );

  if (user.role !== 'developer') return (
    <div style={{ maxWidth: 560, margin: '80px auto', padding: '0 24px', textAlign: 'center' }}>
      <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 20, padding: 40 }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>🚀</div>
        <h2 style={{ color: '#f1f5f9', fontSize: 24, fontWeight: 700, marginBottom: 12 }}>Become a Developer</h2>
        <p style={{ color: '#94a3b8', marginBottom: 28, lineHeight: 1.6 }}>
          Upgrade your account to publish AI agents on the marketplace and reach thousands of users.
        </p>
        <button onClick={upgradeToDeveloper} className="btn-primary" disabled={upgrading} style={{ width: '100%', justifyContent: 'center', padding: 14 }}>
          {upgrading ? 'Upgrading...' : '⚡ Upgrade to Developer (Free)'}
        </button>
      </div>
    </div>
  );

  if (success) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '70vh' }}>
      <div style={{ textAlign: 'center' }}>
        <CheckCircle size={64} color="#10b981" style={{ margin: '0 auto 16px' }} />
        <h2 style={{ color: '#f1f5f9', fontSize: 24, fontWeight: 700, marginBottom: 8 }}>Agent Published!</h2>
        <p style={{ color: '#64748b' }}>Redirecting to dashboard...</p>
      </div>
    </div>
  );

  return (
    <div style={{ background: '#0f172a', minHeight: '100vh', padding: '40px 24px' }}>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 32, fontWeight: 800, color: '#f1f5f9', marginBottom: 8 }}>
            <Wand2 size={28} color="#6366f1" style={{ verticalAlign: 'middle', marginRight: 10 }} />
            Build an AI Agent
          </h1>
          <p style={{ color: '#64748b' }}>Create and publish your agent to the marketplace</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Icon picker */}
          <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 16, padding: 20 }}>
            <label style={labelStyle}>Choose Icon</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
              {ICONS.map(icon => (
                <button
                  key={icon} type="button"
                  onClick={() => setForm(p => ({ ...p, icon }))}
                  style={{
                    width: 44, height: 44, borderRadius: 10, fontSize: 22, cursor: 'pointer',
                    background: form.icon === icon ? '#6366f122' : '#0f172a',
                    border: `1px solid ${form.icon === icon ? '#6366f1' : '#334155'}`,
                    transition: 'all 0.15s',
                  }}
                >
                  {icon}
                </button>
              ))}
            </div>
          </div>

          <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 16, padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={labelStyle}>Agent Name *</label>
              <input name="name" value={form.name} onChange={handleChange} placeholder="e.g. CodeMaster Pro" required style={{ marginTop: 6 }} />
            </div>

            <div>
              <label style={labelStyle}>Category *</label>
              <select name="category" value={form.category} onChange={handleChange} style={{ marginTop: 6 }}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>

            <div>
              <label style={labelStyle}>Description *</label>
              <textarea name="description" value={form.description} onChange={handleChange}
                placeholder="Describe what your agent does and who it helps..." required rows={3} style={{ marginTop: 6, resize: 'vertical' }} />
            </div>

            <div>
              <label style={labelStyle}>System Prompt * <span style={{ color: '#475569', fontWeight: 400 }}>(Instructions for your AI)</span></label>
              <textarea name="systemPrompt" value={form.systemPrompt} onChange={handleChange}
                placeholder="You are a helpful AI assistant that specializes in... Be professional and thorough. Always provide examples." required rows={5}
                style={{ marginTop: 6, resize: 'vertical', fontFamily: 'monospace', fontSize: 13 }} />
              <p style={{ color: '#475569', fontSize: 12, marginTop: 6 }}>This defines your agent's personality, expertise, and behavior.</p>
            </div>

            <div>
              <label style={labelStyle}>Tags <span style={{ color: '#475569', fontWeight: 400 }}>(comma separated)</span></label>
              <input name="tags" value={form.tags} onChange={handleChange} placeholder="coding, python, debug, backend" style={{ marginTop: 6 }} />
            </div>
          </div>

          {error && (
            <div style={{ background: '#ef444422', border: '1px solid #ef444444', borderRadius: 10, padding: '12px 16px', color: '#f87171', fontSize: 14 }}>
              {error}
            </div>
          )}

          <button type="submit" className="btn-primary" disabled={loading} style={{ padding: '14px', justifyContent: 'center', fontSize: 15 }}>
            {loading ? 'Publishing...' : <><Zap size={16} /> Publish Agent to Marketplace</>}
          </button>
        </form>
      </div>
    </div>
  );
}

const labelStyle = { color: '#94a3b8', fontSize: 13, fontWeight: 600, display: 'block' };
