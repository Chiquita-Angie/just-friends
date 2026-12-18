import { Instagram } from 'lucide-react';
import { CONFIG } from '@/config/app.config';
import { Logo } from '@/components/Logo';

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footIn">
        <Logo className="footLogo" />
        <p>Jus 100% buah asli. Pre-order dan bulk order.</p>
        <p className="social"><Instagram size={16} /> @{CONFIG.instagram} · TikTok {CONFIG.tiktok}</p>
      </div>
      <div className="wrap copy">© 2026 Just Friends · Dikembangkan bersama Tim Capstone A26-CS235.</div>
    </footer>
  );
}
