// Daftar pesanan yang dibuat dari perangkat ini (tanpa akun, disimpan di browser).
import { ROUTES } from '@/config/routes';
import { Link } from '@/router/router';
import { useStore } from '@/store';
import { MyOrderCard } from '@/user/components/MyOrderCard';

export default function HistoryPage() {
  const { myOrders } = useStore();
  return (
    <main className="greenPage">
      <div className="wrap narrowWide">
        <div className="pageHead light">
          <h1>Pesanan Saya</h1>
          <p>Hanya pesanan yang dibuat dari perangkat ini. Status pesanan dikonfirmasi admin lewat WhatsApp.</p>
        </div>
        <div className="myOrderList">
          {[...myOrders].reverse().map(o => <MyOrderCard key={o.id} order={o} />)}
          {!myOrders.length && <div className="empty"><b>Belum ada pesanan.</b><p><Link to={ROUTES.menu}>Lihat menu</Link></p></div>}
        </div>
      </div>
    </main>
  );
}
