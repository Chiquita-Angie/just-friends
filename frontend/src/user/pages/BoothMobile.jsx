// Halaman stan versi HP: peta di atas, info stan menimpa peta, jadwal berupa kartu tanggal.
import { Clock, Navigation, MapPin } from 'lucide-react';
import { fmtDate, timeAgo } from '@/lib/format';
import { boothMapUrl, osmEmbed } from '@/lib/maps';
import { Bottle } from '@/user/components/Bottle';

export default function BoothMobile({ booth, upcoming }) {
  const link = boothMapUrl(booth);
  const hasMap = booth.open && booth.lat != null && booth.lng != null;
  const hours = booth.openTime || booth.closeTime ? `${booth.openTime || '…'} – ${booth.closeTime || 'selesai'}` : null;
  return (
    <main className="boothM">
      {hasMap && <iframe className="boothMMap" title={`Peta ${booth.name}`} src={osmEmbed(booth.lat, booth.lng)} loading="lazy" />}
      {booth.open ? (
        <section className="boothMCard" aria-live="polite">
          <span className="livePill"><i className="liveDot" /> Sedang buka</span>
          <h1>{booth.name}</h1>
          {booth.address && <p><MapPin size={16} /> {booth.address}</p>}
          {hours && <p><Clock size={16} /> {hours}</p>}
          {booth.note && <p className="boothMNote">{booth.note}</p>}
          {link && <a className="btn btn-accent full" href={link} target="_blank" rel="noreferrer"><Navigation size={18} /> Petunjuk arah</a>}
          <small>Diperbarui {timeAgo(booth.updatedAt)}</small>
        </section>
      ) : (
        <section className="boothMClosed">
          <Bottle id="mangga" style={{ height: 130 }} />
          <h1>Stan lagi tutup</h1>
          <p>Jusnya tetap bisa dipesan dari sini.</p>
        </section>
      )}

      <section className="boothMSched">
        <h2>Jadwal berikutnya</h2>
        {upcoming.map(s => {
          const [day, month] = fmtDate(s.date).split(' ');
          return (
            <article key={s.id}>
              <div className="dateTile"><b>{day}</b><span>{month}</span></div>
              <div>
                <strong>{s.name}</strong>
                <small>{[s.time, s.address].filter(Boolean).join(' · ')}</small>
              </div>
            </article>
          );
        })}
        {!upcoming.length && <p>Belum ada jadwal yang diumumkan.</p>}
      </section>
    </main>
  );
}
