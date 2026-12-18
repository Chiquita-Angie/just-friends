// Ekspor rekap pesanan ke Excel (.xls) dengan gaya dokumen resmi:
// hitam-putih tanpa warna latar, kop usaha, keterangan laporan, tabel bergaris, baris total, dan kolom tanda tangan.
// File berupa tabel HTML yang dibuka Excel/Numbers; format angka diatur lewat mso-number-format.
import { sumBottles } from '@/lib/format';

const BUSINESS = 'Just Friends';
const TAGLINE = 'Jus Buah Asli · Pre-Order & Bulk Order';

const esc = value => String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const longDate = value => {
  if (!value) return '-';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? String(value) : new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
};

// Tanggal di dalam tabel: 18/12/2026 (ringkas, tidak patah baris).
const shortDate = value => {
  if (!value) return '-';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? String(value) : new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(d);
};

// Format angka Excel: ribuan pakai pemisah, nol tampil sebagai "-".
const FMT = {
  qty: '#,##0;-#,##0;"-"',
  money: '"Rp"\\ #,##0;-"Rp"\\ #,##0;"-"',
  text: '\\@'
};

// Definisi kolom: label, lebar (px), perataan, format angka, dan cara mengambil nilainya.
function columns(menu) {
  return [
    { label: 'No.', width: 40, align: 'center', get: (_, i) => i + 1 },
    { label: 'ID Pesanan', width: 90, align: 'center', fmt: FMT.text, get: o => o.id },
    { label: 'Nama Pelanggan', width: 170, get: o => o.name },
    { label: 'No. WhatsApp', width: 120, fmt: FMT.text, get: o => o.phone },
    { label: 'Tanggal Masuk', width: 90, align: 'center', fmt: FMT.text, get: o => shortDate(o.createdAt) },
    { label: 'Tanggal Pesanan', width: 90, align: 'center', fmt: FMT.text, get: o => shortDate(o.date) },
    { label: 'Keperluan', width: 130, get: o => o.purpose || '-' },
    { label: 'Alamat Pengantaran', width: 260, wrap: true, get: o => o.location || '-' },
    ...menu.map(p => ({ label: p.name, width: 80, align: 'right', fmt: FMT.qty, num: true, sum: true, get: o => Number(o.items?.[p.id] || 0) })),
    { label: 'Jumlah Botol', width: 80, align: 'right', fmt: FMT.qty, num: true, sum: true, get: o => sumBottles(o.items) },
    { label: 'Total (Rp)', width: 110, align: 'right', fmt: FMT.money, num: true, sum: true, get: o => Number(o.total || 0) },
    { label: 'Status', width: 90, align: 'center', get: o => o.status },
    { label: 'Catatan', width: 200, wrap: true, get: o => o.note || '-' }
  ];
}

const CSS = `
  body { font-family: Calibri, Arial, sans-serif; font-size: 11pt; color: #000; }
  table { border-collapse: collapse; }
  td, th { font-family: Calibri, Arial, sans-serif; font-size: 11pt; color: #000; vertical-align: top; }
  .kop { font-size: 16pt; font-weight: bold; text-align: center; text-transform: uppercase; }
  .kopSub { font-size: 10pt; text-align: center; border-bottom: 2.25pt double #000; }
  .judul { font-size: 13pt; font-weight: bold; text-align: center; text-decoration: underline; text-transform: uppercase; }
  .metaLabel { white-space: nowrap; }
  .grid th { border: .5pt solid #000; font-weight: bold; text-align: center; vertical-align: middle; white-space: normal; }
  .grid td { border: .5pt solid #000; }
  .grid tr.total td { font-weight: bold; border-top: 1.5pt solid #000; }
  .center { text-align: center; } .right { text-align: right; } .wrap { white-space: normal; }
`;

/**
 * @param rows    pesanan yang sedang tampil (sudah difilter di halaman admin)
 * @param menu    daftar varian (untuk kolom jumlah per varian)
 * @param filters [[label, nilai]] keterangan filter yang aktif, ikut dicetak di bagian atas
 */
export function exportOrdersExcel(rows, menu, filters = []) {
  const cols = columns(menu);
  const span = cols.length;
  const now = new Date();
  const printedAt = `${now.toLocaleString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })} WIB`;
  const dates = rows.map(o => o.date).filter(Boolean).sort();
  const period = dates.length ? `${longDate(dates[0])} s.d. ${longDate(dates[dates.length - 1])}` : '-';

  const cell = (col, value, tag = 'td') => {
    const cls = [col.align, col.wrap && 'wrap'].filter(Boolean).join(' ');
    const fmt = col.fmt ? ` style="mso-number-format:'${col.fmt}'"` : '';
    const type = col.num ? ' x:num' : col.fmt === FMT.text ? ' x:str' : '';
    return `<${tag}${cls ? ` class="${cls}"` : ''}${tag === 'td' ? fmt + type : ''}>${esc(value)}</${tag}>`;
  };
  const fullRow = (content, cls = '') => `<tr><td colspan="${span}"${cls ? ` class="${cls}"` : ''}>${content}</td></tr>`;
  const metaRow = (label, value) => `<tr><td colspan="2" class="metaLabel">${esc(label)}</td><td colspan="${span - 2}">: ${esc(value)}</td></tr>`;
  const blank = `<tr><td colspan="${span}"></td></tr>`;

  const head = `<tr>${cols.map(c => cell(c, c.label, 'th')).join('')}</tr>`;
  const body = rows.map((o, i) => `<tr>${cols.map(c => cell(c, c.get(o, i))).join('')}</tr>`).join('');
  // Baris total: label menempati kolom sebelum kolom angka pertama.
  const firstNum = cols.findIndex(c => c.sum);
  const totalRow = `<tr class="total"><td colspan="${firstNum}" class="center">TOTAL</td>${cols.slice(firstNum).map(c =>
    c.sum ? cell(c, rows.reduce((a, o, i) => a + Number(c.get(o, i) || 0), 0)) : '<td></td>').join('')}</tr>`;
  const empty = `<tr><td colspan="${span}" class="center">Tidak ada data pesanan.</td></tr>`;

  // Kolom tanda tangan di sisi kanan (3 kolom terakhir).
  const signCol = span - 3;
  const signRow = text => `<tr><td colspan="${signCol}"></td><td colspan="3" class="center">${text}</td></tr>`;

  const html = `<!DOCTYPE html><html xmlns:x="urn:schemas-microsoft-com:office:excel" lang="id"><head><meta charset="utf-8">
<!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>Rekap Pesanan</x:Name><x:WorksheetOptions><x:Print><x:ValidPrinterInfo/><x:PaperSizeIndex>9</x:PaperSizeIndex></x:Print><x:PageSetup><x:Layout x:Orientation="Landscape"/></x:PageSetup></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->
<style>${CSS}</style></head><body>
<table>
  <colgroup>${cols.map(c => `<col width="${c.width}">`).join('')}</colgroup>
  ${fullRow(esc(BUSINESS), 'kop')}
  ${fullRow(esc(TAGLINE), 'kopSub')}
  ${blank}
  ${fullRow('Rekap Pesanan', 'judul')}
  ${blank}
  ${metaRow('Periode pesanan', period)}
  ${filters.map(([l, v]) => metaRow(l, v)).join('')}
  ${metaRow('Jumlah pesanan', `${rows.length} pesanan`)}
  ${metaRow('Tanggal cetak', printedAt)}
  ${blank}
</table>
<table class="grid">
  <colgroup>${cols.map(c => `<col width="${c.width}">`).join('')}</colgroup>
  <thead>${head}</thead>
  <tbody>${rows.length ? body + totalRow : empty}</tbody>
</table>
<table>
  ${blank}${blank}
  ${signRow(esc(longDate(now)))}
  ${signRow('Mengetahui,')}
  ${blank}${blank}${blank}
  ${signRow('( ........................................ )')}
  ${signRow(`Admin ${esc(BUSINESS)}`)}
</table>
</body></html>`;

  const pad = n => String(n).padStart(2, '0');
  const fileName = `Rekap_Pesanan_Just_Friends_${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.xls`;
  const url = URL.createObjectURL(new Blob(['\ufeff', html], { type: 'application/vnd.ms-excel;charset=utf-8;' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: fileName });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
