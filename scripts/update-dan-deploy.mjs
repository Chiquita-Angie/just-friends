#!/usr/bin/env node
/**
 * Alat bantu otomatis untuk non-IT:
 * 1. Tarik update terbaru dari GitHub
 * 2. (Opsional) Ganti nomor WhatsApp admin (otomatis ubah 08xx -> 628xx)
 * 3. Build frontend untuk memastikan tidak ada error
 * 4. Commit & push ke GitHub
 * 5. Deploy ke Vercel production
 */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FRONTEND = path.join(ROOT, 'frontend');

const run = (cmd, cwd = ROOT) => {
  console.log(`\n▶ ${cmd}`);
  execSync(cmd, { cwd, stdio: 'inherit' });
};

function normalizeWaNumber(raw) {
  let digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) digits = '62' + digits.slice(1);
  else if (digits.startsWith('8')) digits = '62' + digits;
  if (!/^628\d{7,13}$/.test(digits)) {
    throw new Error(`Nomor "${raw}" tidak valid. Contoh yang benar: 0857-8112-8498`);
  }
  return digits;
}

function replaceInFile(filePath, pattern, replacement) {
  if (!fs.existsSync(filePath)) return false;
  const before = fs.readFileSync(filePath, 'utf8');
  const after = before.replace(pattern, replacement);
  if (before === after) return false;
  fs.writeFileSync(filePath, after, 'utf8');
  return true;
}

async function main() {
  const rl = readline.createInterface({ input, output });
  try {
    console.log('==============================================');
    console.log('  JUST FRIENDS — Update & Deploy Otomatis');
    console.log('==============================================\n');

    console.log('1. Mengambil update terbaru dari GitHub...');
    try {
      run('git pull origin main');
    } catch {
      console.log('⚠ Gagal git pull (lewati jika sedang offline atau ada perubahan lokal).');
    }

    const answer = await rl.question(
      '\n2. Masukkan nomor WhatsApp baru (contoh: 0857-8112-8498)\n   atau tekan ENTER langsung jika tidak ganti nomor: '
    );

    const trimmed = answer.trim();
    if (trimmed) {
      const wa62 = normalizeWaNumber(trimmed);
      console.log(`   → Format internasional: ${wa62}`);

      replaceInFile(
        path.join(FRONTEND, 'src/config/app.config.js'),
        /(waNumber:\s*\(env\.VITE_WA_NUMBER\s*\|\|\s*')[^']+('\))/,
        `$1${wa62}$2`
      );
      replaceInFile(
        path.join(FRONTEND, '.env.example'),
        /^(VITE_WA_NUMBER=)\S+/m,
        `$1${wa62}`
      );
      replaceInFile(
        path.join(FRONTEND, '.env'),
        /^(VITE_WA_NUMBER=)\S+/m,
        `$1${wa62}`
      );
      console.log('   ✓ Nomor WhatsApp berhasil diperbarui di file konfigurasi.');
    }

    console.log('\n3. Mengecek build website...');
    run('npm run build', FRONTEND);

    const status = execSync('git status --porcelain', { cwd: ROOT, encoding: 'utf8' }).trim();
    if (status) {
      const defaultMsg = trimmed
        ? `Ubah nomor WhatsApp admin ke ${trimmed}`
        : 'Update website Just Friends';
      const msgAnswer = await rl.question(
        `\n4. Catatan perubahan untuk GitHub (ENTER untuk pakai "${defaultMsg}"): `
      );
      const commitMsg = (msgAnswer.trim() || defaultMsg).replace(/"/g, '\\"');
      run('git add -A');
      run(`git commit -m "${commitMsg}"`);
      run('git push origin main');
    } else {
      console.log('\n4. Tidak ada perubahan baru untuk dikirim ke GitHub.');
    }

    console.log('\n5. Mengirim website terbaru ke Vercel...');
    run('npx --yes vercel --prod --yes', FRONTEND);

    console.log('\n✅ SELESAI! Website sudah live dengan versi terbaru.');
  } finally {
    rl.close();
  }
}

main().catch((err) => {
  console.error('\n❌ Terjadi kesalahan:', err.message);
  process.exit(1);
});
