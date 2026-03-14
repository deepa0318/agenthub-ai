'use client';
import { useRouter } from 'next/navigation';
import { Star, Zap, Users } from 'lucide-react';

const CATEGORY_COLORS = {
  Coding: { bg: '#06b6d422', color: '#06b6d4', border: '#06b6d444' },
  Writing: { bg: '#8b5cf622', color: '#a78bfa', border: '#8b5cf644' },
  Study: { bg: '#10b98122', color: '#10b981', border: '#10b98144' },
  Marketing: { bg: '#ef444422', color: '#f87171', border: '#ef444444' },
  Image: { bg: '#f59e0b22', color: '#fbbf24', border: '#f59e0b44' },
  Productivity: { bg: '#6366f122', color: '#818cf8', border: '#6366f144' },
};

const TOOL_TYPE_COLORS = {
  'Chatbot': { bg: '#6366f122', color: '#818cf8' },
  'API Tool': { bg: '#06b6d422', color: '#06b6d4' },
  'Workflow Agent': { bg: '#10b98122', color: '#10b981' },
};

export default function AgentCard({ agent }) {
  const router = useRouter();
  const cat = CATEGORY_COLORS[agent.category] || CATEGORY_COLORS.Productivity;
  const toolType = TOOL_TYPE_COLORS[agent.toolType] || TOOL_TYPE_COLORS['Chatbot'];

  return (
    <div onClick={() => router.push(`/agent/${agent._id}`)} className="card-hover"
      style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 16, padding: 20, cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 12 }}>

      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 48, height: 48, borderRadius: 12, background: cat.bg, border: `1px solid ${cat.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>
            {agent.icon || '🤖'}
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <h3 style={{ fontWeight: 700, fontSize: 15, color: '#f1f5f9', margin: 0 }}>{agent.name}</h3>
              {agent.isVerifiedDeveloper && (
                <span style={{ background: '#06b6d422', color: '#06b6d4', fontSize: 10, fontWeight: 700, padding: '1px 6px', borderRadius: 10, border: '1px solid #06b6d444' }}>
                  ✓ Verified
                </span>
              )}
            </div>
            <p style={{ color: '#64748b', fontSize: 12, margin: 0 }}>by {agent.creatorName}</p>
          </div>
        </div>
        {agent.isTrending && (
          <span style={{ background: '#f59e0b22', color: '#fbbf24', fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 20, border: '1px solid #f59e0b44' }}>🔥 HOT</span>
        )}
        {agent.isFeatured && !agent.isTrending && (
          <span style={{ background: '#6366f122', color: '#818cf8', fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 20, border: '1px solid #6366f144' }}>⭐ FEATURED</span>
        )}
      </div>

      <div style={{ display: 'flex', gap: 6 }}>
        <span style={{ background: cat.bg, color: cat.color, border: `1px solid ${cat.border}`, borderRadius: 6, padding: '3px 10px', fontSize: 11, fontWeight: 600 }}>
          {agent.category}
        </span>
        <span style={{ background: toolType.bg, color: toolType.color, borderRadius: 6, padding: '3px 10px', fontSize: 11, fontWeight: 600 }}>
          {agent.toolType || 'Chatbot'}
        </span>
      </div>

      <p style={{ color: '#94a3b8', fontSize: 13, lineHeight: 1.6, margin: 0, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
        {agent.description}
      </p>

      {agent.tags?.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
          {agent.tags.slice(0, 3).map(tag => (
            <span key={tag} style={{ background: '#0f172a', color: '#64748b', padding: '2px 8px', borderRadius: 4, fontSize: 11, border: '1px solid #1e293b' }}>#{tag}</span>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, borderTop: '1px solid #334155' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <Star size={13} color="#f59e0b" fill="#f59e0b" />
          <span style={{ color: '#f1f5f9', fontSize: 13, fontWeight: 600 }}>{agent.rating?.toFixed(1) || '0.0'}</span>
          <span style={{ color: '#475569', fontSize: 12 }}>({agent.ratingCount || 0})</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#475569', fontSize: 12 }}>
          <Users size={12} /><span>{(agent.usageCount || 0).toLocaleString()} uses</span>
        </div>
      </div>

      <button onClick={e => { e.stopPropagation(); router.push(`/chat/${agent._id}`); }} className="btn-primary"
        style={{ width: '100%', justifyContent: 'center', padding: '9px', fontSize: 13 }}>
        <Zap size={14} /> Try Now
      </button>
    </div>
  );
}