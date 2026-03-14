'use client';
import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { agentsAPI, chatAPI } from '@/lib/api';
import { useAuth } from '@/lib/AuthContext';
import { ArrowLeft, Send, Zap, Bot, User } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

export default function ChatPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [agent, setAgent] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [agentLoading, setAgentLoading] = useState(true);
  const bottomRef = useRef(null);
  const sessionId = useRef(typeof window !== 'undefined' ? (localStorage.getItem('sessionId') || uuidv4()) : uuidv4());

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('sessionId', sessionId.current);
    }
  }, []);

  useEffect(() => {
    agentsAPI.getOne(id)
      .then(res => {
        setAgent(res.data.agent);
        // Welcome message
        setMessages([{
          role: 'assistant',
          content: `Hi! I'm **${res.data.agent.name}**. ${res.data.agent.description} How can I help you today?`,
          timestamp: new Date()
        }]);
      }).finally(() => setAgentLoading(false));
  }, [id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = { role: 'user', content: input.trim(), timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const history = messages.map(m => ({ role: m.role, content: m.content }));
      const res = await chatAPI.send(id, { message: userMsg.content, sessionId: sessionId.current, history });
      setMessages(prev => [...prev, { role: 'assistant', content: res.data.reply, timestamp: new Date() }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: '❌ Connection error. Make sure the backend is running!', timestamp: new Date() }]);
    } finally {
      setLoading(false);
    }
  };

  if (agentLoading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
      <div className="spinner" style={{ width: 40, height: 40 }} />
    </div>
  );

  return (
    <div style={{ background: '#0f172a', height: 'calc(100vh - 64px)', display: 'flex', flexDirection: 'column' }}>

      {/* Chat Header */}
      <div style={{ background: '#1e293b', borderBottom: '1px solid #334155', padding: '14px 24px', display: 'flex', alignItems: 'center', gap: 14 }}>
        <button onClick={() => router.back()} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', display: 'flex' }}>
          <ArrowLeft size={20} />
        </button>
        <div style={{ width: 40, height: 40, borderRadius: 10, background: '#6366f122', border: '1px solid #6366f144', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>
          {agent?.icon || '🤖'}
        </div>
        <div>
          <div style={{ fontWeight: 700, color: '#f1f5f9', fontSize: 15 }}>{agent?.name}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#10b981' }} />
            <span style={{ color: '#10b981', fontSize: 12 }}>Online · Ready to chat</span>
          </div>
        </div>
        <button
          onClick={() => router.push(`/agent/${id}`)}
          className="btn-outline"
          style={{ marginLeft: 'auto', padding: '6px 14px', fontSize: 12 }}
        >
          View Details
        </button>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {messages.map((msg, i) => (
          <MessageBubble key={i} msg={msg} agent={agent} />
        ))}

        {/* Typing indicator */}
        {loading && (
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: '#6366f122', border: '1px solid #6366f144', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Bot size={16} color="#6366f1" />
            </div>
            <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '18px 18px 18px 4px', padding: '12px 16px', display: 'flex', gap: 4, alignItems: 'center' }}>
              <span className="typing-dot" />
              <span className="typing-dot" />
              <span className="typing-dot" />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ background: '#1e293b', borderTop: '1px solid #334155', padding: '16px 24px' }}>
        {!user && (
          <div style={{ textAlign: 'center', marginBottom: 10, fontSize: 12, color: '#64748b' }}>
            <a href="/login" style={{ color: '#6366f1' }}>Login</a> to save your chat history
          </div>
        )}
        <form onSubmit={sendMessage} style={{ display: 'flex', gap: 10 }}>
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder={`Message ${agent?.name}...`}
            style={{ flex: 1, height: 48, borderRadius: 12, paddingLeft: 16 }}
            disabled={loading}
            autoFocus
          />
          <button
            type="submit"
            className="btn-primary"
            disabled={loading || !input.trim()}
            style={{ padding: '0 20px', height: 48, borderRadius: 12, opacity: (loading || !input.trim()) ? 0.5 : 1 }}
          >
            <Send size={18} />
          </button>
        </form>
        <p style={{ color: '#334155', fontSize: 11, textAlign: 'center', marginTop: 8 }}>
          AI responses may not always be accurate. Use your judgment.
        </p>
      </div>
    </div>
  );
}

function MessageBubble({ msg, agent }) {
  const isUser = msg.role === 'user';

  // Parse basic markdown bold
  const formatContent = (text) => {
    return text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  };

  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexDirection: isUser ? 'row-reverse' : 'row' }}>
      {/* Avatar */}
      <div style={{
        width: 32, height: 32, borderRadius: 8, flexShrink: 0,
        background: isUser ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : '#6366f122',
        border: isUser ? 'none' : '1px solid #6366f144',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: isUser ? 14 : 16, fontWeight: 700, color: 'white',
      }}>
        {isUser ? <User size={16} /> : (agent?.icon || <Bot size={16} color="#6366f1" />)}
      </div>

      {/* Bubble */}
      <div style={{
        maxWidth: '70%',
        background: isUser ? 'linear-gradient(135deg, #6366f1, #4f46e5)' : '#1e293b',
        border: isUser ? 'none' : '1px solid #334155',
        borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
        padding: '12px 16px',
        color: '#f1f5f9',
        fontSize: 14,
        lineHeight: 1.7,
      }}
        dangerouslySetInnerHTML={{ __html: formatContent(msg.content) }}
      />
    </div>
  );
}
