/* Semakan statik bagi Halaman Mula (mod/mula-data.js). Jalankan selepas mengubah label butang, id atau atribut data dalam aplikasi:

     node tools/semak_panduan.mjs

   Skrip ini tidak memerlukan pelayar atau pakej tambahan. Tiga perkara disemak:
   1. Setiap nama butang yang ditulis di antara dua pasang asterisk dalam panduan wujud dalam kod sumber aplikasi.
   2. Setiap pemilih dalam "tuju" merujuk id, atribut data dan kelas yang masih wujud dalam kod sumber.
   3. Struktur laluan: id langkah unik, fasa sah dan menaik, medan wajib diisi, dan tiada sempang panjang.
   Kod keluar 0 bermaksud lulus; kod keluar 1 bermaksud ada perkara yang perlu dibetulkan. */
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const akar = process.argv[2] || join(dirname(fileURLToPath(import.meta.url)), '..');
const { LALUAN, PETA, KEPALA } = await import(pathToFileURL(join(akar, 'mod', 'mula-data.js')).href);
const fail = ['app.js', 'index.html', ...readdirSync(join(akar, 'mod')).filter(f => f.endsWith('.js') && !/^mula(-data)?\.js$/.test(f)).map(f => 'mod/' + f)];
const sumber = fail.map(f => readFileSync(join(akar, f), 'utf8')).join('\n');
const ada = t => sumber.includes(t);
const gagal = [];

/* ---------- 1. label butang ---------- */
/* Label yang dibina dengan bahagian berubah dalam kod sumber: bahagian tetapnya yang disemak. */
const DINAMIK = {
  /* Bilangan cadangan (3 atau 5) dipilih oleh pengguna; nilai lalai ialah 3. */
  'Jana 3 cadangan tajuk': ["'Jana ' + (d.bil === 5 ? 5 : 3) + ' cadangan tajuk'"]
};
const varian = l => [l, l.replace(/←/g, '&larr;').replace(/→/g, '&rarr;'), l.replace(/←/g, '&#8592;').replace(/→/g, '&#8594;'), l.replace(/"/g, '&quot;'), l.replace(/'/g, "\\'")];
const label = new Map();
const kutip = (teks, di) => { for (const m of String(teks || '').matchAll(/\*\*(.+?)\*\*/g)) { if (!label.has(m[1])) label.set(m[1], []); label.get(m[1]).push(di); } };
for (const l of LALUAN) for (const [i, s] of l.langkah.entries()) { const di = l.huruf + (i + 1); kutip(s.tujuan, di); (s.buat || []).forEach(b => kutip(b, di)); kutip(s.hasil, di); kutip(s.awas, di); }
let tepat = 0, tetap = 0;
for (const [l, di] of label) {
  if (varian(l).some(ada)) { tepat++; continue; }
  if (DINAMIK[l] && DINAMIK[l].every(ada)) { tetap++; continue; }
  gagal.push('LABEL tiada dalam kod sumber: "' + l + '" (langkah ' + [...new Set(di)].join(', ') + ')');
}

/* ---------- 2. pemilih dalam "tuju" ---------- */
const pemilih = [];
const kumpul = (p, di) => { if (!p) return; pemilih.push({ p: typeof p === 'string' ? p : p[0], di }); };
for (const l of LALUAN) for (const [i, s] of l.langkah.entries()) {
  const di = l.huruf + (i + 1), t = s.tuju; if (!t) continue;
  (t.mula || []).forEach(a => { kumpul(a.klik, di); kumpul(a.kecuali, di); kumpul(a.buka, di); });
  (t.sorot || []).forEach(p => kumpul(p, di)); (t.ganti || []).forEach(g => kumpul(g.p, di));
}
/* id yang ditulis terus, atau id editor seksyen yang dibina dengan awalan, contohnya idp('Ram') bagi #tulRam */
const idAda = x => { if ([`id="${x}"`, `id='${x}'`, `id = '${x}'`, `.id = "${x}"`].some(ada)) return true; const m = x.match(/^[a-z]+([A-Z]\w*)$/); return !!m && ada(`idp('${m[1]}')`); };
const unta = n => n.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const dataAda = (n, v) => {
  if (!ada('data-' + n)) return false; if (v === undefined) return true;
  if (ada(`data-${n}="${v}"`)) return true;
  /* nilai yang diisi oleh templat atau melalui dataset: nilainya mesti wujud sebagai rentetan atau nombor dalam kod */
  const dibina = ada(`data-${n}="\${`) || ada(`dataset.${unta(n)} = `) || ada(`dataset.${unta(n)}=`);
  return dibina && (/^\d+$/.test(v) || ada(`'${v}'`) || ada(`"${v}"`) || ada(`${v}:`));
};
const kelasAda = k => new RegExp('(^|[^\\w-])' + k.replace(/[-]/g, '\\-') + '([^\\w-]|$)').test(sumber);
let bilPemilih = 0;
const sudah = new Set();
for (const { p, di } of pemilih) {
  if (sudah.has(p)) continue; sudah.add(p); bilPemilih++;
  for (const m of p.matchAll(/#([A-Za-z][\w-]*)/g)) if (!idAda(m[1])) gagal.push(`PEMILIH ${di}: id "${m[1]}" tiada dalam kod sumber (${p})`);
  for (const m of p.matchAll(/\[data-([\w-]+)(?:="([^"]*)")?\]/g)) if (!dataAda(m[1], m[2])) gagal.push(`PEMILIH ${di}: atribut data-${m[1]}${m[2] !== undefined ? '="' + m[2] + '"' : ''} tiada dalam kod sumber (${p})`);
  for (const m of p.replace(/\[[^\]]*\]/g, '').matchAll(/\.([A-Za-z][\w-]*)/g)) if (!kelasAda(m[1])) gagal.push(`PEMILIH ${di}: kelas "${m[1]}" tiada dalam kod sumber (${p})`);
}
const paparan = new Set([...sumber.matchAll(/data-view="([\w-]+)"/g)].map(m => m[1]));
for (const l of LALUAN) l.langkah.forEach((s, i) => { if (s.tuju && s.tuju.view && !paparan.has(s.tuju.view)) gagal.push(`PAPARAN ${l.huruf}${i + 1}: "${s.tuju.view}" bukan menu pada reben`); });
PETA.forEach(p => { if (!paparan.has(p.view)) gagal.push(`PETA: "${p.view}" bukan menu pada reben`); });

/* ---------- 3. struktur ---------- */
for (const l of LALUAN) {
  const ids = new Set(); let sebelum = -1;
  l.langkah.forEach((s, i) => {
    const di = l.huruf + (i + 1);
    if (ids.has(s.id)) gagal.push('STRUKTUR ' + di + ': id berulang ' + s.id); ids.add(s.id);
    if (!(s.fasa >= 0 && s.fasa < l.fasa.length)) gagal.push('STRUKTUR ' + di + ': fasa tidak sah');
    if (s.fasa < sebelum) gagal.push('STRUKTUR ' + di + ': fasa tidak menaik'); sebelum = s.fasa;
    for (const k of ['tajuk', 'tujuan', 'hasil']) if (!s[k] || typeof s[k] !== 'string') gagal.push('STRUKTUR ' + di + ': tiada ' + k);
    if (!Array.isArray(s.buat) || !s.buat.length) gagal.push('STRUKTUR ' + di + ': tiada arahan');
    if (!Array.isArray(s.tempat) || !s.tempat.length) gagal.push('STRUKTUR ' + di + ': tiada tempat');
    if (!s.tuju && !s.luar) gagal.push('STRUKTUR ' + di + ': tiada tuju dan bukan langkah di luar sistem');
    if (s.tuju && !(s.tuju.sorot && s.tuju.sorot.length)) gagal.push('STRUKTUR ' + di + ': tuju tanpa sorot');
  });
  l.fasa.forEach((f, fi) => { if (!l.langkah.some(s => s.fasa === fi)) gagal.push('STRUKTUR ' + l.huruf + ': fasa ' + (fi + 1) + ' tanpa langkah'); });
}
if (/[\u2013\u2014\u2015]/.test(JSON.stringify([LALUAN, PETA, KEPALA]))) gagal.push('STRUKTUR: sempang panjang ditemui dalam data');

gagal.forEach(g => console.log(g));
console.log(`Label: ${label.size} (sepadan tepat ${tepat}, sepadan bahagian tetap ${tetap}) | Pemilih: ${bilPemilih} | Langkah: ${LALUAN.map(l => l.huruf + ' ' + l.langkah.length).join(', ')} | Peta ${PETA.length} | Bar atas ${KEPALA.length}`);
console.log(gagal.length ? `GAGAL: ${gagal.length} perkara` : 'LULUS');
process.exit(gagal.length ? 1 : 0);
