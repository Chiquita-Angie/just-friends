// Menu dashboard admin (samping di desktop, bawah di HP; `short` = label di HP). id = segmen rute (#/admin/<id>), harus ada di ADMIN_TABS.
import { LayoutDashboard, ClipboardList, Copy, BarChart3, MapPin, Settings2 } from 'lucide-react';

export const TABS = [
  { id: 'ringkasan', label: 'Ringkasan', short: 'Ringkas', icon: LayoutDashboard },
  { id: 'pesanan', label: 'Rekap Pesanan', short: 'Pesanan', icon: ClipboardList },
  { id: 'ganda', label: 'Pesanan Ganda', short: 'Ganda', icon: Copy },
  { id: 'bulanan', label: 'Rekap Bulanan', short: 'Bulanan', icon: BarChart3 },
  { id: 'stan', label: 'Lokasi Stan', short: 'Stan', icon: MapPin },
  { id: 'menu', label: 'Menu & Info', short: 'Menu', icon: Settings2 }
];
