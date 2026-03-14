'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { agentsAPI } from '@/lib/api';
import { Save, Plus, Trash2 } from 'lucide-react';

const CATEGORIES = ['Coding', 'Writing', 'Study', 'Marketing', 'Image', 'Productivity'];
const TOOL_TYPES = ['Chatbot', 'API Tool', 'Workflow Agent'];
const ICONS = ['🤖', '💻', '✍️', '📚', '📣', '🎨', '⚡', '🔍', '📧', '📊', '🗄️', '⚛️', '🧠', '🎯', '🚀'];

export default function BuilderPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({
    name: '', description: '', category: 'Coding',
    toolType: 'Chatbot', systemPrompt: '', icon: '🤖',
    tags: '', apiEndpoint: '', outputFormat: 'text'
  });
  const [inputFields, setInputFields] = useState([{ name: '', type: 'text', required: true }]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (!user) return (
    <div style={{ background: '#0f172a', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
      <div style={{ fontSize: 48 }}>🔒</div>
      <h2 style={{ color: '#f1f5f9', fontSize: 20, fontWeight: 700 }}>Login Required</h2>
      <button onClick={() => router.push('/devlogin')} className="btn-primary">Developer Login</button>
    </div>
  );

  if (user.role !== 'developer') return (
    <div style={{ background: '#0f172a', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16, padding: 24 }}>
      <div style={{ fontSize: 48 }}>👨‍💻</div>
      <h2 style={{ color: '#f1f5f9', fontSize: 20, fontWeight: 700, textAlign: 'center' }}>Developer Account Required</h2>
      <button onClick={() => router.push('/devlogin')} className="btn-primary">Go to Developer Login</button>
    </div>
  );

  const addInputField = () => setInputFields(prev => [...prev, { name: '', type: 'text', required: false }]);
  const removeInputField = (i) => setInputFields(prev => prev.filter((_, idx) => idx !== i));
  const updateInputField = (i, key, value) => setInputFields(prev => prev.map((f, idx) => idx === i ? { ...f, [key]: value } : f));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (!form.name || !form.description || !form.systemPrompt) {
      setError('Please fill all required fields'); return;
    }
    setLoading(true);
    try {
      const tags = form.tags.split(',').map(t => t.trim()).filter(Boolean);
      await agentsAPI.create({
        ...form, tags,
        inputFields: inputFields.filter(f => f.name),
      });
      setSuccess('✅ Agent published successfully!');
      setTimeout(() => router.push('/dashboard'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create agent');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: '#0f172a', minHeight: '100vh', padding: '40px 24px' }}>
      <div style={{ maxWidth: 750, margin: '0 auto' }}>

        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: '#f1f5f9', marginBottom: 6 }}>Publish AI Agent</h1>
          <p style={{ color: '#64748b', fontSize: 14 }}>Create and publish your custom AI agent to the marketplace</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* Basic Info */}
            <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 20, padding: 28 }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, color: '#f1f5f9', marginBottom: 20 }}>📋 Basic Info</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label style={lbl}>Agent Name *</label>
                    <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="e.g. CodeMaster Pro" required />
                  </div>
                  <div>
                    <label style={lbl}>Category *</label>
                    <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}>
                      {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label style={lbl}>Description *</label>
                  <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                    placeholder="What does your agent do?" rows={2} style={{ resize: 'vertical' }} required />
                </div>
                <div>
                  <label style={lbl}>Icon</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
                    {ICONS.map(icon => (
                      <button key={icon} type="button" onClick={() => setForm(p => ({ ...p, icon }))}
                        style={{ width: 40, height: 40, borderRadius: 8, border: `2px solid ${form.icon === icon ? '#6366f1' : '#334155'}`, background: form.icon === icon ? '#6366f122' : '#0f172a', cursor: 'pointer', fontSize: 20 }}>
                        {icon}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label style={lbl}>Tags <span style={{ color: '#475569', fontWeight: 400 }}>(comma separated)</span></label>
                  <input value={form.tags} onChange={e => setForm(p => ({ ...p, tags: e.target.value }))} placeholder="coding, python, debug" />
                </div>
              </div>
            </div>

            {/* Tool Type */}
            <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 20, padding: 28 }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, color: '#f1f5f9', marginBottom: 20 }}>🔧 Tool Configuration</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label style={lbl}>Tool Type *</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginTop: 6 }}>
                    {TOOL_TYPES.map(type => (
                      <div key={type} onClick={() => setForm(p => ({ ...p, toolType: type }))}
                        style={{
                          background: form.toolType === type ? '#6366f122' : '#0f172a',
                          border: `1px solid ${form.toolType === type ? '#6366f1' : '#334155'}`,
                          borderRadius: 10, padding: '12px', cursor: 'pointer', textAlign: 'center'
                        }}>
                        <div style={{ fontSize: 20, marginBottom: 4 }}>
                          {type === 'Chatbot' ? '💬' : type === 'API Tool' ? '🔌' : '⚙️'}
                        </div>
                        <div style={{ fontSize: 12, fontWeight: 600, color: form.toolType === type ? '#818cf8' : '#94a3b8' }}>{type}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {form.toolType === 'API Tool' && (
                  <div>
                    <label style={lbl}>API Endpoint</label>
                    <input value={form.apiEndpoint} onChange={e => setForm(p => ({ ...p, apiEndpoint: e.target.value }))}
                      placeholder="https://api.example.com/endpoint" />
                  </div>
                )}

                <div>
                  <label style={lbl}>Output Format</label>
                  <select value={form.outputFormat} onChange={e => setForm(p => ({ ...p, outputFormat: e.target.value }))}>
                    {['text', 'json', 'markdown', 'code'].map(f => <option key={f}>{f}</option>)}
                  </select>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <label style={lbl}>Input Fields</label>
                    <button type="button" onClick={addInputField}
                      style={{ background: '#6366f122', border: '1px solid #6366f144', color: '#818cf8', padding: '4px 12px', borderRadius: 6, cursor: 'pointer', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Plus size={12} /> Add Field
                    </button>
                  </div>
                  {inputFields.map((field, i) => (
                    <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                      <input value={field.name} onChange={e => updateInputField(i, 'name', e.target.value)}
                        placeholder="Field name" style={{ flex: 2 }} />
                      <select value={field.type} onChange={e => updateInputField(i, 'type', e.target.value)} style={{ flex: 1 }}>
                        {['text', 'number', 'file', 'url'].map(t => <option key={t}>{t}</option>)}
                      </select>
                      {inputFields.length > 1 && (
                        <button type="button" onClick={() => removeInputField(i)}
                          style={{ background: '#ef444411', border: '1px solid #ef444444', color: '#f87171', padding: '0 10px', borderRadius: 8, cursor: 'pointer' }}>
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* System Prompt */}
            <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 20, padding: 28 }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, color: '#f1f5f9', marginBottom: 20 }}>🧠 AI Configuration</h2>
              <div>
                <label style={lbl}>System Prompt * <span style={{ color: '#475569', fontWeight: 400 }}>(Instructions for your AI)</span></label>
                <textarea value={form.systemPrompt} onChange={e => setForm(p => ({ ...p, systemPrompt: e.target.value }))}
                  placeholder="You are [Agent Name], an expert in... Help users by..."
                  rows={6} style={{ resize: 'vertical', fontFamily: 'monospace', fontSize: 13 }} required />
              </div>
            </div>

            {error && <div style={{ background: '#ef444422', border: '1px solid #ef444444', borderRadius: 8, padding: '10px 14px', color: '#f87171', fontSize: 13 }}>{error}</div>}
            {success && <div style={{ background: '#10b98122', border: '1px solid #10b98144', borderRadius: 8, padding: '10px 14px', color: '#10b981', fontSize: 13 }}>{success}</div>}

            <button type="submit" className="btn-primary" disabled={loading} style={{ justifyContent: 'center', padding: '14px', fontSize: 15 }}>
              {loading ? 'Publishing...' : <><Save size={16} /> Publish Agent to Marketplace</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const lbl = { color: '#94a3b8', fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 };