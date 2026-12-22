// Pesanan terakhir, supaya pembeli bisa menemukannya lagi dari beranda dan formulir.
import { ROUTES } from '@/config/routes';
import { Link } from '@/router/router';
import { useStore } from '@/store';
import { MyOrderCard } from '@/user/components/MyOrderCard';

export function RecentOrder() {
  const { myOrders } = useStore();
  if (!myOrders.length) return null;
  return (
    <section className="wrap recentOrder" aria-label="Pesanan terakhirmu">
      <div className="recentOrderHead"><b>Pesanan terakhirmu</b><Link to={ROUTES.history}>Lihat semua ({myOrders.length})</Link></div>
      <MyOrderCard order={myOrders[myOrders.length - 1]} />
    </section>
  );
}
