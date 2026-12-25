// Kerangka dashboard admin: sidebar + area konten.
// Sidebar di kiri. Di layar ≤ 1024px otomatis menciut jadi deretan ikon (nama menu muncul sebagai tooltip);
// tombol di atas sidebar membuka/menutupnya. Di HP (≤ 600px) menunya pindah ke bawah layar, logo + Keluar di atas.
import { useEffect, useState } from 'react';
import { LogOut, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { ROUTES, adminPath } from '@/config/routes';
import { Link, navigate } from '@/router/router';
import { logoutAdmin, useStore } from '@/store';
import { Logo } from '@/components/Logo';
import { TABS } from './adminTabs';

const NARROW = '(max-width: 1024px)';

// Sidebar menciut otomatis saat layar menyempit, dan melebar lagi saat layar kembali lebar.
function useCollapsedSidebar() {
  const [collapsed, setCollapsed] = useState(() => window.matchMedia(NARROW).matches);
  useEffect(() => {
    const mq = window.matchMedia(NARROW);
    const sync = e => setCollapsed(e.matches);
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);
  return [collapsed, setCollapsed];
}

export default function AdminLayout({ tab, flagCount, children }) {
  const { booth } = useStore();
  const [collapsed, setCollapsed] = useCollapsedSidebar();
  const title = TABS.find(t => t.id === tab)?.label;
  const logout = async () => { await logoutAdmin(); navigate(ROUTES.home); };

  return (
    <div className={`adminShell ${collapsed ? 'is-collapsed' : ''}`}>
      <aside className="adminSide" aria-label="Menu admin">
        <div className="sideHead">
          <Logo className="adminLogo" />
          <button
            type="button" className="sideToggle" onClick={() => setCollapsed(c => !c)}
            aria-expanded={!collapsed} aria-label={collapsed ? 'Buka menu samping' : 'Ciutkan menu samping'}
            data-tip={collapsed ? 'Buka menu' : undefined}
          >
            {collapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
          </button>
        </div>
        <small>ADMIN PANEL</small>
        <nav>
          {TABS.map(({ id, label, short, icon: Icon }) => (
            <Link
              key={id} to={adminPath(id)} className={tab === id ? 'on' : ''}
              aria-label={label} aria-current={tab === id ? 'page' : undefined} data-tip={label}
            >
              <Icon size={18} /> <span className="sideLabel">{label}</span><span className="shortLabel">{short}</span>
              {id === 'stan' && booth.open && <i className="liveDot" />}
              {id === 'pesanan' && flagCount > 0 && <i className="dot">{flagCount}</i>}
            </Link>
          ))}
        </nav>
        <button className="logout" onClick={logout} aria-label="Keluar" data-tip="Keluar">
          <LogOut size={16} /> <span className="sideLabel">Keluar</span>
        </button>
      </aside>
      {!collapsed && <div className="sideBackdrop" onClick={() => setCollapsed(true)} aria-hidden="true" />}
      <header className="adminTop">
        <Logo className="adminLogo" />
        <button type="button" onClick={logout}><LogOut size={16} /> Keluar</button>
      </header>
      <main className="adminMain">
        <small className="crumb">JUST FRIENDS / ADMIN</small>
        <h1>{title}</h1>
        {children}
      </main>
    </div>
  );
}
