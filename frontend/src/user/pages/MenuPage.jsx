// Menu + rekomendasi rasa. Rekomendasi AI (lewat backend) hanya dipanggil setelah pembeli memilih/mengetik rasa.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, ArrowRight, Sparkles } from 'lucide-react';
import { ROUTES } from '@/config/routes';
import { TASTES } from '@/data/products';
import { api } from '@/lib/api';
import { useIsMobile } from '@/lib/useIsMobile';
import { navigate } from '@/router/router';
import { useMenu, useCart } from '@/store';
import { ProductCard } from '@/user/components/ProductCard';

const DEBOUNCE_MS = 350;

// embedded = dipakai di dalam beranda versi HP.
export default function MenuPage({ embedded = false }) {
  const isMobile = useIsMobile();
  const menu = useMenu();
  const { count } = useCart();
  const [q, setQ] = useState('');
  const [tastes, setTastes] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [recommendError, setRecommendError] = useState('');
  const [aiSource, setAiSource] = useState('');
  const toggle = t => setTastes(a => (a.includes(t) ? a.filter(x => x !== t) : [...a, t]));
  const hasPreference = tastes.length > 0 || q.trim().length > 0;
  // Server AI "tidur" kalau lama tidak dipakai; bangunkan begitu pembeli menyentuh kotak cari.
  const warmed = useRef(false);
  const warmUp = () => {
    if (warmed.current) return;
    warmed.current = true;
    api('/ai/recommend', { method: 'POST', body: JSON.stringify({ jumlahOrang: 1, tastes: ['Segar'], query: '' }) }).catch(() => {});
  };
  const menuKey = useMemo(
    () => JSON.stringify(menu.map(product => [product.id, product.price, product.available, product.tags])),
    [menu]
  );

  useEffect(() => {
    // Belum ada preferensi: tampilkan seluruh menu apa adanya, tanpa skor kecocokan.
    if (!hasPreference) {
      setResults(menu.filter(product => product.available).map(p => ({ p, match: null })));
      setAiSource('');
      setRecommendError('');
      setLoading(false);
      return undefined;
    }
    // Tombol rasa, atau ketikan yang berupa nama rasa/jus: hitung langsung dari menu, tanpa menunggu server AI.
    // Kalimat bebas ("jangan terlalu manis", salah ketik, dll.) tetap dikirim ke AI.
    const words = q.toLowerCase().split(/[\s,]+/).filter(Boolean);
    const keywords = p => `${p.name} ${(p.tags || []).join(' ')}`.toLowerCase().split(/\s+/);
    const hits = (p, word) => word.length >= 3 && keywords(p).some(k => k.startsWith(word));
    if (words.every(word => menu.some(p => p.available && hits(p, word)))) {
      const score = p => (p.tags || []).filter(tag => tastes.includes(tag)).length + words.filter(word => hits(p, word)).length;
      const matched = menu.filter(p => p.available && score(p) > 0).sort((a, b) => score(b) - score(a));
      setResults(matched.map((p, i) => ({ p, match: i === 0 ? 'Paling cocok' : null })));
      setAiSource('aturan');
      setRecommendError('');
      setLoading(false);
      return undefined;
    }
    let active = true;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setRecommendError('');
      try {
        const data = await api('/ai/recommend', {
          method: 'POST',
          body: JSON.stringify({ jumlahOrang: 1, tastes, query: q.trim() }),
        });
        if (!active) return;
        const byId = new Map(menu.map(product => [product.id, product]));
        const recommended = (data.recommendations || [])
          .map(item => {
            const original = byId.get(item.id);
            if (!original || !original.available) return null;
            return {
              p: original, // deskripsi tetap dari menu, bukan teks mentah dari AI
              match: null,
            };
          })
          .filter(Boolean);
        // Skor mentah AI tidak ditampilkan sebagai persen (mis. "51% cocok" terdengar kurang meyakinkan);
        // cukup tandai urutan teratas sebagai "Paling cocok".
        setResults(recommended.map((r, i) => ({ ...r, match: i === 0 ? 'Paling cocok' : null })));
        setAiSource(data.ai?.sumber_tag || 'aturan');
      } catch (error) {
        if (!active) return;
        setRecommendError(error.message || 'Rekomendasi belum dapat dimuat.');
        // Fallback lokal hanya jika layanan AI/backend tidak tersedia.
        const normalized = q.trim().toLowerCase();
        const fallback = menu.filter(product => {
          if (!product.available) return false;
          const tags = product.tags || [];
          const text = `${product.name} ${product.desc} ${tags.join(' ')}`.toLowerCase();
          return (!normalized || text.includes(normalized)) &&
            (!tastes.length || tastes.some(taste => tags.some(tag => tag.toLowerCase() === taste.toLowerCase())));
        });
        setResults(fallback.map(p => ({ p, match: null })));
        setAiSource('fallback');
      } finally {
        if (active) setLoading(false);
      }
    }, DEBOUNCE_MS);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
    // `menuKey` sengaja dipakai sebagai pengganti `menu` agar efek tidak jalan ulang tiap render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [menuKey, tastes, q, hasPreference]);

  const sourceLabel = aiSource === 'ai' || aiSource === 'aturan'
    ? 'Diurutkan dari yang paling cocok dengan rasa pilihanmu'
    : aiSource === 'fallback'
      ? 'Menampilkan varian dengan rasa pilihanmu'
      : '';

  const Root = embedded ? 'div' : 'main';

  return (
    <Root className="section pageTop menuPage">
      <div className="wrap">
        {!isMobile && (
          <div className="pageHead">
            <span className="pillTag">Rekomendasi rasa</span>
            <h1><span className="jeruk">Cari Jus yang</span><br />Pas Buat Kamu!</h1>
            <p>Pilih rasa yang kamu suka, kami bantu temukan varian Just Friends yang paling cocok.</p>
          </div>
        )}

        <div className="finder">
          <label className="searchBox">
            <span>{isMobile ? 'Mau rasa apa?' : 'Cari berdasarkan rasa'}</span>
            <span className="search">
              <Search size={18} />
              <input value={q} onFocus={warmUp} onChange={e => setQ(e.target.value)} placeholder={isMobile ? 'creamy, manis, segar…' : 'Cari rasa, contoh: creamy, manis, segar…'} aria-label="Cari menu berdasarkan rasa" />
              {q && <button type="button" onClick={() => setQ('')} aria-label="Hapus pencarian"><X size={16} /></button>}
            </span>
          </label>
          <div>
            {!isMobile && <p className="finderLabel">Pilih preferensi rasa</p>}
            <div className="chips tasteChips" role="group" aria-label="Preferensi rasa">
              {TASTES.map(t => <button key={t} type="button" className={tastes.includes(t) ? 'on' : ''} aria-pressed={tastes.includes(t)} onClick={() => toggle(t)}>{t}</button>)}
              {(tastes.length > 0 || q) && <button type="button" className="chipClear" onClick={() => { setTastes([]); setQ(''); }}>Reset</button>}
            </div>
          </div>
        </div>

        <div className="resultHead2">
          <h2>{isMobile ? (hasPreference ? 'Cocok buatmu' : 'Menu') : <>Varian &amp; Rekomendasi</>}</h2>
          {!isMobile && <p>{hasPreference
            ? `${results.length} rekomendasi yang paling sesuai dengan preferensimu.`
            : `${results.length} varian tersedia di katalog Just Friends.`}</p>}
          {!isMobile && sourceLabel && <span className="aiSource"><Sparkles size={14} /> {sourceLabel}</span>}
        </div>
        {recommendError && <p className="muted" role="status">{recommendError}</p>}
        {loading ? <div className="empty">Mencari jus yang cocok dengan seleramu…</div> : results.length ? (
          <div className="grid3">{results.map(r => <ProductCard key={r.p.id} p={r.p} match={r.match} variant="menu" />)}</div>
        ) : (
          <div className="empty"><b>Belum ada varian yang cocok.</b><p>Coba kata rasa lain atau reset preferensi.</p><button type="button" className="btn btn-secondary btn-sm" onClick={() => { setTastes([]); setQ(''); }}>Tampilkan semua varian</button></div>
        )}

        {!embedded && <div className="center">
          <button className="btn btn-accent" onClick={() => navigate(ROUTES.order)}>{count ? `Lanjut pesan (${count} botol)` : 'Mulai pesan'} <ArrowRight size={16} /></button>
        </div>}
      </div>
    </Root>
  );
}
