'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { authAPI } from '@/lib/api';
import { Code, Eye, EyeOff, Shield, Zap } from 'lucide-react';

export default function DeveloperLoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!isLogin && form.password !== form.confirmPassword) {
      setError('Passwords do not match!'); return;
    }
    if (!isLogin && form.password.length < 8) {
      setError('Password must be at least 8 characters!'); return;
    }
    setLoading(true);
    try {
      let res;
      if (isLogin) {
        res = await authAPI.login({ email: form.email, password: form.password });
        if (res.data.user.role !== 'developer') {
          setError('⚠️ This is not a developer account! Use User Login instead.');
          setLoading(false);
          return;
        }
      } else {
        res = await authAPI.signup({ ...form, role: 'developer' });
      }
      login(res.data.token, res.data.user);
      router.push('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: '#0f172a', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 440 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ background: 'linear-gradient(135deg, #06b6d4, #0891b2)', borderRadius: 16, padding: 12, display: 'inline-flex', marginBottom: 16 }}>
            <Code size={28} color="white" />
          </div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: '#f1f5f9', margin: '0 0 6px' }}>Developer Portal</h1>
          <p style={{ color: '#64748b', fontSize: 14 }}>Secure access for AI agent builders</p>
        </div>

        <div style={{ background: '#0f172a', border: '1px solid #06b6d444', borderRadius: 12, padding: '12px 16px', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10 }}>
          <Shield size={16} color="#06b6d4" />
          <div>
            <div style={{ color: '#06b6d4', fontSize: 12, fontWeight: 700 }}>SECURE DEVELOPER ACCESS</div>
            <div style={{ color: '#475569', fontSize: 11 }}>JWT encrypted • Role verified • Agent ownership protected</div>
          </div>
        </div>

        <div style={{ display: 'flex', background: '#1e293b', borderRadius: 12, padding: 4, marginBottom: 24, border: '1px solid #334155' }}>
          {['Login', 'Sign Up'].map((tab, i) => (
            <button key={tab} onClick={() => { setIsLogin(i === 0); setError(''); }}
              style={{
                flex: 1, padding: '10px', borderRadius: 9, border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 600, transition: 'all 0.2s',
                background: (isLogin ? i === 0 : i === 1) ? 'linear-gradient(135deg, #06b6d4, #0891b2)' : 'transparent',
                color: (isLogin ? i === 0 : i === 1) ? 'white' : '#64748b',
              }}>
              {tab}
            </button>
          ))}
        </div>

        <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 20, padding: 28 }}>
          <div style={{ background: '#06b6d411', border: '1px solid #06b6d433', borderRadius: 10, padding: '10px 14px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Zap size={14} color="#06b6d4" />
            <span style={{ color: '#06b6d4', fontSize: 13 }}>
              {isLogin ? 'Only developer accounts can access this portal' : 'Create a developer account to publish AI agents'}
            </span>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {!isLogin && (
              <div>
                <label style={lbl}>Full Name</label>
                <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="John Doe" required />
              </div>
            )}
            <div>
              <label style={lbl}>Developer Email</label>
              <input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} placeholder="developer@example.com" required />
            </div>
            <div>
              <label style={lbl}>Password {!isLogin && <span style={{ color: '#475569', fontWeight: 400 }}>(min 8 chars)</span>}</label>
              <div style={{ position: 'relative' }}>
                <input type={showPw ? 'text' : 'password'} value={form.password}
                  onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  placeholder="••••••••" required style={{ paddingRight: 44 }} />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#475569' }}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            {!isLogin && (
              <div>
                <label style={lbl}>Confirm Password</label>
                <input type="password" value={form.confirmPassword}
                  onChange={e => setForm(p => ({ ...p, confirmPassword: e.target.value }))}
                  placeholder="••••••••" required />
              </div>
            )}
            {error && (
              <div style={{ background: '#ef444422', border: '1px solid #ef444444', borderRadius: 8, padding: '10px 14px', color: '#f87171', fontSize: 13 }}>
                {error}
              </div>
            )}
            <button type="submit" disabled={loading}
              style={{ background: 'linear-gradient(135deg, #06b6d4, #0891b2)', color: 'white', padding: '12px', borderRadius: 10, border: 'none', cursor: loading ? 'not-allowed' : 'pointer', fontWeight: 700, fontSize: 15, opacity: loading ? 0.7 : 1 }}>
              {loading ? '🔐 Authenticating...' : isLogin ? '🔑 Developer Login' : '🚀 Create Developer Account'}
            </button>
          </form>

          <p style={{ color: '#64748b', fontSize: 13, textAlign: 'center', marginTop: 20 }}>
            Regular user?{' '}
            <Link href="/login" style={{ color: '#6366f1', textDecoration: 'none', fontWeight: 600 }}>User Login →</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

const lbl = { color: '#94a3b8', fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 };