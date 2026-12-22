import { useEffect, useState } from 'react';
import { ShoppingBag, MapPin, Menu as MenuIcon, X } from 'lucide-react';
import { ROUTES } from '@/config/routes';
import { Link, navigate, goSection } from '@/router/router';
import { useCart, useStore } from '@/store';
import { useIsMobile } from '@/lib/useIsMobile';
import { Logo } from '@/components/Logo';

// Navigasi utama. `route` = halaman tujuan; `section` = bagian di beranda yang dituju (opsional).
const NAV = [
  { label: 'Beranda', route: ROUTES.home, section: 'top' },
  { label: 'Menu', route: ROUTES.menu },
  { label: 'Bulk Order', route: ROUTES.bulk },
  { label: 'Cara Pesan', route: ROUTES.home, section: 'steps' },
  { label: 'Lokasi Stan', route: ROUTES.booth }
];

const go = (item) => {
  if (item.section === 'top') {
    // Di beranda: gulir ke atas. Dari halaman lain: pindah ke beranda (otomatis mulai dari atas).
    if (window.location.hash.replace(/^#/, '') === '' || window.location.hash === '#' + ROUTES.home) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else navigate(ROUTES.home);
  } else if (item.section) goSection(item.section);
  else navigate(item.route);
};

// Di beranda, tombol yang menyala mengikuti bagian yang sedang dilihat (Beranda / Cara Pesan).
function useHomeSection(active) {
  const [section, setSection] = useState('top');
  useEffect(() => {
    if (!active) return undefined;
    let frame = 0;
    const update = () => {
      frame = 0;
      const steps = document.getElementById('steps');
      const line = 140; // kira-kira tepat di bawah header
      const inSteps = steps && steps.getBoundingClientRect().top <= line && steps.getBoundingClientRect().bottom > line;
      setSection(inSteps ? 'steps' : 'top');
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); if (frame) cancelAnimationFrame(frame); };
  }, [active]);
  return section;
}

function activeLabel(path, homeSection) {
  if (path === ROUTES.home) return NAV.find(n => n.route === ROUTES.home && n.section === homeSection)?.label;
  return NAV.find(n => n.route === path && !n.section)?.label; // Order/Konfirmasi: tidak ada yang menyala
}

export function Header({ path }) {
  const [open, setOpen] = useState(false);
  const homeSection = useHomeSection(path === ROUTES.home);
  const activeNav = activeLabel(path, homeSection);
  const { booth } = useStore();
  const { count } = useCart();
  const isMobile = useIsMobile();
  useEffect(() => {
    setOpen(false);
  }, [path]);
  useEffect(() => {
    if (!open) return;
    const onKey = e => { if (e.key === 'Escape') setOpen(false); };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [open]);
  // Di HP navigasinya pindah ke bawah (BottomNav), header cukup logo dan lokasi stan.
  if (isMobile) return (
    <header className="header">
      <div className="wrap headerIn">
        <Link to={ROUTES.home} className="logo" aria-label="Just Friends, beranda"><Logo /></Link>
        <Link to={ROUTES.booth} className="boothLink">
          <MapPin size={16} /> Stan{booth.open && <i className="liveDot" aria-label="sedang buka" />}
        </Link>
      </div>
    </header>
  );
  return (
    <header className="header">
      <div className="wrap headerIn">
        <Link to={ROUTES.home} className="logo" aria-label="Just Friends, beranda"><Logo /></Link>
        <nav className="nav" aria-label="Navigasi utama">
          {NAV.map(item => (
            <button key={item.label} className={activeNav === item.label ? 'active' : ''} aria-current={activeNav === item.label ? 'page' : undefined} onClick={() => go(item)}>
              {item.label}{item.route === ROUTES.booth && booth.open && <i className="liveDot" aria-label="sedang buka" />}
            </button>
          ))}
        </nav>
        <div className="headerActions">
          <button className="iconBtn cartBtn" onClick={() => navigate(ROUTES.order)} aria-label={`Keranjang, ${count} botol`}>
            <ShoppingBag size={20} />{count > 0 && <i>{count}</i>}
          </button>
          <button className="btn btn-accent hideSm" onClick={() => navigate(ROUTES.order)}>Pesan Sekarang</button>
          <button className="iconBtn menuBtn" onClick={() => setOpen(o => !o)} aria-label={open ? 'Tutup menu' : 'Buka menu'} aria-expanded={open} aria-controls="mobile-nav">
            {open ? <X size={22} /> : <MenuIcon size={22} />}
          </button>
        </div>
      </div>
      {open && (
        <div className="mobileNav" id="mobile-nav">
          {NAV.map(item => <button key={item.label} className={activeNav === item.label ? 'active' : ''} onClick={() => { go(item); setOpen(false); }}>{item.label}</button>)}
          <button className="btn btn-accent" onClick={() => navigate(ROUTES.order)}>Pesan Sekarang</button>
        </div>
      )}
    </header>
  );
}
