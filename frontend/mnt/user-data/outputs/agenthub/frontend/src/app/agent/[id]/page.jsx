'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { agentsAPI, reviewsAPI } from '@/lib/api';
import { useAuth } from '@/lib/AuthContext';
import { Star, Zap, Users, Tag, ArrowLeft, MessageCircle, Send } from 'lucide-react';

const CAT_COLORS = {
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
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([agentsAPI.getOne(id), reviewsAPI.get(id)])
      .then(([aRes, rRes]) => {
        setAgent(aRes.data.agent);
        setReviews(rRes.data.reviews);
      }).finally(() => setLoading(false));
  }, [id]);

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) return router.push('/login');
    setSubmitting(true);
    try {
      await reviewsAPI.post(id, { rating: newRating, comment: newComment });
      const rRes = await reviewsAPI.get(id);
      setReviews(rRes.data.reviews);
      setNewComment('');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
      <div className="spinner" style={{ width: 40, height: 40 }} />
    </div>
  );

  if (!agent) return (
    <div style={{ textAlign: 'center', padding: 80, color: '#64748b' }}>Agent not found</div>
  );

  const color = CAT_COLORS[agent.category] || '#6366f1';

  return (
    <div style={{ background: '#0f172a', minHeight: '100vh', padding: '40px 24px' }}>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>

        {/* Back */}
        <button onClick={() => router.back()} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', marginBottom: 28, fontSize: 14 }}>
          <ArrowLeft size={16} /> Back
        </button>

        {/* Agent Header Card */}
        <div style={{ background: '#1e293b', border: `1px solid ${color}33`, borderRadius: 20, padding: 32, marginBottom: 24 }}>
          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'flex-start', marginBottom: 20 }}>
            <div style={{ width: 72, height: 72, borderRadius: 18, background: color + '22', border: `1px solid ${color}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, flexShrink: 0 }}>
              {agent.icon}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 6 }}>
                <h1 style={{ fontSize: 28, fontWeight: 800, color: '#f1f5f9', margin: 0 }}>{agent.name}</h1>
                {agent.isFeatured && <span style={{ background: '#6366f122', color: '#818cf8', fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, border: '1px solid #6366f144' }}>⭐ FEATURED</span>}
                {agent.isTrending && <span style={{ background: '#f59e0b22', color: '#fbbf24', fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, border: '1px solid #f59e0b44' }}>🔥 TRENDING</span>}
              </div>
              <p style={{ color: '#64748b', fontSize: 14, margin: '0 0 12px' }}>Created by <span style={{ color: '#94a3b8' }}>{agent.creatorName}</span></p>
              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                <span style={{ background: color + '22', color, border: `1px solid ${color}44`, borderRadius: 6, padding: '4px 12px', fontSize: 12, fontWeight: 600 }}>{agent.category}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#f1f5f9', fontSize: 14 }}>
                  <Star size={14} color="#f59e0b" fill="#f59e0b" />
                  <strong>{agent.rating?.toFixed(1)}</strong>
                  <span style={{ color: '#64748b' }}>({agent.ratingCount} reviews)</span>
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#64748b', fontSize: 14 }}>
                  <Users size={14} /> {agent.usageCount?.toLocaleString()} uses
                </span>
              </div>
            </div>
          </div>

          <p style={{ color: '#cbd5e1', lineHeight: 1.8, fontSize: 15, marginBottom: 20 }}>{agent.description}</p>

          {agent.tags?.length > 0 && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
              {agent.tags.map(tag => (
                <span key={tag} style={{ background: '#0f172a', color: '#64748b', padding: '4px 12px', borderRadius: 6, fontSize: 12, border: '1px solid #334155' }}>#{tag}</span>
              ))}
            </div>
          )}

          <button
            onClick={() => router.push(`/chat/${agent._id}`)}
            className="btn-primary"
            style={{ padding: '13px 32px', fontSize: 15 }}
          >
            <Zap size={16} /> Try Now — Start Chatting
          </button>
        </div>

        {/* Reviews */}
        <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 20, padding: 28 }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: '#f1f5f9', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
            <MessageCircle size={20} color="#6366f1" /> Reviews ({reviews.length})
          </h2>

          {/* Write review */}
          {user ? (
            <form onSubmit={submitReview} style={{ background: '#0f172a', borderRadius: 14, padding: 20, marginBottom: 24, border: '1px solid #334155' }}>
              <p style={{ color: '#94a3b8', fontSize: 14, marginBottom: 12, fontWeight: 500 }}>Write a Review</p>
              <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
                {[1, 2, 3, 4, 5].map(s => (
                  <button key={s} type="button" onClick={() => setNewRating(s)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 24, transition: 'transform 0.1s' }}>
                    <Star size={24} color={s <= newRating ? '#f59e0b' : '#334155'} fill={s <= newRating ? '#f59e0b' : 'none'} />
                  </button>
                ))}
              </div>
              <textarea value={newComment} onChange={e => setNewComment(e.target.value)} placeholder="Share your experience..." rows={3} style={{ marginBottom: 12, resize: 'vertical' }} />
              <button type="submit" className="btn-primary" disabled={submitting} style={{ padding: '9px 20px' }}>
                {submitting ? 'Submitting...' : <><Send size={14} /> Submit Review</>}
              </button>
            </form>
          ) : (
            <div style={{ background: '#0f172a', borderRadius: 12, padding: 16, marginBottom: 20, textAlign: 'center', color: '#64748b', fontSize: 14 }}>
              <a href="/login" style={{ color: '#6366f1' }}>Login</a> to write a review
            </div>
          )}

          {/* Review list */}
          {reviews.length === 0 ? (
            <p style={{ color: '#475569', textAlign: 'center', padding: 32 }}>No reviews yet. Be the first!</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {reviews.map(review => (
                <div key={review._id} style={{ background: '#0f172a', borderRadius: 12, padding: 16, border: '1px solid #1e293b' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: 'white' }}>
                        {review.userName?.[0]?.toUpperCase()}
                      </div>
                      <span style={{ fontWeight: 600, color: '#f1f5f9', fontSize: 14 }}>{review.userName}</span>
                    </div>
                    <div style={{ display: 'flex', gap: 2 }}>
                      {[1,2,3,4,5].map(s => <Star key={s} size={13} color={s <= review.rating ? '#f59e0b' : '#334155'} fill={s <= review.rating ? '#f59e0b' : 'none'} />)}
                    </div>
                  </div>
                  {review.comment && <p style={{ color: '#94a3b8', fontSize: 14, lineHeight: 1.6, margin: 0 }}>{review.comment}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
