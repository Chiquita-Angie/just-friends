// Ringkasan jadwal stan mendatang untuk beranda versi HP.
import { CalendarDays, ArrowRight } from 'lucide-react';
import { ROUTES } from '@/config/routes';
import { fmtDate, todayStr } from '@/lib/format';
import { Link } from '@/router/router';
import { useStore } from '@/store';

export function NextBooth() {
  const { schedule } = useStore();
  const upcoming = schedule.filter(s => s.date >= todayStr()).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 2);
  return (
    <div className="wrap">
      <Link to={ROUTES.booth} className="nextBooth">
        <CalendarDays size={20} />
        <span className="grow">
          <b>Jadwal stan mendatang</b>
          {upcoming.map(s => <small key={s.id}>{fmtDate(s.date)} · {s.name}{s.time && ` · ${s.time}`}</small>)}
          {!upcoming.length && <small>Belum ada jadwal yang diumumkan.</small>}
        </span>
        <ArrowRight size={16} />
      </Link>
    </div>
  );
}
