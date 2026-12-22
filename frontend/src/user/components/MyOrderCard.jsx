// Satu pesanan milik pembeli di perangkat ini.
import { money, fmtDate } from '@/lib/format';
import { waMessage, waLink } from '@/lib/whatsapp';
import { useMenu } from '@/store';

export function MyOrderCard({ order, children }) {
  const menu = useMenu();
  const items = Object.entries(order.items).map(([id, n]) => `${n} × ${menu.find(p => p.id === id)?.name || id}`).join(', ');
  return (
    <article className="myOrder">
      <div className="myOrderHead"><b>{order.id}</b><span>{fmtDate(order.date)}</span></div>
      <p>{items}</p>
      <div className="myOrderFoot">
        <strong>{money(order.total)}</strong>
        <a className="btn btn-wa btn-sm" href={waLink(waMessage(order, menu))} target="_blank" rel="noreferrer">Kirim ke WhatsApp</a>
        {children}
      </div>
    </article>
  );
}
