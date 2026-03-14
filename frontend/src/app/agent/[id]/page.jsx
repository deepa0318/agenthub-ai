'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { agentsAPI, reviewsAPI } from '@/lib/api';
import { useAuth } from '@/lib/AuthContext';
import { Star, Zap, Users, ArrowLeft, Tag } from 'lucide-react';

const CATEGORY_COLORS = {
  Coding: '#06b6d4', Writing: '#a78bfa', Study: '#10b981',
  Marketing: '#f87171', Image: '#fbbf24', Productivity: '#818cf8',
};

export default function AgentDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [agent, setAgent] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([agentsAPI.getOne(id), reviewsAPI.get(id)])
      .then(([aRes, rRes]) => {
        setAgent(aRes.data.agent);
        setReviews(rRes.data.reviews);
      }).catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) { router.push('/login'); return; }
    setSubmitting(true);
    try {
      await reviewsAPI.post(id, { rating, comment });
      const res = await reviewsAPI.get(id);
      setReviews(res.data.reviews);
      setComment('');
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div style={{ background: '#0f172a', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="spinner" />
    </div>
  );

  if (!agent) return (
    <div style={{ background: '#0f172a', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8' }}>
      Agent not found
    </div>
  );

  const color = CATEGORY_COLORS[agent.category] || '#818cf8';

  return (
    <div style={{ background: '#0f172a', minHeight: '100vh', padding: '40px 24px' }}>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        <button onClick={() => router.back()} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, marginBottom: 28, padding: 0 }}>
          <ArrowLeft size={16} /> Back
        </button>

        <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 20, padding: 32, marginBottom: 24 }}>
          <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <div style={{ width: 72, height: 72, borderRadius: 18, background: color + '22', border: `2px solid ${color}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, flexShrink: 0 }}>
              {agent.icon}
            </div>
            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 6 }}>
                <h1 style={{ fontSize: 26, fontWeight: 800, color: '#f1f5f9', margin: 0 }}>{agent.name}</h1>
                <span style={{ background: color + '22', color, border: `1px solid ${color}44`, borderRadius: 6, padding: '3px 10px', fontSize: 12, fontWeight: 600 }}>
                  {agent.category}
                </span>
              </div>
              <p style={{ color: '#64748b', fontSize: 13, marginBottom: 12 }}>by {agent.creatorName}</p>
              <p style={{ color: '#94a3b8', fontSize: 15, lineHeight: 1.7, marginBottom: 16 }}>{agent.description}</p>
              <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Star size={16} color="#f59e0b" fill="#f59e0b" />
                  <span style={{ color: '#f1f5f9', fontWeight: 700 }}>{agent.rating?.toFixed(1)}</span>
                  <span style={{ color: '#475569', fontSize: 13 }}>({agent.ratingCount} reviews)</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#64748b', fontSize: 13 }}>
                  <Users size={14} />
                  <span>{agent.usageCount?.toLocaleString()} uses</span>
                </div>
              </div>
              {agent.tags?.length > 0 && (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {agent.tags.map(tag => (
                    <span key={tag} style={{ background: '#0f172a', color: '#64748b', padding: '3px 10px', borderRadius: 5, fontSize: 12, border: '1px solid #334155', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Tag size={10} />#{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
          <button onClick={() => router.push(`/chat/${agent._id}`)} className="btn-primary"
            style={{ marginTop: 24, padding: '13px 32px', fontSize: 15 }}>
            <Zap size={16} /> Start Chatting
          </button>
        </div>

        <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 20, padding: 28 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#f1f5f9', marginBottom: 20 }}>Reviews ({reviews.length})</h2>
          {user && (
            <form onSubmit={submitReview} style={{ marginBottom: 28, padding: 20, background: '#0f172a', borderRadius: 14, border: '1px solid #334155' }}>
              <div style={{ marginBottom: 12 }}>
                <label style={{ color: '#94a3b8', fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 8 }}>Rating</label>
                <div style={{ display: 'flex', gap: 6 }}>
                  {[1,2,3,4,5].map(n => (
                    <button key={n} type="button" onClick={() => setRating(n)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 24, opacity: n <= rating ? 1 : 0.3 }}>⭐</button>
                  ))}
                </div>
              </div>
              <textarea value={comment} onChange={e => setComment(e.target.value)}
                placeholder="Share your experience..." rows={3} style={{ marginBottom: 12, resize: 'vertical' }} />
              <button type="submit" className="btn-primary" disabled={submitting} style={{ padding: '9px 24px' }}>
                {submitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          )}
          {reviews.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: '#475569' }}>No reviews yet. Be the first!</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {reviews.map(r => (
                <div key={r._id} style={{ padding: 16, background: '#0f172a', borderRadius: 12, border: '1px solid #334155' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ color: '#f1f5f9', fontWeight: 600, fontSize: 14 }}>{r.userName}</span>
                    <div style={{ display: 'flex', gap: 2 }}>
                      {[1,2,3,4,5].map(n => <span key={n} style={{ fontSize: 12, opacity: n <= r.rating ? 1 : 0.3 }}>⭐</span>)}
                    </div>
                  </div>
                  {r.comment && <p style={{ color: '#94a3b8', fontSize: 13, lineHeight: 1.6 }}>{r.comment}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}