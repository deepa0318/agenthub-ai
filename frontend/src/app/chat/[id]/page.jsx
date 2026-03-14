'use client';
import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { agentsAPI, chatAPI } from '@/lib/api';
import { ArrowLeft, Send, User } from 'lucide-react';

export default function ChatPage() {
  const { id } = useParams();
  const router = useRouter();
  const [agent, setAgent] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [agentLoading, setAgentLoading] = useState(true);
  const bottomRef = useRef(null);
  const sessionId = useRef(`session_${Date.now()}`);

  useEffect(() => {
    agentsAPI.getOne(id)
      .then(res => setAgent(res.data.agent))
      .catch(console.error)
      .finally(() => setAgentLoading(false));
  }, [id]);

  useEffect(() => {
    if (agent) {
      setMessages([{
        role: 'assistant',
        content: `Hi! I'm ${agent.name}. ${agent.description} How can I help you today?`
      }]);
    }
  }, [agent]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    try {
      const history = messages.slice(-10).map(m => ({ role: m.role, content: m.content }));
      const res = await chatAPI.send(id, { message: input, sessionId: sessionId.current, history });
      setMessages(prev => [...prev, { role: 'assistant', content: res.data.reply }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: '❌ Error. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  if (agentLoading) return (
    <div style={{ background: '#0f172a', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="spinner" />
    </div>
  );

  return (
    <div style={{ background: '#0f172a', height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ background: '#1e293b', borderBottom: '1px solid #334155', padding: '12px 20px', display: 'flex', alignItems: 'center', gap: 14, flexShrink: 0 }}>
        <button onClick={() => router.back()} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', padding: 6, borderRadius: 8, display: 'flex' }}>
          <ArrowLeft size={18} />
        </button>
        <div style={{ width: 40, height: 40, borderRadius: 10, background: '#6366f122', border: '1px solid #6366f144', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>
          {agent?.icon || '🤖'}
        </div>
        <div>
          <div style={{ fontWeight: 700, color: '#f1f5f9', fontSize: 15 }}>{agent?.name}</div>
          <div style={{ color: '#10b981', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981' }} /> Online
          </div>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {messages.map((msg, i) => (
          <div key={i} style={{ display: 'flex', gap: 10, justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start', alignItems: 'flex-end' }}>
            {msg.role === 'assistant' && (
              <div style={{ width: 32, height: 32, borderRadius: 8, background: '#6366f122', border: '1px solid #6366f144', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 16 }}>
                {agent?.icon || '🤖'}
              </div>
            )}
            <div style={{
              maxWidth: '75%', padding: '12px 16px',
              borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
              background: msg.role === 'user' ? 'linear-gradient(135deg, #6366f1, #4f46e5)' : '#1e293b',
              border: msg.role === 'user' ? 'none' : '1px solid #334155',
              color: '#f1f5f9', fontSize: 14, lineHeight: 1.7,
              whiteSpace: 'pre-wrap', wordBreak: 'break-word',
            }}>
              {msg.content}
            </div>
            {msg.role === 'user' && (
              <div style={{ width: 32, height: 32, borderRadius: 8, background: '#334155', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <User size={16} color="#94a3b8" />
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: '#6366f122', border: '1px solid #6366f144', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>
              {agent?.icon || '🤖'}
            </div>
            <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '18px 18px 18px 4px', padding: '14px 18px', display: 'flex', gap: 4, alignItems: 'center' }}>
              <span className="typing-dot" />
              <span className="typing-dot" />
              <span className="typing-dot" />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div style={{ background: '#1e293b', borderTop: '1px solid #334155', padding: '16px 20px', flexShrink: 0 }}>
        <form onSubmit={sendMessage} style={{ display: 'flex', gap: 10, maxWidth: 900, margin: '0 auto' }}>
          <input value={input} onChange={e => setInput(e.target.value)}
            placeholder={`Message ${agent?.name || 'AI'}...`}
            disabled={loading}
            style={{ flex: 1, height: 48, borderRadius: 12, fontSize: 14 }}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage(e)} />
          <button type="submit" disabled={loading || !input.trim()} className="btn-primary"
            style={{ padding: '0 20px', height: 48, borderRadius: 12, flexShrink: 0 }}>
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}