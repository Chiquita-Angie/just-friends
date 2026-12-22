// Navigasi bawah khusus HP: fokus ke pesan dan AI.
import { CupSoda, Sparkles, ShoppingBag } from 'lucide-react';
import { ROUTES } from '@/config/routes';
import { Link } from '@/router/router';
import { useCart } from '@/store';

const TABS = [
  { label: 'Menu', to: ROUTES.home, Icon: CupSoda, match: [ROUTES.home, ROUTES.menu] },
  { label: 'Bulk AI', to: ROUTES.bulk, Icon: Sparkles, match: [ROUTES.bulk] },
  { label: 'Pesanan', to: ROUTES.order, Icon: ShoppingBag, match: [ROUTES.order, ROUTES.confirm, ROUTES.history] }
];

export function BottomNav({ path }) {
  const { count } = useCart();
  return (
    <nav className="bottomNav" aria-label="Navigasi utama">
      {TABS.map(({ label, to, Icon, match }) => (
        <Link key={to} to={to} className={match.includes(path) ? 'active' : ''} aria-current={match.includes(path) ? 'page' : undefined}>
          <span className="bottomIcon"><Icon size={22} />{to === ROUTES.order && count > 0 && <i>{count}</i>}</span>
          {label}
        </Link>
      ))}
    </nav>
  );
}
