// Cara pesan (4 langkah) + info pre-order.
import { CalendarDays, MapPin, Flag } from 'lucide-react';
import { ROUTES } from '@/config/routes';
import { Link } from '@/router/router';
import { fmtDate, todayStr } from '@/lib/format';
import { useStore } from '@/store';

const STEPS = [
  ['01', 'Pilih varian', 'Lihat menu, tentukan jus yang kamu mau.'],
  ['02', 'Isi formulir', 'Nama, nomor WhatsApp, jumlah, dan catatan.'],
  ['03', 'Lanjut WhatsApp', 'Konfirmasi & bayar lewat chat admin.'],
  ['04', 'Jus diantar', 'Diracik menjelang jadwal antar, langsung sampai di tempatmu.']
];

// Teks kotak "Ketemu di Stan": ikut data yang dibagikan admin (stan buka / jadwal berikutnya).
function boothText(booth, schedule) {
  if (booth.open) {
    const place = [booth.name, booth.address].filter(Boolean).join(' · ');
    return `Sedang buka sekarang${place ? `: ${place}` : ''}${booth.closeTime ? `, sampai ${booth.closeTime}` : ''}.`;
  }
  const next = schedule.filter(s => s.date >= todayStr()).sort((a, b) => a.date.localeCompare(b.date))[0];
  if (next) return `Jadwal berikutnya ${fmtDate(next.date)}${next.name ? ` di ${next.name}` : ''}${next.time ? `, ${next.time}` : ''}.`;
  return 'Kami sering buka stan di Car Free Day. Cek lokasi terbarunya di sini.';
}

export default function StepsSection({ info }) {
  const { booth, schedule } = useStore();
  const infoCells = [
    [CalendarDays, 'Jadwal Pre-Order', info.schedule || 'Tanyakan jadwal pre-order terdekat lewat WhatsApp.', null],
    [MapPin, 'Area Pengantaran', info.area || 'Tanyakan apakah alamatmu terjangkau lewat WhatsApp.', null],
    [Flag, booth.open ? 'Stan Sedang Buka' : 'Ketemu di Stan', boothText(booth, schedule), ROUTES.booth]
  ];
  return (
    <section className="section howTo" id="steps">
      <div className="wrap">
        <div className="sectionHead">
          <div><span className="eyebrow">Info pre-order</span><h2>4 Langkah, Jus<br />Sampai di Tanganmu.</h2></div>
          <p>Semua pesanan memakai sistem pre-order: buah dibeli sesuai jumlah pesanan, jadi jus yang kamu terima selalu segar.</p>
        </div>
        <div className="steps">
          {STEPS.map(([n, t, d], k) => <div className={`sticker s${k + 1}`} key={n}><b>{n}</b><h3>{t}</h3><p>{d}</p></div>)}
        </div>
        <div className="infoStrip">
          {infoCells.map(([Icon, t, v, to]) => {
            const body = (
              <>
                <span className="infoIcon"><Icon size={25} /></span>
                <div><strong>{t}</strong><p>{v}</p></div>
              </>
            );
            return to ? <Link key={t} to={to} className="infoCell link">{body}</Link> : <div key={t} className="infoCell">{body}</div>;
          })}
        </div>
      </div>
    </section>
  );
}
