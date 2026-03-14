'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { Zap, Compass, Plus, LayoutDashboard, LogIn, LogOut } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <nav style={{
      background: 'rgba(15, 23, 42, 0.95)',
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid #1e293b',
      position: 'sticky', top: 0, zIndex: 100,
      padding: '0 24px',
    }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>

        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
          <div style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', borderRadius: 10, padding: 6, display: 'flex' }}>
            <Zap size={18} color="white" />
          </div>
          <span style={{ fontWeight: 800, fontSize: 18, background: 'linear-gradient(135deg, #6366f1, #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            AgentHub AI
          </span>
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <NavLink href="/explore" icon={<Compass size={15} />} label="Explore" />
          {user?.role === 'developer' && (
            <>
              <NavLink href="/builder" icon={<Plus size={15} />} label="Build Agent" />
              <NavLink href="/dashboard" icon={<LayoutDashboard size={15} />} label="Dashboard" />
            </>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px', background: '#1e293b', borderRadius: 8, border: '1px solid #334155' }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: 'white' }}>
                  {user.name?.[0]?.toUpperCase()}
                </div>
                <span style={{ color: '#f1f5f9', fontSize: 13, fontWeight: 500 }}>{user.name}</span>
                {user.role === 'developer' && (
                  <span style={{ background: '#6366f122', color: '#818cf8', fontSize: 10, fontWeight: 700, padding: '2px 6px', borderRadius: 4, border: '1px solid #6366f144' }}>DEV</span>
                )}
              </div>
              <button onClick={handleLogout} className="btn-outline" style={{ padding: '7px 14px', fontSize: 13 }}>
                <LogOut size={14} /> Logout
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 8 }}>
              <Link href="/login" className="btn-outline" style={{ padding: '7px 16px', fontSize: 13, textDecoration: 'none' }}>
                <LogIn size={14} /> Login
              </Link>
              <Link href="/signup" className="btn-primary" style={{ padding: '7px 16px', fontSize: 13, textDecoration: 'none' }}>
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

function NavLink({ href, icon, label }) {
  return (
    <Link href={href} style={{
      display: 'flex', alignItems: 'center', gap: 6,
      color: '#94a3b8', textDecoration: 'none',
      padding: '7px 14px', borderRadius: 8, fontSize: 14, fontWeight: 500,
      transition: 'all 0.2s',
    }}
      onMouseEnter={e => { e.currentTarget.style.background = '#1e293b'; e.currentTarget.style.color = '#f1f5f9'; }}
      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#94a3b8'; }}
    >
      {icon} {label}
    </Link>
  );
}