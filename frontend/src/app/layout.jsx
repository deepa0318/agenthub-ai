import './globals.css';
import { AuthProvider } from '@/lib/AuthContext';
import Navbar from '@/components/layout/Navbar';

export const metadata = {
  title: 'AgentHub AI — Discover, Build and Use AI Agents',
  description: 'The ultimate marketplace to discover, build and use AI agents.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
      </head>
      <body>
        <AuthProvider>
          <Navbar />
          <main className="min-h-screen">{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}