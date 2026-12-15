/* Bina Bab (v1.55.0; Bab 4 dan tesis rujukan sejak v1.56.0): peta subtopik, pengelasan seksyen buku nota, sempadan dan templat ayat bagi
   Bab 1 hingga Bab 5.
   Setiap seksyen diberi satu "kunci" yang menyatakan fungsinya (contoh: b1.latar, b2.definisi:x, b5.laluan:x>y). Peta bab yang dijana daripada
   Teras dan seksyen sebenar dalam buku nota dipadankan melalui kunci itu, bukan melalui tajuk, supaya tajuk boleh berbeza tanpa memutuskan
   padanan. Bagi setiap kunci, panduan() mengembalikan empat perkara:
     fungsi   : kerja seksyen itu dalam satu ayat;
     masuk    : perkara yang wajar ada;
     jangan   : perkara yang bukan milik seksyen itu, berserta tempat yang betul (inilah "sempadan");
     gerakan  : rangka perenggan berserta ayat draf yang dibina daripada Teras, dengan slot [ISI: ...] dan [RUJUKAN DIPERLUKAN: ...].
   Seni bina ayat mengikut DNA penulisan Prof Dr: corong deduktif dalam Latar Belakang, tiga kitaran jurang dalam Pernyataan Masalah,
   tujuh gerakan dalam seksyen teori, dan "mereka berkata, saya berkata" dalam definisi serta perbincangan dapatan. */
import { isi, ruj, tajukHuruf, awal, senaraiDan, bilangan, urutan, ribu, stat, nilaiP, nrm, tanpaKurung, model, ktx, hubung, sebutan, namaSem, jajaran, julatLabel,
  bajetBab, agihBajet, agihPerenggan, statusPatah, senaraiK, ayatK, sitasiKurungan, ujiKesatuan, tipologiZhao, semakPerantara, JENIS_PENGANTARAAN, PERANAN, kiraSlot } from './bina-data.js';
import { pasangRujukan, beratRujukan, liputan, teksRujukan } from './bina-rujukan.js';

export const BAB_BINA = [1, 2, 3, 4, 5];
export const NAMA_BAB = { 1: 'Pengenalan', 2: 'Sorotan Literatur', 3: 'Metodologi', 4: 'Dapatan Kajian', 5: 'Perbincangan dan Kesimpulan' };
const kes = n => (n === 2 ? 'kedua-dua' : n === 3 ? 'ketiga-tiga' : n === 4 ? 'keempat-empat' : 'kesemua');
const ringkas = v => (v.ringkas || v.nama);
const sumberPu = v => (v.sumber ? ' (' + v.sumber.replace(/\s+dan\s+/g, ' & ') + ')' : ' ' + ruj('sumber kerangka ' + v.nama));
const kerangkaPu = v => (v.kerangka ? v.kerangka + sumberPu(v) : isi('kerangka atau model yang menjadi asas pengukuran ' + v.nama));
const dimTeks = v => (v.dimensi.length ? senaraiDan(v.dimensi.map(x => x.toLowerCase())) : isi('senarai ' + (v.unit || 'dimensi') + ' ' + v.nama));
const bilDim = v => (v.dimensi.length ? bilangan(v.dimensi.length) + ' ' + (v.unit || 'dimensi') : isi('bilangan') + ' ' + (v.unit || 'dimensi'));
const jumlahItem = m => { const a = m.pu.map(v => parseInt(v.item, 10)); return a.every(Number.isFinite) && a.length ? String(a.reduce((x, y) => x + y, 0)) : ''; };
/* Ayat susunan bab: tajuk aras 1 sebenar, tanpa seksyen pembuka dan penutup. */
function susunan(ctx) {
  const a = (ctx.aras1 || []).slice(); if (a.length && /^(pendahuluan|pengenalan)$/i.test(a[0].trim())) a.shift();
  let tutup = ''; if (a.length && /^(rumusan|kesimpulan|rumusan bab|penutup)$/i.test(a[a.length - 1].trim())) tutup = a.pop();
  if (!a.length) return `Bab ini disusun mengikut ${isi('senarai subtopik utama mengikut urutan')}.`;
  /* Jika mana-mana tajuk sudah mengandungi "dan", kata hubung terakhir ditukar kepada "serta" supaya senarai tidak berbunyi "A dan B dan C". */
  const hubungAkhir = a.some(x => / dan /i.test(x)) ? 'serta' : 'dan';
  return `Bab ini mengandungi ${bilangan(a.length)} subtopik utama, iaitu ${senaraiDan(a, hubungAkhir)}.` + (tutup ? ` Bab ini diakhiri dengan ${tutup.toLowerCase()}.` : '');
}
const sebutSemua = (m, sb) => senaraiDan(m.X.concat([m.M, m.Y]).filter(Boolean).map(sb));

/* ================= peta bab (senarai subtopik yang dijana daripada Teras) ================= */
export function petaBab(t, n) {
  const m = model(t); const out = []; if (!m.ok) return out;
  const E = (kunci, aras, tajuk, wajib) => out.push({ kunci, aras, tajuk, wajib: wajib !== false });
  const hb = hubung(t), g = t.gaya || {}, kp = t.kumpulan || {};
  const xmy = m.X.concat([m.M, m.Y]).filter(Boolean);
  if (n === 1) {
    E('b1.pendahuluan', 1, 'Pendahuluan'); E('b1.latar', 1, 'Latar Belakang Kajian'); E('b1.masalah', 1, 'Pernyataan Masalah'); E('b1.tujuan', 1, 'Tujuan Kajian'); E('b1.objektif', 1, 'Objektif Kajian');
    if (g.gabungSoalan !== false) E('b1.soalanhipotesis', 1, 'Soalan dan Hipotesis Kajian'); else { E('b1.soalan', 1, 'Soalan Kajian'); E('b1.hipotesis', 1, 'Hipotesis Kajian'); }
    E('b1.kteori', 1, 'Kerangka Teoretikal Kajian'); E('b1.kkonsep', 1, 'Kerangka Konseptual Kajian'); E('b1.defop', 1, 'Definisi Operasional');
    xmy.forEach(v => { E('b1.defop.pu:' + v.id, 2, tajukHuruf(v.nama)); v.dimensi.forEach(dm => E('b1.defop.dim:' + v.id + ':' + nrm(dm), 3, dm)); });
    E('b1.batasan', 1, 'Batasan Kajian'); E('b1.kepentingan', 1, 'Kepentingan Kajian'); E('b1.rumusan', 1, 'Rumusan');
  } else if (n === 2) {
    E('b2.pendahuluan', 1, 'Pendahuluan');
    (t.konteksBab2 || []).forEach(tj => E('b2.konteks:' + nrm(tj), 1, tj));
    m.urut.forEach(v => {
      const r = tajukHuruf(ringkas(v));
      E('b2.konsep:' + v.id, 1, tajukHuruf(v.nama)); E('b2.definisi:' + v.id, 1, 'Definisi ' + r); E('b2.model:' + v.id, 1, (v.kataModel || 'Model') + ' ' + r);
      const kr = nrm(v.kerangka); let diBawahModel = false;
      v.model.forEach(md => { const nm = nrm(tanpaKurung(md)); const pilih = !!kr && (nm === kr || nm.includes(kr) || kr.includes(nm)); E('b2.modelitem:' + v.id + ':' + nm, 2, md, false); out[out.length - 1].pilih = pilih; if (pilih && !diBawahModel) { diBawahModel = true; v.dimensi.forEach(dm => E('b2.dimensi:' + v.id + ':' + nrm(dm), 3, dm)); } });
      if (v.model.length >= 2) E('b2.banding:' + v.id, 1, 'Perbandingan ' + (v.kataModel || 'Model') + ' ' + r);
      if (!diBawahModel && v.dimensi.length) { E('b2.dimensiinduk:' + v.id, 1, 'Dimensi ' + tajukHuruf(v.nama), false); v.dimensi.forEach(dm => E('b2.dimensi:' + v.id + ':' + nrm(dm), 2, dm)); }
    });
    (t.teori || []).filter(x => (x.nama || '').trim()).forEach(x => E('b2.teori:' + nrm(x.nama), 1, x.nama));
    E('b2.kajianlepas', 1, 'Kajian-kajian Lepas');
    m.urut.forEach(v => E('b2.kl:' + v.id, 2, 'Kajian Lepas ' + tajukHuruf(v.nama)));
    const lg = m.laluan.filter(l => l.jenis === 'langsung'); const ke = id => lg.filter(l => l.ke.id === id);
    (m.M ? ke(m.M.id).concat(lg.filter(l => l.dari.id === m.M.id), lg.filter(l => l.ke.id === m.Y.id && l.dari.id !== m.M.id)) : lg).forEach(l => E('b2.hubungan:' + l.k, 2, `Hubungan antara ${tajukHuruf(ringkas(l.dari))} dengan ${tajukHuruf(ringkas(l.ke))}`));
    if (m.M) E('b2.perantara:' + m.M.id, 2, tajukHuruf(ringkas(m.M)) + ' sebagai Perantara');
    if (kp.ada) E('b2.kumpulan', 2, 'Perbezaan Berdasarkan ' + tajukHuruf(kp.asas || 'Kumpulan'), false);
    E('b2.rumusan', 1, 'Rumusan');
  } else if (n === 3) {
    E('b3.pendahuluan', 1, 'Pendahuluan'); E('b3.reka', 1, 'Reka Bentuk Kajian'); E('b3.falsafah', 2, 'Falsafah dan Pendekatan Kajian'); E('b3.strategi', 2, 'Pendekatan Metodologi dan Strategi Kajian');
    E('b3.popsampel', 1, 'Populasi dan Sampel Kajian'); E('b3.populasi', 2, 'Populasi Kajian'); E('b3.saiz', 2, 'Saiz Sampel Kajian'); E('b3.pensampelan', 2, 'Kaedah Persampelan');
    E('b3.instrumen', 1, 'Instrumen Kajian'); E('b3.bina', 2, 'Pembangunan Instrumen Kajian'); E('b3.item', 2, 'Penjanaan Item dan Spesifikasi Instrumen'); E('b3.kesahan', 2, 'Kesahan Instrumen Kajian'); E('b3.kebolehpercayaan', 2, 'Kebolehpercayaan Instrumen Kajian'); E('b3.kejelasan', 2, 'Kejelasan Item Kajian', false); E('b3.rintis', 2, 'Kajian Rintis');
    E('b3.prosedur', 1, 'Prosedur Pengumpulan Data'); E('b3.analisis', 1, 'Kaedah Analisis Data'); E('b3.awal', 2, 'Penyediaan dan Pemeriksaan Awal Data'); E('b3.deskriptif', 2, 'Analisis Statistik Deskriptif'); E('b3.inferensi', 2, 'Analisis Statistik Inferensi');
    E('b3.cfa', 3, 'Analisis Faktor Pengesahan (CFA)'); E('b3.kesahankonstruk', 3, 'Penilaian Kesahan dan Kebolehpercayaan Konstruk'); E('b3.laluan', 3, 'Analisis Laluan dan Penilaian Model Struktur');
    if (m.M) E('b3.perantara', 3, 'Analisis Kesan Perantara');
    if (kp.ada) E('b3.kumpulan', 3, 'Analisis Perbandingan Kumpulan', false);
    E('b3.jadual', 2, 'Rumusan Soalan Kajian, Hipotesis dan Analisis Data'); E('b3.etika', 1, 'Pertimbangan Etika'); E('b3.rumusan', 1, 'Rumusan');
  } else if (n === 4) {
    E('b4.pendahuluan', 1, 'Pendahuluan'); E('b4.sedia', 1, 'Penyediaan dan Pemeriksaan Data'); E('b4.demografi', 1, 'Profil Demografi Responden');
    if (g.tahap !== false) { E('b4.tahap', 1, 'Analisis Deskriptif Pemboleh Ubah Kajian'); xmy.forEach(v => E('b4.tahappu:' + v.id, 2, 'Tahap ' + tajukHuruf(v.nama))); }
    E('b4.ukur', 1, 'Penilaian Model Pengukuran'); xmy.forEach(v => E('b4.cfa:' + v.id, 2, 'Model Pengukuran ' + tajukHuruf(v.nama)));
    E('b4.gabung', 1, 'Model Pengukuran Gabungan', false); E('b4.sem', 1, 'Penilaian Model Struktur');
    if (m.M) E('b4.perantara', 1, 'Pengujian Kesan Perantara');
    if (kp.ada) E('b4.kumpulan', 1, 'Perbandingan Berdasarkan ' + tajukHuruf(kp.asas || 'Kumpulan'));
    E('b4.rumusanhipotesis', 1, 'Rumusan Ujian Hipotesis dan Dapatan Kajian'); E('b4.rumusan', 1, 'Rumusan');
  } else if (n === 5) {
    E('b5.pendahuluan', 1, 'Pendahuluan'); E('b5.ringkasan', 1, 'Ringkasan Kajian'); E('b5.bincang', 1, 'Perbincangan Dapatan Kajian');
    if (g.tahap !== false) E('b5.tahap', 2, 'Tahap ' + senaraiDan(xmy.map(v => tajukHuruf(v.nama))));
    m.laluan.filter(l => l.jenis === 'langsung').forEach(l => E('b5.laluan:' + l.k, 2, tajukHuruf(hb.frasa(l.dari.nama, l.ke.nama))));
    if (m.M) E('b5.perantara:' + m.M.id, 2, tajukHuruf(m.M.nama) + ' sebagai Perantara');
    if (kp.ada) E('b5.kumpulan', 2, 'Perbandingan Berdasarkan ' + tajukHuruf(kp.asas || 'Kumpulan'));
    E('b5.implikasi', 1, 'Implikasi Kajian'); E('b5.iteori', 2, 'Implikasi Teori'); E('b5.iamalan', 2, 'Implikasi Amalan'); E('b5.idasar', 2, 'Implikasi Dasar');
    E('b5.batasan', 1, 'Batasan Kajian'); E('b5.cadangan', 1, 'Cadangan Kajian Lanjutan'); E('b5.kesimpulan', 1, 'Kesimpulan');
  }
  return out;
}
/* Kunci peta yang dianggap wujud apabila gabungan kunci lain wujud (soalan dan hipotesis boleh digabung atau diasingkan). */
export const SETARA = { 'b1.soalanhipotesis': [['b1.soalan', 'b1.hipotesis']], 'b1.soalan': [['b1.soalanhipotesis']], 'b1.hipotesis': [['b1.soalanhipotesis']] };

/* ================= pengelasan seksyen buku nota ================= */
const TETAP = {
  1: [['b1.pendahuluan', 'pendahuluan|pengenalan'], ['b1.latar', 'latar belakang kajian|latar belakang|latar belakang masalah'], ['b1.masalah', 'pernyataan masalah|penyataan masalah|pernyataan masalah kajian|permasalahan kajian'], ['b1.tujuan', 'tujuan kajian'], ['b1.objektif', 'objektif kajian'],
    ['b1.soalanhipotesis', 'soalan dan hipotesis kajian|persoalan dan hipotesis kajian'], ['b1.soalan', 'soalan kajian|persoalan kajian'], ['b1.hipotesis', 'hipotesis kajian'], ['b1.kteori', 'kerangka teoretikal kajian|kerangka teoretikal|kerangka teori kajian|kerangka teori|kerangka teoritikal kajian'],
    ['b1.kkonsep', 'kerangka konseptual kajian|kerangka konseptual|kerangka konsep kajian'], ['b1.defop', 'definisi operasional|definisi istilah|definisi operasi'], ['b1.batasan', 'batasan kajian|limitasi kajian|skop dan batasan kajian|skop kajian'], ['b1.kepentingan', 'kepentingan kajian|signifikan kajian'], ['b1.rumusan', 'rumusan|rumusan bab|kesimpulan']],
  2: [['b2.pendahuluan', 'pendahuluan|pengenalan'], ['b2.kajianlepas', 'kajian kajian lepas|kajian lepas|sorotan kajian lepas'], ['b2.rumusan', 'rumusan|rumusan bab|kesimpulan']],
  3: [['b3.pendahuluan', 'pendahuluan|pengenalan'], ['b3.reka', 'reka bentuk kajian'], ['b3.falsafah', 'falsafah dan pendekatan kajian|falsafah kajian|paradigma kajian'], ['b3.strategi', 'pendekatan metodologi dan strategi kajian|pendekatan kajian|strategi kajian'],
    ['b3.popsampel', 'populasi dan sampel kajian|populasi dan sampel|populasi dan persampelan|populasi dan pensampelan'], ['b3.populasi', 'populasi kajian|populasi'], ['b3.saiz', 'saiz sampel kajian|saiz sampel|penentuan saiz sampel'], ['b3.pensampelan', 'kaedah pensampelan|kaedah persampelan|teknik persampelan|teknik pensampelan|prosedur persampelan'],
    ['b3.instrumen', 'instrumen kajian|instrumen'], ['b3.bina', 'pembangunan instrumen kajian|pembangunan instrumen|pembinaan instrumen'], ['b3.item', 'penjanaan item dan spesifikasi instrumen|spesifikasi instrumen|penjanaan item'], ['b3.kesahan', 'kesahan instrumen kajian|kesahan instrumen|kesahan'],
    ['b3.kebolehpercayaan', 'kebolehpercayaan instrumen kajian|kebolehpercayaan instrumen|kebolehpercayaan'], ['b3.kejelasan', 'kejelasan item kajian|kejelasan item'], ['b3.rintis', 'kajian rintis'], ['b3.prosedur', 'prosedur pengumpulan data|prosedur kajian|pengumpulan data'],
    ['b3.analisis', 'kaedah analisis data|analisis data|prosedur analisis data'], ['b3.awal', 'penyediaan dan pemeriksaan awal data|pemeriksaan awal data|penyaringan data|penyediaan data'], ['b3.deskriptif', 'analisis statistik deskriptif|analisis deskriptif'], ['b3.inferensi', 'analisis statistik inferensi|analisis inferensi'],
    ['b3.cfa', 'analisis faktor pengesahan cfa|analisis faktor pengesahan'], ['b3.kesahankonstruk', 'penilaian kesahan dan kebolehpercayaan konstruk|kesahan dan kebolehpercayaan konstruk'], ['b3.laluan', 'analisis laluan dan penilaian model berstruktur|analisis laluan dan penilaian model struktur|penilaian model struktur|penilaian model berstruktur'],
    ['b3.perantara', 'analisis kesan perantara|analisis pengantaraan|analisis kesan pengantaraan'], ['b3.kumpulan', 'analisis perbandingan kumpulan|analisis pelbagai kumpulan'], ['b3.jadual', 'rumusan persoalan kajian hipotesis dan analisis data|rumusan soalan kajian hipotesis dan analisis data'],
    ['b3.etika', 'pertimbangan etika|etika kajian|etika penyelidikan'], ['b3.rumusan', 'rumusan|rumusan bab|kesimpulan']],
  4: [['b4.pendahuluan', 'pendahuluan|pengenalan'], ['b4.sedia', 'penyediaan dan pemeriksaan data|penyediaan data|pemeriksaan data|penyaringan data|penyediaan dan penyaringan data'],
    ['b4.demografi', 'profil demografi responden|profil responden dan kadar pulangan|profil responden|ciri ciri demografi|demografi responden|latar belakang responden|maklumat demografi responden'],
    ['b4.tahap', 'analisis deskriptif pemboleh ubah kajian|analisis deskriptif|tahap pemboleh ubah kajian'], ['b4.ukur', 'penilaian model pengukuran|model pengukuran|pengesahan model pengukuran|prosedur pengesahan model pengukuran'],
    ['b4.gabung', 'model pengukuran gabungan|penilaian model pengukuran gabungan|analisis faktor pengesahan gabungan'], ['b4.sem', 'penilaian model struktur|penilaian model berstruktur|model struktur|model berstruktur|penilaian model persamaan berstruktur'],
    ['b4.langsung', 'pengujian hipotesis kesan langsung|pengujian kesan langsung|kesan langsung'], ['b4.perantara', 'pengujian kesan perantara|ujian perantara|analisis kesan perantara|pengujian kesan pengantaraan|analisis pengantaraan'],
    ['b4.rumusanhipotesis', 'rumusan ujian hipotesis dan dapatan kajian|rumusan dapatan mengikut soalan kajian|rumusan ujian hipotesis|rumusan pengujian hipotesis|rumusan dapatan kajian'], ['b4.rumusan', 'rumusan|rumusan bab|kesimpulan']],
  5: [['b5.pendahuluan', 'pendahuluan|pengenalan'], ['b5.ringkasan', 'ringkasan kajian|rumusan kajian'], ['b5.bincang', 'perbincangan dapatan kajian|perbincangan dapatan|perbincangan'], ['b5.implikasi', 'implikasi kajian|implikasi'], ['b5.iteori', 'implikasi teori|implikasi teoretikal|implikasi kepada teori'],
    ['b5.iamalan', 'implikasi amalan|implikasi praktikal|implikasi kepada amalan'], ['b5.idasar', 'implikasi dasar|implikasi kepada dasar'], ['b5.batasan', 'batasan kajian|limitasi kajian'], ['b5.cadangan', 'cadangan kajian lanjutan|cadangan kajian akan datang|cadangan'], ['b5.kesimpulan', 'kesimpulan|rumusan|penutup']]
};
const PETA_TETAP = {}; Object.keys(TETAP).forEach(n => { const mp = new Map(); TETAP[n].forEach(([k, s]) => s.split('|').forEach(x => mp.set(x, k))); PETA_TETAP[n] = mp; });
/* Kata kunci bagi tajuk Bab 3 yang tidak sepadan tepat dengan senarai di atas (tajuk yang disunting sendiri). */
const KUNCI_BAB3 = [[/rintis/, 'b3.rintis'], [/etika/, 'b3.etika'], [/saiz sampel/, 'b3.saiz'], [/p[er]n?sampelan/, 'b3.pensampelan'], [/populasi/, 'b3.populasi'], [/kebolehpercayaan/, 'b3.kebolehpercayaan'], [/kesahan/, 'b3.kesahan'], [/pengumpulan data/, 'b3.prosedur'], [/deskriptif/, 'b3.deskriptif'], [/faktor pengesahan/, 'b3.cfa'], [/perantara|pengantara/, 'b3.perantara'], [/falsafah|paradigma/, 'b3.falsafah'], [/reka bentuk/, 'b3.reka']];
const namaPu = v => Array.from(new Set([nrm(v.nama), nrm(v.ringkas), nrm(v.sing)].filter(x => x.length >= 2)));
/* Pemboleh ubah yang disebut dalam tajuk, mengikut urutan kemunculan; nama terpanjang dipadankan dahulu supaya nama pendek tidak mencuri padanan. */
export function puDalam(m, tajuk) {
  const s = ' ' + nrm(tajuk) + ' '; const guna = []; const jumpa = [];
  const calon = []; m.pu.forEach(v => namaPu(v).forEach(nm => calon.push({ v, nm }))); calon.sort((a, b) => b.nm.length - a.nm.length);
  calon.forEach(({ v, nm }) => { let dari = 0; for (;;) { const i = s.indexOf(' ' + nm + ' ', dari); if (i < 0) break; const a = i + 1, b = a + nm.length; if (!guna.some(r => a < r[1] && b > r[0])) { guna.push([a, b]); jumpa.push({ v, i: a }); } dari = i + 1; } });
  jumpa.sort((a, b) => a.i - b.i); const out = []; jumpa.forEach(j => { if (!out.includes(j.v)) out.push(j.v); }); return out;
}
/* Perkataan yang hanya dimiliki satu pemboleh ubah ("kepimpinan", "pengetahuan"): digunakan bagi subtopik sokongan yang tidak menyebut nama penuh. */
function puKhas(m, tajuk) {
  const milik = new Map(); m.pu.forEach(v => new Set((nrm(v.nama) + ' ' + nrm(v.ringkas)).split(' ').filter(w => w.length >= 5)).forEach(w => { milik.set(w, milik.has(w) ? null : v); }));
  const kira = new Map(); nrm(tajuk).split(' ').forEach(w => { const v = milik.get(w); if (v) kira.set(v, (kira.get(v) || 0) + 1); });
  let terbaik = null, seri = false; kira.forEach((c, v) => { if (!terbaik || c > kira.get(terbaik)) { terbaik = v; seri = false; } else if (c === kira.get(terbaik)) seri = true; });
  return seri ? null : terbaik;
}
function serupa(a, b) {
  const A = Array.from(new Set(a.split(' ').filter(Boolean))), B = Array.from(new Set(b.split(' ').filter(Boolean))); if (!A.length || !B.length) return 0; let s = 0;
  A.forEach(x => { if (B.includes(x)) s += 1; else if (x.length > 5 && B.some(y => y.length > 5 && y.slice(0, 6) === x.slice(0, 6))) s += 0.8; });
  return s / Math.max(A.length, B.length);
}
/* Dimensi yang sepadan dengan tajuk: padanan tepat dahulu (mengutamakan pemboleh ubah induk), kemudian padanan hampir di bawah induk yang sama. */
function cariDimensi(m, tk, ibuPu, hampir) {
  const tepat = []; m.pu.forEach(v => v.dimensi.forEach(dm => { if (nrm(dm) === tk) tepat.push({ v, dm, nd: nrm(dm), tepat: true }); }));
  if (tepat.length) return tepat.find(x => ibuPu && x.v === ibuPu) || tepat[0];
  if (!hampir || !ibuPu) return null;
  let terbaik = null; ibuPu.dimensi.forEach(dm => { const sk = serupa(tk, nrm(dm)); if (sk >= 0.6 && (!terbaik || sk > terbaik.sk)) terbaik = { v: ibuPu, dm, nd: nrm(dm), tepat: false, sk }; });
  return terbaik;
}
function cariLaluan(m, a, b) { const l = m.laluan.find(x => x.jenis === 'langsung' && ((x.dari === a && x.ke === b) || (x.dari === b && x.ke === a))); return l ? l.k : a.id + '>' + b.id; }
const jenisKunci = kunci => String(kunci || '').split(':')[0];

const KELAS = {
  1(t, m, s, c) {
    const tj = nrm(s.tajuk), tk = nrm(tanpaKurung(s.tajuk)); const T = PETA_TETAP[1].get(tj) || PETA_TETAP[1].get(tk); if (T) return { kunci: T };
    const bawahDefop = c.induk.some(x => x && jenisKunci(x.kunci).startsWith('b1.defop'));
    if (bawahDefop) {
      const ibuPu = c.ibu && c.ibu.pu ? m.cari(c.ibu.pu) : null;
      const dm = cariDimensi(m, tk, ibuPu, true);
      if (dm && dm.tepat) return { kunci: 'b1.defop.dim:' + dm.v.id + ':' + dm.nd, pu: dm.v.id };
      const v = puDalam(m, s.tajuk)[0]; if (v) return { kunci: 'b1.defop.pu:' + v.id, pu: v.id };
      if (dm) return { kunci: 'b1.defop.dim:' + dm.v.id + ':' + dm.nd, pu: dm.v.id, nota: [`Label "${s.tajuk}" berbeza daripada label dalam Teras ("${dm.dm}"). Seragamkan label ${dm.v.unit || 'dimensi'} ini di semua bab.`] };
      return { kunci: 'b1.defop.istilah:' + tk, pu: ibuPu ? ibuPu.id : null };
    }
    return { kunci: 'b1.lain:' + tk };
  },
  2(t, m, s, c) {
    const tj = nrm(s.tajuk), tk = nrm(tanpaKurung(s.tajuk)); const ibu = c.ibu; const T = PETA_TETAP[2].get(tj) || PETA_TETAP[2].get(tk); if (T) return { kunci: T };
    const teori = (t.teori || []).find(x => (x.nama || '').trim() && tk.includes(nrm(x.nama)));
    if (teori) return { kunci: 'b2.teori:' + nrm(teori.nama) };
    if (/^teori /.test(tk + ' ')) return { kunci: 'b2.teori:' + tk };
    const pus = puDalam(m, s.tajuk); const v0 = pus[0] || null; const ibuPu = ibu && ibu.pu ? m.cari(ibu.pu) : null; const ibuJ = ibu ? jenisKunci(ibu.kunci) : '';
    if (/^kajian lepas /.test(tk) && v0) return { kunci: 'b2.kl:' + v0.id, pu: v0.id };
    if (/(^| )(perantara|pengantara|mediator)( |$)/.test(tk) && (m.M || v0)) { const md = m.M || v0; return { kunci: 'b2.perantara:' + md.id, pu: md.id }; }
    if (pus.length >= 2) return { kunci: 'b2.hubungan:' + cariLaluan(m, pus[0], pus[1]) };
    if (/^definisi /.test(tk) && v0) return { kunci: 'b2.definisi:' + v0.id, pu: v0.id };
    if (/^perbandingan /.test(tk) && v0) return { kunci: 'b2.banding:' + v0.id, pu: v0.id };
    if (/^dimensi /.test(tk) && v0) return { kunci: 'b2.dimensiinduk:' + v0.id, pu: v0.id };
    if (/^(perbezaan|perbandingan) berdasarkan /.test(tk)) return { kunci: 'b2.kumpulan' };
    const bawahModel = ['b2.model', 'b2.modelitem', 'b2.dimensiinduk'].includes(ibuJ);
    const dm = cariDimensi(m, tk, ibuPu, bawahModel);
    if (dm && dm.tepat) return { kunci: 'b2.dimensi:' + dm.v.id + ':' + dm.nd, pu: dm.v.id };
    if (dm) return { kunci: 'b2.dimensi:' + dm.v.id + ':' + dm.nd, pu: dm.v.id, nota: [`Label "${s.tajuk}" berbeza daripada label dalam Teras ("${dm.dm}"). Seragamkan label ${dm.v.unit || 'dimensi'} ini di semua bab.`] };
    if (ibuJ === 'b2.model' && ibuPu) { const kr = nrm(ibuPu.kerangka); return { kunci: 'b2.modelitem:' + ibuPu.id + ':' + tk, pu: ibuPu.id, pilih: !!kr && (tk === kr || tk.includes(kr) || kr.includes(tk)) }; }
    if (ibuJ === 'b2.modelitem' && ibuPu) return { kunci: 'b2.komponen:' + ibuPu.id + ':' + tk, pu: ibuPu.id };
    if (/^perkembangan /.test(tk) && v0) return { kunci: 'b2.perkembangan:' + v0.id, pu: v0.id };
    if (/^kepentingan /.test(tk) && v0) return { kunci: 'b2.kepentingan:' + v0.id, pu: v0.id };
    if (/ dalam konteks /.test(tk) && v0) return { kunci: 'b2.konteksPu:' + v0.id + ':' + tk, pu: v0.id };
    if (/^(model|kerangka|standard|skala|instrumen|taksonomi) /.test(tk) && v0) return { kunci: 'b2.model:' + v0.id, pu: v0.id };
    if (v0 && namaPu(v0).includes(tk)) return { kunci: 'b2.konsep:' + v0.id, pu: v0.id };
    if ((t.konteksBab2 || []).some(x => nrm(x) === tj || nrm(tanpaKurung(x)) === tk)) return { kunci: 'b2.konteks:' + tj };
    const vk = v0 || puKhas(m, s.tajuk) || (c.aras > 1 ? ibuPu : null);
    if (vk) return { kunci: 'b2.sokongan:' + vk.id + ':' + tk, pu: vk.id };
    if (c.aras > 1 && ibuJ === 'b2.konteks') return { kunci: 'b2.konteks:' + tj };
    if (!c.nampakPu) return { kunci: 'b2.konteks:' + tj };
    return { kunci: 'b2.lain:' + tk };
  },
  3(t, m, s) {
    const tj = nrm(s.tajuk), tk = nrm(tanpaKurung(s.tajuk)); const T = PETA_TETAP[3].get(tj) || PETA_TETAP[3].get(tk); if (T) return { kunci: T };
    const k = KUNCI_BAB3.find(([rx]) => rx.test(tk)); if (k) return { kunci: k[1] };
    return { kunci: 'b3.lain:' + tk };
  },
  /* Bab 4: seksyen di bawah Penilaian Model Pengukuran dikelaskan mengikut konstruk (b4.cfa) jika tajuknya menyebut satu pemboleh ubah, atau
     mengikut jenis ujian (b4.ukuritem) jika tidak; subseksyen sesuatu konstruk menjadi b4.cfaitem. */
  4(t, m, s, c) {
    const tj = nrm(s.tajuk), tk = nrm(tanpaKurung(s.tajuk)); const T = PETA_TETAP[4].get(tj) || PETA_TETAP[4].get(tk); if (T) return { kunci: T };
    const ibu = c.ibu; const ibuJ = ibu ? jenisKunci(ibu.kunci) : ''; const pus = puDalam(m, s.tajuk); const v0 = pus.length === 1 ? pus[0] : null;
    if (/^tahap /.test(tk)) return v0 ? { kunci: 'b4.tahappu:' + v0.id, pu: v0.id } : { kunci: 'b4.tahap' };
    if (/(^| )(perantara|pengantara|pengantaraan|mediator)( |$)/.test(tk)) return { kunci: 'b4.perantara' };
    if (/^(perbandingan|perbezaan) /.test(tk)) return { kunci: 'b4.kumpulan' };
    if ((ibuJ === 'b4.cfa' || ibuJ === 'b4.cfaitem') && ibu.pu) return { kunci: 'b4.cfaitem:' + ibu.pu + ':' + tk, pu: ibu.pu };
    if (/gabungan|pooled/.test(tk)) return { kunci: 'b4.gabung' };
    if (/kesan langsung/.test(tk)) return { kunci: 'b4.langsung' };
    if (/demografi|profil responden/.test(tk)) return { kunci: 'b4.demografi' };
    if (ibuJ === 'b4.sedia' || ibuJ === 'b4.sediaitem') return { kunci: 'b4.sediaitem:' + tk };
    if (ibuJ === 'b4.sem' || ibuJ === 'b4.semitem') return { kunci: 'b4.semitem:' + tk };
    if (ibuJ === 'b4.ukur' || ibuJ === 'b4.ukuritem') return v0 && ibuJ === 'b4.ukur' ? { kunci: 'b4.cfa:' + v0.id, pu: v0.id } : { kunci: 'b4.ukuritem:' + tk };
    if (v0 && /model pengukuran|pengesahan|kesahan|faktor/.test(tk)) return { kunci: 'b4.cfa:' + v0.id, pu: v0.id };
    if (/model (ber)?struktur|persamaan berstruktur/.test(tk)) return { kunci: 'b4.sem' };
    if (/model pengukuran|faktor pengesahan/.test(tk)) return { kunci: 'b4.ukur' };
    return { kunci: 'b4.lain:' + tk };
  },
  5(t, m, s) {
    const tj = nrm(s.tajuk), tk = nrm(tanpaKurung(s.tajuk)); const T = PETA_TETAP[5].get(tj) || PETA_TETAP[5].get(tk); if (T) return { kunci: T };
    if (/^tahap /.test(tk)) return { kunci: 'b5.tahap' };
    if (/(^| )(perantara|pengantara|mediator)( |$)/.test(tk) && m.M) return { kunci: 'b5.perantara:' + m.M.id, pu: m.M.id };
    if (/^(perbandingan|perbezaan) /.test(tk)) return { kunci: 'b5.kumpulan' };
    const pus = puDalam(m, s.tajuk); if (pus.length >= 2) return { kunci: 'b5.laluan:' + cariLaluan(m, pus[0], pus[1]) };
    if (/^implikasi /.test(tk)) return { kunci: /teor/.test(tk) ? 'b5.iteori' : /amalan|prakti/.test(tk) ? 'b5.iamalan' : /dasar|polisi/.test(tk) ? 'b5.idasar' : 'b5.lain:' + tk };
    return { kunci: 'b5.lain:' + tk };
  }
};
/* seksyen: [{ id, tajuk, aras }] mengikut urutan buku nota. Induk terdekat (aras lebih rendah) menentukan pemboleh ubah bagi subseksyen. */
export function kelaskan(t, n, seksyen) {
  const m = model(t); const f = KELAS[n]; const induk = []; let nampakPu = false; const out = [];
  (seksyen || []).forEach(s => {
    const aras = Math.max(1, Math.min(3, s.aras || 1)); let ibu = null; for (let a = aras - 1; a >= 1 && !ibu; a--) ibu = induk[a] || null;
    const r = f && m.ok ? f(t, m, s, { ibu, induk: induk.slice(1, aras), aras, nampakPu }) : { kunci: 'b' + n + '.lain:' + nrm(s.tajuk) };
    const k = Object.assign({ id: s.id, tajuk: s.tajuk, aras, pu: null, nota: [] }, r); k.nota = k.nota || [];
    induk[aras] = k; induk.length = aras + 1; if (k.pu || /^b2\.(hubungan|kajianlepas|teori)/.test(k.kunci)) nampakPu = true;
    out.push(k);
  });
  return out;
}

/* ================= sempadan dan templat ayat ================= */
const P = {};
/* ---------- Bab 1 ---------- */
P['b1.pendahuluan'] = ({ m, k, hb, sb, ctx }) => ({
  label: 'Pembuka bab', berat: 1.5,
  fungsi: 'Membuka bab dengan menyatakan fokus kajian dan susunan bab, dalam satu hingga dua perenggan.',
  masuk: ['Satu ayat yang menamakan pemboleh ubah, responden dan lokasi kajian', 'Satu ayat tentang isu yang mendorong kajian', 'Susunan subtopik bab mengikut urutan sebenar'],
  jangan: [['Data, statistik dan kandungan dasar', 'Latar Belakang Kajian'], ['Hujah jurang kajian', 'Pernyataan Masalah'], ['Definisi konstruk', 'Definisi Operasional']],
  henti: 'Berhenti selepas ayat susunan bab. Pendahuluan yang melebihi dua perenggan lazimnya sudah mengambil kerja Latar Belakang Kajian.',
  gerakan: [
    { label: 'Fokus kajian', ayat: [`Kajian ini meneliti ${hb.frasa(senaraiDan(m.X.map(sb)), sb(m.Y))} dalam kalangan ${k.RK}${m.M ? ', dengan ' + sb(m.M) + ' sebagai perantara' : ''}.`, `Fokus ini berpunca daripada ${isi('satu isu utama dalam konteks kajian, dinyatakan dalam satu ayat')}.`] },
    { label: 'Susunan bab', ayat: [susunan(ctx)] }
  ]
});
P['b1.latar'] = ({ t, m, k, sb }) => {
  const Y = sb(m.Y), kp = t.kumpulan || {}; const n = m.pu.length;
  const konstruk = [`${awal(Y)} bermaksud ${isi('takrif ringkas dalam satu ayat; takrif penuh ditulis dalam Bab 2')} ${ruj('sumber takrif')}.`];
  m.X.forEach(x => konstruk.push(`${awal(sb(x))} pula dilihat sebagai faktor yang membentuk ${m.Y.sing || m.Y.nama} kerana ${isi('satu alasan teori atau empirikal')} ${ruj('dua sumber')}.`));
  if (m.M) konstruk.push(`${awal(sb(m.M))} menjadi saluran yang menghubungkan amalan ${k.pem} dengan ${m.Y.sing || m.Y.nama}, kerana ${isi('satu alasan')} ${ruj('dua sumber')}.`);
  konstruk.push(`Hubungan antara ${kes(n)} konstruk ini dalam konteks ${k.K} menjadi fokus pernyataan masalah yang berikut.`);
  return {
    label: 'Latar belakang', berat: 11,
    fungsi: 'Membawa pembaca daripada isu umum kepada konteks kajian sehingga kepentingan topik jelas, tanpa menghujahkan jurang kajian.',
    masuk: [`Perkembangan semasa di peringkat global yang berkaitan dengan ${m.Y.nama}`, `Dasar dan hala tuju negara, khususnya ${k.dasar}`, `Keadaan semasa dalam konteks ${k.K} berdasarkan laporan atau data rasmi`, 'Pengenalan ringkas setiap konstruk dan kaitan antaranya'],
    jangan: [['Kritikan terhadap kajian lepas satu demi satu', 'Pernyataan Masalah'], ['Definisi panjang, sejarah konsep dan perbandingan model', 'Bab 2'], ['Butiran sampel, instrumen dan analisis', 'Bab 3'], ['Ayat seperti "belum dikaji" atau "masih terhad"', 'Pernyataan Masalah']],
    henti: 'Berhenti apabila pembaca sudah tahu perkara yang dikaji, lokasinya dan sebab topik itu penting sekarang. Jika perenggan mula menyebut kekurangan kajian lepas, perenggan itu milik Pernyataan Masalah.',
    gerakan: [
      { label: 'Corong 1: peringkat global', saham: 2, ayat: [`Pendigitalan pendidikan menjadikan ${Y} keperluan asas supaya teknologi digital benar-benar menyokong pengajaran dan pembelajaran ${ruj('dua sumber antarabangsa, lima tahun terkini')}.`, isi(`satu hingga dua dapatan atau laporan antarabangsa tentang tahap atau keperluan ${m.Y.nama}, dengan angka dan muka surat`), 'Tuntutan di peringkat global ini turut membentuk hala tuju pendidikan negara.'] },
      { label: 'Corong 2: peringkat negara', saham: 2, ayat: [`Di Malaysia, ${k.dasar} menetapkan ${isi('matlamat dasar yang berkaitan dengan ' + m.Y.nama + ', berserta muka surat')} sebagai keutamaan.`, isi('inisiatif, peruntukan atau sasaran rasmi yang berkaitan'), `Pelaksanaan dasar ini bergantung pada kesediaan ${k.res} dan kepimpinan ${k.pem} di peringkat sekolah.`] },
      { label: 'Corong 3: konteks kajian', saham: 2, ayat: [`Dalam konteks ${k.K}, ${isi('data atau laporan rasmi tentang keadaan ' + m.Y.nama + ', dengan angka dan sumber')}.`].concat(kp.ada ? [`Keadaan ini tidak semestinya seragam antara ${k.ins} ${kp.a || isi('kumpulan pertama')} dengan ${k.ins} ${kp.b || isi('kumpulan kedua')} ${ruj('bukti perbezaan, jika ada')}.`] : []) },
      { label: 'Corong 4: konstruk kajian', saham: Math.max(2, n), ayat: konstruk }
    ]
  };
};
P['b1.masalah'] = ({ t, m, k, hb, sb }) => {
  const j = t.jurang || {}; const X = senaraiDan(m.X.map(sb)), Y = sb(m.Y), M = m.M ? sb(m.M) : ''; const xs = senaraiDan(m.X.map(v => v.sing || v.nama)), ys = m.Y.sing || m.Y.nama, ms = m.M ? (m.M.sing || m.M.nama) : '';
  const paksi = m.M ? ms : xs; const semua = senaraiK(t); const peranan = semua.filter(r => r.jenis === 'PERANAN'), lain = semua.filter(r => r.jenis !== 'PERANAN');
  const contoh = jenis => ayatK(t, { jenis }); const k2 = lain.slice(0, 2), k3 = lain.slice(2); const u = ujiKesatuan(t);
  const sitR1 = sitasiKurungan(lain) || ruj('R1: semua kajian yang dikritik di atas');
  const nota = ['Dakwaan J1, J2 dan R2 ialah dakwaan relatif. Sandarkan kepada ulasan atau tulis bukti positif dahulu, dan senaraikan dalam nota semakan.', 'Jurang kaedah, seperti reka bentuk longitudinal, disimpan untuk Cadangan Kajian Lanjutan dalam Bab 5.'];
  return {
    label: 'Pernyataan masalah (tiga kitaran jurang)', berat: 5, tetap: true,
    fungsi: 'Membuktikan bahawa wujud jurang yang khusus dalam literatur, dan bahawa model kajian ini lahir daripada jurang tersebut.',
    masuk: ['Kitaran 1: wilayah, jurang seluruh model dan tujuan awal', 'Kitaran 2: jurang teras, rantaian kritikan, rumusan "sudah dikaji" dan "belum dikaji"', 'Kitaran 3: kritikan peranan pemboleh ubah bebas dan ayat pengisian jurang', 'Sekurang-kurangnya empat kajian empirikal dan satu ulasan, setiap satu meninggalkan satu elemen model'],
    jangan: [['Huraian dasar dan statistik umum', 'Latar Belakang Kajian'], ['Senarai objektif dan soalan kajian', 'Objektif Kajian serta Soalan dan Hipotesis Kajian'], ['Huraian teori', 'Kerangka Teoretikal Kajian'], ['Jurang kaedah', 'Bab 5, Cadangan Kajian Lanjutan'], ['Dakwaan mutlak seperti "tiada kajian"', 'tukar kepada dakwaan relatif seperti "masih terhad"']],
    henti: 'Seksyen ini selesai pada ayat pengisian jurang dan satu ayat tujuan. Uji Kesatuan mesti lulus: setiap elemen model dimiliki sekurang-kurangnya satu kritikan.',
    semak: u, nota,
    gerakan: [
      { label: 'Perenggan 1: wilayah dan jurang seluruh model (W1, W2, W3, J1, T1)', ayat: [
        `${j.pembuka || isi('frasa pembuka wilayah, contohnya Dalam persekitaran yang semakin digital')}, ${k.ins} semakin bergantung pada ${Y} bagi menyokong ${j.fungsi || isi('fungsi utama, contohnya pengajaran dan pembelajaran')} ${ruj('W1: dua sumber, lima tahun terkini')}.`,
        `Pemupukan ${X} menjadi syarat penting bagi ${j.hasil1 || isi('hasil pertama')} dan ${j.hasil2 || isi('hasil kedua')} ${ruj('W2: dua sumber')}.`,
        m.M ? `Kajian terkini menekankan peranan ${xs} dalam memudahkan ${M}, yang seterusnya meningkatkan ${ys} melalui ${j.mek1 || isi('mekanisme pertama')}, ${j.mek2 || isi('mekanisme kedua')} dan ${j.mek3 || isi('mekanisme ketiga')} ${ruj('W3: dua sumber')}.`
          : `Kajian terkini menekankan peranan ${xs} dalam meningkatkan ${ys} melalui ${j.mek1 || isi('mekanisme pertama')} dan ${j.mek2 || isi('mekanisme kedua')} ${ruj('W3: dua sumber')}.`,
        `Namun begitu, hubungan antara ${senaraiDan(m.X.map(v => v.sing || v.nama).concat([ms, ys]).filter(Boolean))} dalam konteks ${k.ins} masih kurang diterokai, khususnya di ${k.neg} ${ruj('J1: satu ulasan atau kluster kajian')}.`,
        `Objektif utama kajian ini ialah meneliti cara ${xs} mempengaruhi ${senaraiDan([ms, ys].filter(Boolean))} dalam kalangan ${k.RK}.`] },
      { label: 'Perenggan 2: jurang teras dan dua kritikan pertama (W4, J2, K)', ayat: [
        `Kajian terkini menunjukkan ${paksi} sebagai pemacu utama ${j.keluarga || isi('keluarga hasil, contohnya hasil kerja warga organisasi')} merentas sektor ${ruj('W4: dua sumber')}.`,
        `Walau bagaimanapun, kajian tentang kesan langsung ${paksi} terhadap ${ys} dalam konteks ${k.K} masih terhad ${ruj('J2: satu ulasan, atau tulis bukti positif dahulu')}.`]
        .concat(k2.length ? k2.map(r => ayatK(t, r)) : [contoh('HASIL'), contoh('KONTEKS')]) },
      { label: 'Perenggan 3: baki kritikan dan rumusan (K, R1, R2, T2)', ayat: (k3.length ? k3.map(r => ayatK(t, r)) : lain.length > 0 ? [] : [contoh('ULASAN')]).concat([
        `Oleh itu, kajian sedia ada lebih tertumpu pada hubungan antara ${isi('A')} dengan ${isi('B')} dalam ${isi('latar yang sudah dikaji')} ${sitR1}.`,
        `Sebaliknya, kesan ${paksi} terhadap ${ys} dalam konteks ${k.K} masih kurang diberi perhatian.`,
        `Sehubungan itu, kajian ini meneliti secara sistematik ${hb.frasa(paksi, ys)} dalam konteks ${k.K} bagi memberikan kefahaman yang lebih jelas tentang ${j.fenomena || isi('fenomena yang hendak difahami')}.`]) },
      { label: 'Perenggan 4: peranan pemboleh ubah bebas dan pengisian jurang (K-PERANAN, I, tujuan)', ayat: (peranan.length ? peranan.map(r => ayatK(t, r)) : [contoh('PERANAN')]).concat([
        `Kajian ini mengisi jurang tersebut dengan meneliti ciri khusus ${k.K} serta menyiasat cara elemen ${xs} membentuk ${m.M ? ms + ' dan, melaluinya, ' + ys : ys}.`,
        `Oleh itu, kajian ini bertujuan menentukan ${hb.frasa(xs, ys)} dalam kalangan ${k.RK}${m.M ? ', serta peranan ' + ms + ' sebagai perantara' : ''}.`]) },
      { label: 'Perenggan 5: kepentingan praktikal (P), boleh dipindahkan ke Kepentingan Kajian', ayat: [
        `Dapatan kajian ini dijangka memberikan panduan praktikal kepada ${k.pem} dan penggubal dasar bagi membangunkan ${xs} yang meningkatkan ${ys}${m.M ? ' melalui ' + ms + ' yang lebih mantap' : ''} ${ruj('P: satu sumber')}.`] }
    ]
  };
};
P['b1.tujuan'] = ({ t, m, k, hb, sb }) => {
  const kp = t.kumpulan || {}; const a = [`Kajian ini bertujuan menentukan ${hb.frasa(senaraiDan(m.X.map(sb)), sb(m.Y))} dalam kalangan ${k.RK}.`];
  if (m.M) a.push(`Kajian ini turut menguji peranan ${sb(m.M)} sebagai perantara dalam hubungan tersebut.`);
  if (kp.ada) a.push(`Selain itu, kajian ini membandingkan ${kes(m.pu.length)} pemboleh ubah tersebut berdasarkan ${kp.asas || isi('asas perbandingan')}.`);
  return {
    label: 'Tujuan umum', berat: 1.2,
    fungsi: 'Menyatakan tujuan umum kajian dalam satu perenggan yang menamakan semua pemboleh ubah, responden dan lokasi.',
    masuk: ['Satu ayat tujuan umum', 'Satu ayat tentang perantara, jika ada', 'Satu ayat tentang perbandingan kumpulan, jika ada'],
    jangan: [['Senarai objektif bernombor', 'Objektif Kajian'], ['Justifikasi dan jurang', 'Pernyataan Masalah'], ['Kaedah analisis', 'Bab 3']],
    henti: 'Satu perenggan sahaja. Jika ayat mula menghuraikan sebab, pindahkan ayat itu ke Pernyataan Masalah.',
    gerakan: [{ label: 'Tujuan', ayat: a }]
  };
};
P['b1.objektif'] = ({ t }) => {
  const r = jajaran(t);
  return {
    label: 'Objektif khusus', berat: 2,
    fungsi: 'Menyenaraikan objektif khusus yang boleh diukur, satu objektif bagi setiap laluan dalam model kajian.',
    masuk: ['Satu ayat pembuka', 'Objektif bernombor yang sejajar 1 banding 1 dengan soalan dan hipotesis', 'Objektif pengantaraan jika model mempunyai perantara'],
    jangan: [['Huraian atau justifikasi di bawah setiap objektif', 'Pernyataan Masalah'], ['Objektif yang tiada soalan, hipotesis dan analisis sepadan', 'gugurkan, atau tambah baris dalam jajaran kajian']],
    henti: 'Bilangan objektif sama dengan bilangan baris jajaran kajian. Tiada perenggan huraian selepas senarai.',
    gerakan: [{ label: 'Senarai objektif', ayat: [`Secara khusus, kajian ini mempunyai ${bilangan(r.length)} objektif, iaitu:`], senarai: r.map(x => `${x.no}. ${x.objektif}`) }]
  };
};
const gSoalan = t => { const r = jajaran(t); return { label: 'Senarai soalan kajian', ayat: ['Berdasarkan objektif tersebut, kajian ini menjawab soalan berikut:'], senarai: r.map(x => `${x.no}. ${x.soalan}`) }; };
const gHipotesis = t => { const r = jajaran(t).filter(x => x.hipotesis); const aras = (t.kaedah || {}).aras || isi('aras signifikan'); return { label: 'Senarai hipotesis', ayat: [`Bagi menjawab soalan kajian yang berbentuk inferensi, ${bilangan(r.length)} hipotesis berikut diuji pada aras signifikan ${aras}:`], senarai: r.map(x => `${x.label}: ${x.hipotesis}`) }; };
P['b1.soalan'] = ({ t }) => ({
  label: 'Soalan kajian', berat: 1.6,
  fungsi: 'Menukar setiap objektif kepada soalan yang boleh dijawab oleh data.',
  masuk: ['Satu ayat pembuka', 'Satu soalan bagi setiap objektif, mengikut urutan yang sama'],
  jangan: [['Soalan yang tiada objektif sepadan', 'gugurkan'], ['Huraian kaedah analisis', 'Bab 3, jadual rumusan soalan, hipotesis dan analisis']],
  henti: 'Bilangan soalan sama dengan bilangan objektif.',
  gerakan: [gSoalan(t)]
});
P['b1.hipotesis'] = ({ t }) => ({
  label: 'Hipotesis kajian', berat: 1.6,
  fungsi: 'Menyatakan jangkaan yang boleh diuji bagi setiap soalan inferensi.',
  masuk: ['Satu hipotesis bagi setiap soalan inferensi', 'Bentuk hipotesis yang seragam, sama ada alternatif atau nol'],
  jangan: [['Hipotesis bagi soalan deskriptif (tahap)', 'tidak diperlukan'], ['Huraian panjang kajian lepas di bawah setiap hipotesis', 'Bab 2, Kajian-kajian Lepas']],
  henti: 'Setiap anak panah dalam kerangka konseptual mempunyai satu hipotesis, dan sebaliknya.',
  gerakan: [gHipotesis(t)]
});
P['b1.soalanhipotesis'] = ({ t }) => ({
  label: 'Soalan dan hipotesis', berat: 3,
  fungsi: 'Menukar setiap objektif kepada soalan, dan setiap soalan inferensi kepada hipotesis yang boleh diuji.',
  masuk: ['Satu soalan bagi setiap objektif', 'Satu hipotesis bagi setiap soalan inferensi', 'Bentuk hipotesis yang seragam'],
  jangan: [['Soalan atau hipotesis yang tiada objektif sepadan', 'gugurkan'], ['Huraian kajian lepas', 'Bab 2, Kajian-kajian Lepas'], ['Kaedah analisis', 'Bab 3']],
  henti: 'Soalan dan hipotesis sejajar 1 banding 1 dengan objektif, termasuk pengantaraan.',
  gerakan: [gSoalan(t), gHipotesis(t)]
});
P['b1.kteori'] = ({ t, m, k, sb, D }) => {
  const te = (t.teori || []).filter(x => (x.nama || '').trim()); const lg = jajaran(t).filter(r => r.jenis === 'langsung' || r.jenis === 'perantara');
  const buka = te.length ? [`Kajian ini disandarkan kepada ${senaraiDan(te.map(x => x.nama))}.`, te.length > 1 ? `Gabungan teori ini diperlukan kerana ${isi('sebab satu teori sahaja tidak menerangkan keseluruhan laluan dalam model')}.` : `Teori ini dipilih kerana ${isi('alasan pemilihan berbanding teori lain yang hampir')}.`] : [`Kajian ini disandarkan kepada ${isi('nama teori sandaran; isi dalam Teras, bahagian Teori')}.`];
  const g = [{ label: 'Pembuka: teori sandaran', ayat: buka }];
  (te.length ? te : [{ nama: isi('nama teori'), sumber: '', peranan: '' }]).forEach(x => g.push({ label: 'Teori: ' + x.nama, saham: 2, ayat: [
    `${x.nama}${x.sumber ? ' (' + x.sumber.replace(/\s+dan\s+/g, ' & ') + ')' : ' ' + ruj('sumber asal teori')} berpegang pada premis bahawa ${isi('premis teras dalam satu ayat')}.`,
    `Dalam kajian ini, teori tersebut menerangkan ${x.peranan || isi('laluan model yang disokong, contohnya pengaruh pemboleh ubah bebas terhadap pemboleh ubah bersandar')} kerana ${isi('mekanisme dalam satu ayat')}.`] }));
  g.push({ label: 'Padanan teori dengan laluan model', ayat: ['Setiap laluan dalam model kajian mempunyai sandaran teori seperti berikut:'], senarai: lg.map(r => r.jenis === 'perantara' ? `${r.label}: ${r.melalui.nama} sebagai perantara antara ${r.dari.nama} dengan ${r.ke.nama}, disandarkan kepada ${isi('teori')}.` : `${r.label}: ${r.dari.nama} kepada ${r.ke.nama}, disandarkan kepada ${isi('teori')}.`) });
  g.push({ label: 'Rajah dan jambatan', ayat: [`Rajah ${isi('nombor rajah')} menunjukkan kerangka teoretikal kajian ini.`, `${D} kemudiannya menterjemahkan kerangka ini kepada kerangka konseptual yang menunjukkan pemboleh ubah dan hipotesis yang diuji dalam konteks ${k.K}.`] });
  return {
    label: 'Kerangka teoretikal', berat: 6,
    fungsi: 'Menunjukkan teori yang menjadi sandaran setiap hubungan dalam model, bukan menghuraikan teori itu sepenuhnya.',
    masuk: ['Nama teori, pengasas dan premis teras dalam dua hingga tiga ayat', 'Padanan setiap teori dengan laluan model yang disokongnya', 'Satu rajah kerangka teoretikal'],
    jangan: [['Sejarah, komponen dan kritikan teori secara terperinci', 'Bab 2, seksyen teori'], ['Dapatan kajian lepas satu demi satu', 'Bab 2, Kajian-kajian Lepas'], ['Anak panah hipotesis dan label hipotesis', 'Kerangka Konseptual Kajian']],
    henti: 'Setiap laluan model sudah mempunyai sekurang-kurangnya satu teori sandaran. Berhenti selepas ayat jambatan ke kerangka konseptual.',
    gerakan: g
  };
};
P['b1.kkonsep'] = ({ t, m, sb }) => {
  const r = jajaran(t); const n = m.pu.length; const a = [`Kerangka konseptual kajian ini mengandungi ${bilangan(n)} pemboleh ubah, iaitu ${senaraiDan(m.X.concat([m.M, m.Y]).filter(Boolean).map(v => sb(v) + ' sebagai ' + PERANAN[v.peranan]))}.`];
  m.X.concat([m.M, m.Y]).filter(Boolean).forEach(v => a.push(`${awal(v.sing || v.nama)} diukur melalui ${bilDim(v)} berdasarkan ${kerangkaPu(v)}, iaitu ${dimTeks(v)}.`));
  const nol = (t.gaya || {}).hipotesis === 'nol'; const h = [];
  r.filter(x => x.jenis === 'langsung').forEach((x, i) => h.push(nol ? `${urutan(i)}, ${hubung(t).frasa(x.dari.sing || x.dari.nama, x.ke.sing || x.ke.nama)} diuji melalui ${x.label}.` : `${urutan(i)}, ${x.dari.sing || x.dari.nama} dijangka ${hubung(t).v} ${x.ke.sing || x.ke.nama} secara langsung (${x.label}).`));
  r.filter(x => x.jenis === 'perantara').forEach(x => h.push(nol ? `Akhir sekali, peranan ${x.melalui.sing || x.melalui.nama} sebagai perantara antara ${x.dari.sing || x.dari.nama} dengan ${x.ke.sing || x.ke.nama} diuji melalui ${x.label}.` : `Akhir sekali, ${x.melalui.sing || x.melalui.nama} dijangka mengantara hubungan antara ${x.dari.sing || x.dari.nama} dengan ${x.ke.sing || x.ke.nama} (${x.label}).`));
  const rajah = []; const nod = v => `${v.id}[${tajukHuruf(v.nama)}${v.sing ? ' (' + v.sing + ')' : ''}]`;
  r.filter(x => x.jenis === 'langsung').forEach(x => rajah.push(`${nod(x.dari)} -->|${x.label}| ${nod(x.ke)}`));
  return {
    label: 'Kerangka konseptual', berat: 4,
    fungsi: 'Menunjukkan pemboleh ubah, dimensi dan arah hubungan yang diuji, selari dengan hipotesis.',
    masuk: ['Rajah kerangka konseptual dengan label hipotesis', 'Huraian setiap pemboleh ubah dan bilangan dimensinya', 'Huraian setiap anak panah mengikut urutan hipotesis'],
    jangan: [['Huraian teori', 'Kerangka Teoretikal Kajian'], ['Definisi setiap dimensi', 'Definisi Operasional'], ['Ulasan kajian lepas', 'Bab 2']],
    henti: 'Setiap anak panah dalam rajah mempunyai satu ayat huraian dan satu hipotesis. Tiada anak panah tanpa hipotesis, dan tiada hipotesis tanpa anak panah.',
    rajah, rajahNota: r.some(x => x.jenis === 'perantara') ? 'Hipotesis pengantaraan diwakili oleh laluan tidak langsung melalui perantara.' : '',
    gerakan: [{ label: 'Pemboleh ubah dan dimensi', saham: 2, ayat: a }, { label: 'Arah hubungan dan hipotesis', saham: 2, ayat: h }, { label: 'Rajah', ayat: [`Rajah ${isi('nombor rajah')} menunjukkan kerangka konseptual kajian ini.`] }]
  };
};
P['b1.defop'] = () => ({
  label: 'Definisi operasional (pembuka)', berat: 0.6,
  fungsi: 'Menetapkan maksud setiap istilah utama seperti yang diukur dalam kajian ini.',
  masuk: ['Satu ayat pembuka', 'Satu subseksyen bagi setiap pemboleh ubah dan setiap dimensinya'],
  jangan: [['Perbahasan pelbagai definisi sarjana', 'Bab 2, seksyen definisi'], ['Istilah yang tidak diukur dan tidak muncul dalam soalan kajian', 'gugurkan']],
  henti: 'Hanya istilah yang muncul dalam tajuk, soalan kajian dan instrumen yang ditakrifkan.',
  gerakan: [{ label: 'Pembuka', ayat: ['Bahagian ini menjelaskan maksud istilah utama seperti yang digunakan dan diukur dalam kajian ini.'] }]
});
P['b1.defop.pu'] = ({ t, m, k, a1, kd }) => {
  const v = m.cari(a1); if (!v) return null;
  return {
    label: 'Definisi operasional pemboleh ubah', berat: 1.3,
    fungsi: `Menyatakan maksud ${v.nama} dalam kajian ini dan cara konstruk itu diukur.`,
    masuk: ['Satu ayat definisi konseptual yang bersumber', 'Satu ayat definisi operasional: instrumen, bilangan item, skala dan pihak yang menilai', `Senarai ${v.unit || 'dimensi'}`],
    jangan: [['Perbandingan definisi dan model', 'Bab 2'], ['Nilai kesahan dan kebolehpercayaan', 'Bab 3']],
    henti: 'Dua hingga empat ayat. Definisi operasional mesti menyebut cara pengukuran.',
    gerakan: [{ label: 'Definisi', ayat: [
      `${awal(v.nama)}${v.sing ? ' (' + v.sing + ')' : ''} bermaksud ${isi('definisi konseptual dalam satu ayat')} ${ruj('sumber definisi')}.`,
      `Dalam kajian ini, ${v.sing || v.nama} ialah skor ${k.res} terhadap ${v.item || isi('bilangan')} item soal selidik yang dibina berdasarkan ${kerangkaPu(v)}, diukur dengan ${kd.skala || isi('skala pengukuran')}${v.penilai ? ' melalui ' + v.penilai : ''}.`,
      `Konstruk ini mengandungi ${bilDim(v)}, iaitu ${dimTeks(v)}.`] }]
  };
};
P['b1.defop.dim'] = ({ m, k, a1, a2, ctx }) => {
  const v = m.cari(a1); if (!v) return null; const dm = v.dimensi.find(x => nrm(x) === a2) || ctx.tajuk || a2;
  const subjek = v.peranan === 'bebas' ? k.pem : k.res;
  return {
    label: 'Definisi operasional ' + (v.unit || 'dimensi'), berat: 0.7,
    fungsi: `Menyatakan maksud ${dm} sebagai sebahagian daripada ${v.nama}.`,
    masuk: ['Satu ayat definisi yang bersumber', `Satu ayat tentang tingkah laku ${subjek} yang diukur`],
    jangan: [[`Huraian panjang dan dapatan kajian tentang ${v.unit || 'dimensi'} ini`, 'Bab 2']],
    henti: 'Dua hingga tiga ayat sahaja.',
    gerakan: [{ label: 'Definisi', ayat: [`${dm} bermaksud ${isi('definisi mengikut kerangka yang digunakan')}${v.sumber ? ' (' + v.sumber.replace(/\s+dan\s+/g, ' & ') + ')' : ' ' + ruj('sumber kerangka')}.`, `Dalam kajian ini, ${v.unit || 'dimensi'} ini diukur melalui ${isi('bilangan')} item yang menilai ${isi('tingkah laku yang boleh diperhatikan')} dalam kalangan ${subjek}.`] }]
  };
};
P['b1.defop.istilah'] = ({ ctx }) => ({
  label: 'Definisi istilah lain', berat: 0.7,
  fungsi: `Menyatakan maksud "${ctx.tajuk || 'istilah ini'}" seperti yang digunakan dalam kajian ini.`,
  masuk: ['Satu ayat definisi yang bersumber', 'Satu ayat tentang maksudnya dalam kajian ini'],
  jangan: [['Istilah yang tidak muncul dalam tajuk, soalan kajian atau instrumen', 'gugurkan']],
  henti: 'Dua hingga tiga ayat. Jika istilah ini tidak diukur dan tidak muncul dalam soalan kajian, pertimbangkan untuk menggugurkannya.',
  gerakan: [{ label: 'Definisi', ayat: [`${ctx.tajuk || isi('istilah')} bermaksud ${isi('definisi dalam satu ayat')} ${ruj('sumber definisi')}.`, `Dalam kajian ini, istilah tersebut digunakan bagi ${isi('maksud khusus dalam kajian')}.`] }]
});
P['b1.batasan'] = ({ t, m, k, kd, D }) => {
  const semua = senaraiDan(m.X.concat([m.M, m.Y]).filter(Boolean).map(v => v.nama)); const kr = m.pu.filter(v => v.kerangka).map(v => v.kerangka);
  return {
    label: 'Batasan yang ditetapkan pengkaji', berat: 3,
    fungsi: 'Menyatakan sempadan kajian yang ditetapkan sejak awal supaya dapatan ditafsir dalam skop yang betul.',
    masuk: ['Batasan populasi dan lokasi', 'Batasan pemboleh ubah dan kerangka', 'Batasan reka bentuk dan sumber data', 'Kesan setiap batasan terhadap tafsiran dapatan'],
    jangan: [['Kelemahan yang ditemui selepas data dianalisis', 'Bab 5, Batasan Kajian'], ['Justifikasi panjang pemilihan kaedah', 'Bab 3']],
    henti: 'Tiga hingga lima batasan. Setiap batasan dinyatakan bersama kesannya terhadap generalisasi.',
    gerakan: [
      { label: 'Populasi dan lokasi', ayat: [`Kajian ini terbatas kepada ${k.RK}.`, `Oleh itu, dapatan kajian tidak digeneralisasikan kepada ${isi('kumpulan, jenis institusi atau negeri lain')} tanpa kajian lanjut.`] },
      { label: 'Pemboleh ubah dan kerangka', ayat: [`Kajian ini hanya meneliti ${semua}.`, `Faktor lain yang mungkin mempengaruhi ${m.Y.nama}, seperti ${isi('dua contoh faktor')}, berada di luar skop kajian.`].concat(kr.length ? [`Setiap konstruk diukur berdasarkan kerangka tertentu, iaitu ${senaraiDan(kr)}, maka tafsiran dapatan terikat pada kerangka tersebut.`] : []) },
      { label: 'Reka bentuk dan sumber data', ayat: [`Kajian ini menggunakan reka bentuk ${kd.reka || isi('reka bentuk kajian')} dengan soal selidik sebagai sumber data.`, /keratan rentas/i.test(kd.reka || '') ? `Data dikumpulkan pada satu titik masa, maka ${k.diri} mentafsir hubungan yang ditemui sebagai pengaruh statistik dan bukan bukti sebab dan akibat yang muktamad.` : `${D} mentafsir dapatan dalam had reka bentuk ini, iaitu ${isi('kesan reka bentuk terhadap tafsiran')}.`, `Semua pemboleh ubah diukur melalui persepsi ${k.res}, maka ${isi('kesan terhadap dapatan dan langkah kawalan yang diambil')}.`] }
    ]
  };
};
P['b1.kepentingan'] = ({ m, k }) => {
  const ji = jumlahItem(m);
  return {
    label: 'Kepentingan kajian', berat: 4,
    fungsi: 'Menyatakan pihak yang mendapat manfaat daripada kajian dan bentuk manfaat itu.',
    masuk: ['Sumbangan kepada teori atau bidang ilmu', `Sumbangan kepada amalan ${k.pem} dan ${k.res}`, 'Sumbangan kepada penggubal dasar', 'Sumbangan kaedah atau instrumen, jika ada'],
    jangan: [['Dapatan sebenar', 'Bab 4 dan Bab 5'], ['Hujah jurang yang diulang', 'Pernyataan Masalah'], ['Implikasi berdasarkan dapatan', 'Bab 5, Implikasi Kajian']],
    henti: 'Satu perenggan bagi setiap pihak. Gunakan "dijangka" kerana dapatan belum diperoleh.',
    gerakan: [
      { label: 'Teori', ayat: [`Dari sudut teori, kajian ini dijangka menambah bukti empirikal tentang ${isi('hubungan yang diuji')} dalam konteks ${k.K}${m.M ? ', khususnya peranan ' + m.M.nama + ' sebagai perantara' : ''}.`, isi('satu ayat tentang teori sandaran yang diuji dalam konteks baharu')] },
      { label: 'Amalan', ayat: [`Dari sudut amalan, dapatan kajian dijangka membantu ${k.pem} mengenal pasti ${isi('amalan')} yang paling menyumbang kepada ${m.Y.nama}.`, `Kepada ${k.res}, dapatan ini dijangka ${isi('manfaat khusus')}.`] },
      { label: 'Dasar', ayat: [`Kepada penggubal dasar, khususnya ${isi('bahagian atau jabatan yang berkaitan')}, dapatan ini dijangka menjadi input bagi ${isi('program atau garis panduan')}, selaras dengan ${k.dasar}.`] },
      { label: 'Kaedah (pilihan)', ayat: [`Dari sudut kaedah, instrumen ${ji || isi('bilangan')} item yang disahkan dalam kajian ini boleh digunakan oleh pengkaji lain dalam konteks yang serupa.`] }
    ]
  };
};
P['b1.rumusan'] = ({ m, ctx }) => ({
  label: 'Rumusan bab', berat: 1,
  fungsi: 'Menutup bab dengan merumuskan perkara yang telah ditetapkan dan memperkenalkan bab seterusnya.',
  masuk: ['Dua hingga tiga ayat rumusan', 'Satu ayat jambatan ke Bab 2'],
  jangan: [['Maklumat atau hujah baharu', 'seksyen yang berkaitan'], ['Sitasi dan angka baharu', 'seksyen yang berkaitan']],
  henti: 'Satu perenggan. Tiada sitasi dan tiada angka baharu.',
  gerakan: [{ label: 'Rumusan dan jambatan', ayat: ['Bab ini telah membentangkan latar belakang kajian, pernyataan masalah, tujuan, objektif, soalan dan hipotesis kajian.', 'Bab ini juga telah menetapkan kerangka teoretikal, kerangka konseptual, definisi operasional, batasan dan kepentingan kajian.', `Bab seterusnya menyoroti literatur tentang ${senaraiDan(m.urut.map(v => v.nama))}.`] }]
});

/* ---------- Bab 2 ---------- */
P['b2.pendahuluan'] = ({ t, m }) => ({
  label: 'Pembuka bab', berat: 1.5,
  fungsi: 'Memberitahu pembaca skop sorotan dan urutan perbincangan.',
  masuk: ['Satu ayat skop sorotan', 'Urutan perbincangan mengikut susunan sebenar bab'],
  jangan: [['Definisi dan hujah', 'seksyen masing-masing'], ['Ulangan pernyataan masalah', 'Bab 1']],
  henti: 'Satu perenggan.',
  gerakan: [{ label: 'Skop dan urutan', ayat: [`Bab ini menyoroti literatur yang berkaitan dengan ${senaraiDan(m.urut.map(v => v.nama))}.`, `Perbincangan bermula dengan ${(t.konteksBab2 || []).length ? 'konteks dasar dan perkembangan semasa' : isi('seksyen pembuka')}, diikuti konsep, definisi dan model bagi setiap pemboleh ubah.`, 'Seterusnya, bab ini membincangkan teori sandaran dan kajian lepas tentang hubungan antara pemboleh ubah, sebelum diakhiri dengan rumusan.'] }]
});
P['b2.konteks'] = ({ m, ctx }) => ({
  label: 'Konteks dasar dan perkembangan', berat: 4,
  fungsi: `Meletakkan kajian dalam persekitaran dasar dan perkembangan semasa yang membentuk keperluan terhadap ${m.Y.nama}.`,
  masuk: ['Kandungan dasar atau perkembangan yang berkaitan terus dengan pemboleh ubah kajian', `Sasaran, teras atau inisiatif yang menyentuh ${m.Y.nama}, dengan muka surat`, `Satu ayat penutup yang mengaitkan seksyen ini dengan ${m.Y.nama}`],
  jangan: [['Sejarah dasar yang tidak berkaitan dengan pemboleh ubah kajian', 'gugurkan'], ['Data yang sudah digunakan dalam Latar Belakang Kajian, diulang sepenuhnya', 'rujuk silang ke Bab 1'], ['Kritikan kajian lepas', 'Kajian-kajian Lepas']],
  henti: 'Setiap perenggan boleh dikaitkan dengan sekurang-kurangnya satu pemboleh ubah kajian. Perenggan yang tidak boleh dikaitkan dibuang.',
  gerakan: [
    { label: 'Perihal', ayat: [isi(`perihal ringkas "${ctx.tajuk || 'dasar atau perkembangan ini'}": tahun, pihak yang mengeluarkan dan matlamat utama, dengan muka surat`) + ' ' + ruj('dokumen rasmi') + '.'] },
    { label: 'Unsur yang berkaitan dengan kajian', saham: 2, ayat: [isi(`teras, sasaran atau inisiatif yang menyentuh ${m.Y.nama} atau ${m.X[0].nama}`) + '.', isi('satu hingga dua dapatan atau laporan tentang pelaksanaannya') + ' ' + ruj('dua sumber') + '.'] },
    { label: 'Kaitan dengan pemboleh ubah bersandar', ayat: [`Pelaksanaan perkara ini bergantung pada ${m.Y.nama}, kerana ${isi('sebab')}.`, `Keadaan ini menjelaskan sebab ${m.Y.nama} menjadi pemboleh ubah bersandar dalam kajian ini.`] }
  ]
});
P['b2.konsep'] = ({ m, k, a1 }) => {
  const v = m.cari(a1); if (!v) return null; const r = tajukHuruf(ringkas(v));
  return {
    label: 'Pengenalan konsep', berat: 3,
    fungsi: `Memperkenalkan ${v.nama} sebagai konsep dan menunjukkan kedudukannya dalam kajian, sebelum definisi dan model dihuraikan.`,
    masuk: ['Kemunculan dan perkembangan ringkas konsep', `Sebab konsep ini penting dalam konteks ${k.ins}`, 'Ayat jambatan ke seksyen definisi'],
    jangan: [['Perbandingan definisi', 'Definisi ' + r], ['Huraian model dan dimensi', (v.kataModel || 'Model') + ' ' + r], ['Dapatan tentang hubungan dengan pemboleh ubah lain', 'Kajian-kajian Lepas']],
    henti: 'Pembaca tahu konsep ini secara umum dan sebab konsep ini dikaji. Dua hingga empat perenggan.',
    gerakan: [
      { label: 'Kemunculan konsep', ayat: [`${awal(v.nama)} muncul sebagai ${isi('perihal ringkas konsep')} apabila ${isi('perkembangan yang mencetuskannya')} ${ruj('tiga hingga enam sumber, klasik dan terkini')}.`] },
      { label: 'Kepentingan dalam pendidikan', ayat: [`Dalam konteks ${k.ins}, ${v.sing || v.nama} penting kerana ${isi('sebab')}.`, `Sebagai sokongan, ${isi('Pengarang (Tahun)')} mendapati ${isi('dapatan, dengan negara dan sampel')}.`] },
      { label: 'Kedudukan dalam kajian', ayat: [v.peranan === 'bersandar' ? `Oleh itu, ${v.nama} menjadi pemboleh ubah bersandar dalam kajian ini.` : `Kepentingan ini menjadikan ${v.nama} faktor yang wajar diteliti dalam usaha meningkatkan ${m.Y.nama}.`] }
    ]
  };
};
P['b2.definisi'] = ({ m, a1, d }) => {
  const v = m.cari(a1); if (!v) return null; const r = ringkas(v);
  return {
    label: 'Definisi konstruk', berat: 4,
    fungsi: 'Membandingkan definisi sarjana dan menetapkan definisi yang digunakan dalam kajian ini.',
    masuk: ['Tiga hingga lima definisi daripada sumber pengasas dan sumber terkini', 'Persamaan dan perbezaan antara definisi', 'Pendirian pengkaji: definisi yang dipilih dan sebabnya'],
    jangan: [['Senarai definisi tanpa perbandingan', 'tulis semula sebagai sintesis'], ['Huraian model dan dimensi', (v.kataModel || 'Model') + ' ' + tajukHuruf(r)], ['Definisi operasional penuh', 'Bab 1, Definisi Operasional']],
    henti: 'Seksyen berakhir dengan satu ayat pendirian pengkaji tentang definisi yang digunakan.',
    gerakan: [
      { label: 'Mereka berkata: definisi sarjana', saham: 2, ayat: [`${isi('Pengarang A (Tahun)')} mentakrifkan ${r} sebagai ${isi('definisi')}, manakala ${isi('Pengarang B (Tahun)')} menekankan ${isi('unsur yang berbeza')}.`, `${isi('Pengarang C (Tahun)')} pula ${isi('definisi ketiga, sebaik-baiknya dalam konteks pendidikan')}.`] },
      { label: 'Sintesis: persamaan dan perbezaan', ayat: [`Definisi tersebut sepakat tentang ${isi('unsur sepunya')}, tetapi berbeza dari segi ${isi('skop, tahap atau pelaku')}.`] },
      { label: 'Saya berkata: pendirian pengkaji', ayat: [`Dalam kajian ini, ${d} menggunakan definisi ${isi('Pengarang (Tahun)')} kerana ${isi('alasan, contohnya sejajar dengan kerangka yang dipilih')}.`, `Oleh itu, ${v.nama} ditakrifkan sebagai ${isi('definisi kerja dalam satu ayat')}.`] }
    ]
  };
};
P['b2.model'] = ({ m, k, a1, ctx }) => {
  const v = m.cari(a1); if (!v) return null; const r = ringkas(v); const anak = (ctx.anak || []).length ? ctx.anak : v.model;
  return {
    label: 'Pembuka seksyen model', berat: 1.6,
    fungsi: `Memperkenalkan model atau kerangka ${r} yang akan dibandingkan dan kriteria perbandingannya.`,
    masuk: ['Satu perenggan yang menamakan semua model yang disorot', 'Kriteria perbandingan, contohnya dimensi, konteks asal dan kesesuaian dengan sekolah'],
    jangan: [['Huraian terperinci setiap model', 'subseksyen model masing-masing'], ['Hujah pemilihan yang panjang', 'seksyen perbandingan model']],
    henti: 'Satu hingga dua perenggan. Setiap model yang dinamakan mempunyai subseksyen sendiri.',
    nota: anak.length > 5 ? [`Seksyen ini mempunyai ${anak.length} model. Semak sama ada setiap model benar-benar digunakan dalam perbandingan dan pemilihan kerangka; model yang tidak menyumbang kepada keputusan itu boleh diringkaskan ke dalam jadual perbandingan.`] : [],
    gerakan: [{ label: 'Pembuka', ayat: [anak.length ? `Bahagian ini menyoroti ${bilangan(anak.length)} model atau kerangka ${r}, iaitu ${senaraiDan(anak)}.` : `Bahagian ini menyoroti ${isi('bilangan dan senarai model atau kerangka ' + r)}.`, `Setiap model dihuraikan dari segi ${isi('kriteria perbandingan')} sebelum dibandingkan bagi menentukan kerangka yang paling sesuai untuk mengukur ${v.nama} dalam konteks ${k.K}.`] }]
  };
};
P['b2.modelitem'] = ({ m, k, a1, ctx, D }) => {
  const v = m.cari(a1); if (!v) return null; const tj = ctx.tajuk || isi('nama model'); const pilih = !!ctx.pilih;
  const g = [
    { label: 'Pengenalan model', ayat: [`${tj} dibangunkan oleh ${isi('pengasas dan tahun')} bagi ${isi('tujuan asal model')} ${ruj('sumber asal')}.`] },
    { label: 'Komponen', ayat: [pilih && v.dimensi.length ? `Kerangka ini mengandungi ${bilDim(v)}, iaitu ${dimTeks(v)}.` : `Model ini mengandungi ${isi('bilangan')} komponen, iaitu ${isi('senarai komponen')}.`] },
    { label: 'Penilaian kritikal', ayat: [`Kekuatan model ini terletak pada ${isi('kekuatan')}.`, `Walau bagaimanapun, model ini ${isi('keterbatasan bagi konteks kajian, contohnya dibangunkan untuk sektor lain')} ${ruj('dua sumber')}.`] }
  ];
  g.push(pilih ? { label: 'Pemilihan kerangka', ayat: [`${D} memilih kerangka ini kerana ${isi('alasan pertama: kesesuaian konteks')}, ${isi('alasan kedua: liputan dimensi')} dan ${isi('alasan ketiga: sokongan empirikal')}.`] }
    : { label: 'Kedudukan dalam kajian', ayat: [`Oleh itu, model ini ${isi('menjadi rujukan perbandingan sahaja, atau tidak dipilih, dengan sebabnya')} bagi mengukur ${v.nama} dalam konteks ${k.K}.`] });
  return {
    label: pilih ? 'Kerangka yang dipilih' : 'Huraian satu model', berat: pilih ? 4 : 2,
    fungsi: 'Menghuraikan satu model dengan cukup terperinci untuk dibandingkan, dan menilai kesesuaiannya bagi kajian ini.',
    masuk: ['Pengasas, tahun dan tujuan model', 'Komponen atau dimensi model', `Kekuatan dan keterbatasan model bagi mengukur ${v.nama} dalam konteks ${k.ins}`],
    jangan: [['Huraian setiap komponen melebihi satu perenggan, kecuali bagi kerangka yang dipilih', 'ringkaskan'], ['Dapatan kajian yang menggunakan model ini secara panjang lebar', 'Kajian-kajian Lepas']],
    henti: pilih ? 'Kerangka yang dipilih dihuraikan sepenuhnya kerana dimensinya menjadi asas instrumen. Berhenti selepas ayat pemilihan.' : 'Model yang tidak dipilih: dua perenggan sudah memadai. Berhenti selepas ayat kedudukan model dalam kajian.',
    gerakan: g
  };
};
P['b2.komponen'] = ({ m, a1, ctx }) => {
  const v = m.cari(a1); if (!v) return null;
  return {
    label: 'Komponen sebuah model', berat: 1,
    fungsi: 'Menghuraikan satu komponen model secara ringkas, setakat yang diperlukan untuk memahami model itu.',
    masuk: ['Maksud komponen dalam satu hingga dua ayat', `Satu contoh dalam ${v.nama}`],
    jangan: [['Huraian yang melebihi satu perenggan', 'ringkaskan'], ['Dapatan kajian', 'Kajian-kajian Lepas']],
    henti: 'Satu perenggan. Komponen ini bukan dimensi yang diukur dalam kajian, kecuali dinyatakan dalam Teras.',
    gerakan: [{ label: 'Huraian ringkas', ayat: [`${ctx.tajuk || isi('nama komponen')} bermaksud ${isi('maksud komponen')} ${ruj('sumber asal model')}.`, `Dalam konteks ${v.nama}, komponen ini kelihatan apabila ${isi('contoh ringkas')}.`] }]
  };
};
P['b2.dimensiinduk'] = ({ m, a1 }) => {
  const v = m.cari(a1); if (!v) return null;
  return {
    label: 'Pembuka seksyen dimensi', berat: 1.2,
    fungsi: `Memperkenalkan ${v.unit || 'dimensi'} ${v.nama} yang diukur dalam kajian ini dan sumbernya.`,
    masuk: [`Bilangan dan nama ${v.unit || 'dimensi'}`, 'Kerangka yang menjadi sumbernya'],
    jangan: [[`Huraian setiap ${v.unit || 'dimensi'}`, 'subseksyen masing-masing']],
    henti: 'Satu perenggan.',
    gerakan: [{ label: 'Pembuka', ayat: [`Bahagian ini menghuraikan ${bilDim(v)} ${v.nama}, iaitu ${dimTeks(v)}.`, `${awal(v.unit || 'dimensi')} tersebut diambil daripada ${kerangkaPu(v)} dan menjadi asas pembinaan instrumen kajian.`] }]
  };
};
P['b2.dimensi'] = ({ m, k, a1, a2, ctx }) => {
  const v = m.cari(a1); if (!v) return null; const dm = v.dimensi.find(x => nrm(x) === a2) || ctx.tajuk || a2; const u = v.unit || 'dimensi'; const subjek = v.peranan === 'bebas' ? k.pem : k.res;
  return {
    label: 'Huraian ' + u, berat: 2.5,
    fungsi: `Menghuraikan ${dm} sebagai ${u} ${v.nama}: maksudnya, unsurnya dan buktinya dalam literatur.`,
    masuk: ['Definisi mengikut kerangka', 'Unsur atau petunjuk dalam bentuk senarai a), b), c)', `Hujah kritikal tentang ${u} ini dalam konteks ${k.ins}`, 'Satu hingga dua dapatan empirikal sebagai sokongan'],
    jangan: [[`Huraian ${u} lain`, 'subseksyen masing-masing'], ['Hubungan terperinci dengan pemboleh ubah lain', 'Kajian-kajian Lepas'], ['Item soal selidik', 'Bab 3']],
    henti: `${awal(u)} sudah ditakrifkan, dihuraikan unsurnya, dinilai secara kritikal dan dikaitkan dengan ${m.Y.nama}. Tiga hingga empat perenggan.`,
    gerakan: [
      { label: 'Definisi', ayat: [`${dm} bermaksud ${isi('definisi mengikut kerangka')}${v.sumber ? ' (' + v.sumber.replace(/\s+dan\s+/g, ' & ') + ')' : ' ' + ruj('sumber kerangka')}.`] },
      { label: 'Unsur', ayat: [`${awal(u)} ini mengandungi ${isi('bilangan')} unsur, iaitu; a) ${isi('unsur pertama')}, b) ${isi('unsur kedua')}, c) ${isi('unsur ketiga')}.`] },
      { label: 'Hujah kritikal dan sokongan empirikal', saham: 2, ayat: [`Dalam konteks ${k.ins}, ${u} ini menuntut ${subjek} ${isi('tingkah laku yang dituntut')}.`, `Walau bagaimanapun, ${isi('syarat atau kekangan yang dihujahkan dalam literatur')} ${ruj('dua sumber')}.`, `Sebagai sokongan, ${isi('Pengarang (Tahun)')} mendapati ${isi('dapatan, dengan negara dan sampel')}.`] },
      { label: 'Kaitan dengan pemboleh ubah bersandar', ayat: [v.peranan === 'bersandar' ? `${awal(u)} ini membentuk sebahagian daripada ${m.Y.nama} yang diukur dalam kajian ini.` : `${awal(u)} ini berkait dengan ${m.Y.nama} kerana ${isi('mekanisme dalam satu ayat')}.`] }
    ]
  };
};
P['b2.banding'] = ({ m, a1, D }) => {
  const v = m.cari(a1); if (!v) return null; const r = ringkas(v);
  return {
    label: 'Perbandingan model', berat: 3,
    fungsi: 'Membandingkan model yang disorot secara bersemuka dan menjustifikasi kerangka yang dipilih.',
    masuk: ['Satu jadual perbandingan: model, pengasas, dimensi, konteks asal dan kesesuaian', 'Dua hingga tiga perenggan sintesis persamaan dan perbezaan', 'Perenggan pemilihan kerangka kajian'],
    jangan: [['Huraian semula setiap model', 'subseksyen model'], ['Model yang tidak dihuraikan sebelum ini', 'tambah subseksyen, atau gugurkan daripada jadual']],
    henti: 'Pembaca boleh melihat dalam satu jadual sebab kerangka kajian dipilih.',
    gerakan: [
      { label: 'Jadual perbandingan', ayat: [`Jadual ${isi('nombor jadual')} membandingkan model ${r} dari segi ${isi('kriteria perbandingan')}.`] },
      { label: 'Sintesis', saham: 2, ayat: [`Kesemua model tersebut menekankan ${isi('unsur sepunya')}.`, `Perbezaannya terletak pada ${isi('perbezaan utama, contohnya konteks asal atau bilangan dimensi')}.`] },
      { label: 'Pemilihan kerangka', ayat: [`${D} memilih ${kerangkaPu(v)} kerana ${isi('alasan pertama')}, ${isi('alasan kedua')} dan ${isi('alasan ketiga')}.`] }
    ]
  };
};
P['b2.konteksPu'] = ({ m, k, a1, ctx }) => {
  const v = m.cari(a1); if (!v) return null;
  return {
    label: 'Konstruk dalam latar khusus', berat: 3,
    fungsi: `Menunjukkan rupa ${v.nama} dalam latar yang khusus, supaya konstruk itu tidak dibincangkan secara umum sahaja.`,
    masuk: [`Ciri latar yang mengubah cara ${v.nama} diamalkan`, 'Bukti empirikal daripada latar yang sama atau hampir sama', `Kaitan dengan ${k.K}`],
    jangan: [['Definisi dan model', 'seksyen definisi dan model'], ['Kandungan dasar secara terperinci', 'seksyen konteks dasar']],
    henti: 'Setiap perenggan menyebut latar itu secara tersurat. Dua hingga tiga perenggan.',
    gerakan: [
      { label: 'Ciri latar', ayat: [isi(`ciri khusus latar dalam "${ctx.tajuk || 'seksyen ini'}" yang berkaitan dengan ${v.nama}`) + ' ' + ruj('dua sumber') + '.'] },
      { label: 'Bukti', ayat: [`Dalam latar ini, ${v.sing || v.nama} ${isi('rupa atau amalan yang dilaporkan')}, seperti yang ditunjukkan oleh ${isi('Pengarang (Tahun), dengan negara dan sampel')}.`] },
      { label: 'Kaitan dengan konteks kajian', ayat: [`Keadaan ini relevan bagi ${k.K} kerana ${isi('sebab')}.`] }
    ]
  };
};
P['b2.perkembangan'] = ({ m, k, a1 }) => {
  const v = m.cari(a1); if (!v) return null;
  return {
    label: 'Perkembangan penyelidikan', berat: 3,
    fungsi: `Menunjukkan arah perkembangan penyelidikan tentang ${v.nama} mengikut masa atau tema.`,
    masuk: ['Fasa atau tema utama penyelidikan', 'Peralihan fokus dari semasa ke semasa', 'Kedudukan kajian ini dalam perkembangan tersebut'],
    jangan: [['Kajian lepas dihuraikan satu demi satu', 'Kajian Lepas ' + tajukHuruf(v.nama)], ['Definisi', 'seksyen definisi']],
    henti: 'Pembaca dapat melihat arah perkembangan dan tempat kajian ini berada. Dua hingga tiga perenggan.',
    gerakan: [
      { label: 'Fasa atau tema', saham: 2, ayat: [`Penyelidikan tentang ${v.nama} berkembang melalui ${isi('bilangan')} fasa.`, `Fasa awal menumpukan ${isi('fokus awal')}, manakala kajian terkini beralih kepada ${isi('fokus terkini')} ${ruj('tiga hingga enam sumber')}.`] },
      { label: 'Kedudukan kajian ini', ayat: [`Kajian ini berada dalam ${isi('fasa atau tema')} kerana meneliti ${v.nama} dalam konteks ${k.K}.`] }
    ]
  };
};
P['b2.kepentingan'] = ({ m, k, a1 }) => {
  const v = m.cari(a1); if (!v) return null;
  return {
    label: 'Kepentingan konstruk', berat: 2.5,
    fungsi: `Menghujahkan sebab ${v.nama} penting kepada ${k.ins}, dengan bukti.`,
    masuk: ['Dua hingga tiga sebab, setiap satu dengan bukti', `Kaitan dengan ${m.Y.nama}`],
    jangan: [['Kepentingan kajian ini', 'Bab 1, Kepentingan Kajian'], ['Dapatan hubungan antara pemboleh ubah', 'Kajian-kajian Lepas']],
    henti: 'Setiap sebab disokong oleh sekurang-kurangnya satu sumber.',
    gerakan: [{ label: 'Sebab dan bukti', saham: 2, ayat: [`${awal(v.nama)} penting kepada ${k.ins} kerana ${isi('sebab pertama')} ${ruj('dua sumber')}.`, isi('sebab kedua, dengan bukti empirikal') + '.'] }, { label: 'Kedudukan dalam kajian', ayat: [`Kepentingan ini menyokong kedudukan ${v.sing || v.nama} sebagai ${PERANAN[v.peranan]} dalam kajian ini.`] }]
  };
};
P['b2.sokongan'] = ({ m, a1, ctx }) => {
  const v = m.cari(a1); if (!v) return null;
  return {
    label: 'Subtopik sokongan', berat: 1.2,
    fungsi: `Memberikan latar konsep yang diperlukan untuk memahami ${v.nama}, tidak lebih daripada itu.`,
    masuk: [`Hanya bahan yang digunakan semula dalam definisi, model atau hujah tentang ${v.nama}`],
    jangan: [['Huraian yang tidak dirujuk semula dalam mana-mana seksyen lain', 'gugurkan'], ['Sejarah konsep yang panjang', 'ringkaskan kepada satu perenggan']],
    henti: `Uji setiap perenggan dengan satu soalan: adakah perenggan ini diperlukan untuk memahami ${v.nama} atau menjawab soalan kajian? Jika tidak, buang.`,
    gerakan: [{ label: 'Huraian ringkas', ayat: [isi(`perihal ringkas "${ctx.tajuk || 'subtopik ini'}"`) + ' ' + ruj('dua sumber') + '.'] }, { label: 'Kaitan dengan konstruk', ayat: [`Perkara ini diperlukan bagi memahami ${v.nama} kerana ${isi('kaitan dalam satu ayat')}.`] }]
  };
};
P['b2.teori'] = ({ t, m, a1, ctx, D }) => {
  const x = (t.teori || []).find(z => nrm(z.nama) === a1); const nama = x ? x.nama : (ctx.tajuk || isi('nama teori'));
  return {
    label: 'Teori sandaran (tujuh gerakan)', berat: 16,
    fungsi: 'Menghuraikan teori sandaran dan menunjukkan cara teori itu menerangkan hubungan dalam model kajian.',
    masuk: ['Pengenalan teori dan konsep terasnya', 'Aplikasi teori dalam pendidikan', 'Padanan komponen teori dengan pemboleh ubah kajian', 'Kritik terhadap teori dan pendirian pengkaji', 'Jadual rumusan'],
    jangan: [['Ringkasan teori tanpa kaitan dengan model kajian', 'tambah ayat aplikasi bagi setiap komponen'], ['Teori yang tidak menyokong mana-mana laluan model', 'gugurkan'], ['Dapatan empirikal sebagai tulang belakang hujah', 'jadikan sokongan sahaja']],
    henti: 'Setiap komponen teori sudah dipadankan dengan pemboleh ubah atau laluan kajian, dan pengkaji sudah menyatakan pendirian. Seksyen berakhir dengan jadual rumusan.',
    gerakan: [
      { label: 'Gerakan 1: pengenalan teori', ayat: [`${nama} dikemukakan oleh ${isi('pengasas dan tahun')} bagi menerangkan ${isi('fenomena yang diterangkan')} ${ruj('sumber asal dan dua hingga tiga sumber terkini')}.`] },
      { label: 'Gerakan 2: konsep teras', saham: 2, ayat: [`Pada dasarnya, teori ini berpegang pada ${isi('premis teras')}.`, `Teori ini mengandungi ${isi('bilangan')} komponen, iaitu; a) ${isi('komponen pertama')}, b) ${isi('komponen kedua')}, c) ${isi('komponen ketiga')}.`] },
      { label: 'Gerakan 3: aplikasi dalam pendidikan', saham: 2, ayat: [`Dalam konteks pendidikan, teori ini digunakan untuk menerangkan ${isi('fenomena')}.`, `Sebagai sokongan, ${isi('Pengarang (Tahun)')} mendapati ${isi('dapatan, dengan negara dan sampel')}.`] },
      { label: 'Gerakan 4: rajah', ayat: [`Rajah ${isi('nombor rajah')} menunjukkan ${isi('komponen teori dan hubungan antaranya')}.`] },
      { label: 'Gerakan 5: padanan dengan model kajian', saham: 3, ayat: [`Dalam kajian ini, ${isi('komponen teori')} diwakili oleh ${m.X[0].nama}, manakala ${isi('komponen teori')} diwakili oleh ${m.Y.nama}.`].concat(m.M ? [`${awal(m.M.nama)} pula mewakili ${isi('komponen atau proses dalam teori')}.`] : [], [`Teori ini menerangkan ${x && x.peranan ? x.peranan : isi('laluan yang disokong')} kerana ${isi('mekanisme')}.`]) },
      { label: 'Gerakan 6: kritik dan pendirian pengkaji', saham: 2, ayat: [`Walau bagaimanapun, teori ini ${isi('keterbatasan yang dihujahkan dalam literatur')} ${ruj('dua sumber')}.`, `${D} berpendapat keterbatasan ini tidak semestinya menjejaskan penggunaan teori tersebut dalam kajian ini kerana ${isi('alasan')}, walaupun ${isi('syarat yang wajar diambil kira')}.`] },
      { label: 'Gerakan 7: rumusan dan jadual', ayat: [`Secara ringkas, ${nama} menjadi sandaran bagi ${isi('laluan yang disokong')}.`, `Jadual ${isi('nombor jadual')} merumuskan padanan komponen teori dengan pemboleh ubah kajian.`] }
    ]
  };
};
P['b2.kajianlepas'] = ({ m }) => ({
  label: 'Pembuka kajian lepas', berat: 1,
  fungsi: 'Memberitahu pembaca cara sorotan kajian empirikal disusun.',
  masuk: ['Satu ayat skop', 'Urutan subseksyen mengikut laluan model'],
  jangan: [['Dapatan kajian', 'subseksyen masing-masing']],
  henti: 'Satu perenggan.',
  gerakan: [{ label: 'Pembuka', ayat: ['Bahagian ini menyoroti kajian empirikal tentang setiap pemboleh ubah dan hubungan antara pemboleh ubah tersebut.', `Sorotan disusun mengikut laluan dalam model kajian, bermula dengan ${m.Y.nama}.`] }]
});
P['b2.kl'] = ({ m, k, a1 }) => {
  const v = m.cari(a1); if (!v) return null; const s = v.sing || v.nama;
  return {
    label: 'Kajian lepas satu pemboleh ubah', berat: 10,
    fungsi: `Mensintesis dapatan empirikal tentang ${v.nama} sahaja: tahap, faktor dan kaedah yang digunakan.`,
    masuk: ['Kelompok dapatan mengikut tema, bukan mengikut pengarang', 'Dapatan yang selari dan yang bercanggah, berserta puncanya', `Kajian dalam konteks ${k.ins} dan di Malaysia`, `Rumusan perkara yang sudah dan belum diketahui tentang ${s}`],
    jangan: [[`Kajian tentang hubungan ${s} dengan pemboleh ubah lain dalam model`, 'subseksyen hubungan'], ['Satu kajian satu perenggan', 'tulis semula sebagai sintesis'], ['Definisi dan model', 'seksyen definisi dan model']],
    henti: 'Setiap perenggan membandingkan sekurang-kurangnya dua kajian. Seksyen berakhir dengan perkara yang sudah diketahui dan perkara yang belum.',
    rekod: { pu: [v.id] },
    gerakan: [
      { label: 'Tema pertama', saham: 3, ayat: [`Kajian tentang ${v.nama} banyak tertumpu pada ${isi('tema pertama, contohnya tahap')} ${ruj('tiga hingga enam sumber')}.`, `${isi('Pengarang A (Tahun)')} dan ${isi('Pengarang B (Tahun)')} melaporkan ${isi('dapatan selari, dengan negara dan sampel')}, manakala ${isi('Pengarang C (Tahun)')} melaporkan ${isi('dapatan yang berbeza')}.`, `Perbezaan ini berpunca daripada ${isi('kaedah, skala atau konteks')}.`] },
      { label: 'Tema kedua', saham: 2, ayat: [isi('tema kedua, contohnya faktor yang mempengaruhi ' + s + ', dengan corak yang sama: dapatan selari, dapatan bercanggah dan punca perbezaan') + '.'] },
      { label: 'Konteks tempatan', saham: 2, ayat: [`Di Malaysia, ${isi('dapatan kajian tempatan tentang ' + s + ', dengan lokasi dan sampel')} ${ruj('dua sumber')}.`] },
      { label: 'Rumusan: sudah dan belum dikaji', ayat: [`Secara ringkas, kajian lepas telah meneliti ${isi('perkara yang sudah dikaji')}.`, `Sebaliknya, ${isi('perkara yang masih kurang diteliti')} dalam konteks ${k.K} masih kurang diberi perhatian.`] }
    ]
  };
};
P['b2.hubungan'] = ({ t, m, k, a1 }) => {
  const [ia, ib] = String(a1 || '').split('>'); const A = m.cari(ia), B = m.cari(ib); if (!A || !B) return null;
  const r = jajaran(t).find(x => x.k === a1); const H = r ? r.label : ''; const a = A.sing || A.nama, b = B.sing || B.nama;
  return {
    label: 'Hubungan antara dua pemboleh ubah', berat: 12,
    fungsi: `Mensintesis bukti empirikal tentang hubungan antara ${A.nama} dengan ${B.nama}${H ? ' dan menjustifikasi hipotesis ' + H : ''}.`,
    masuk: [`Kajian yang menguji hubungan ${a} dengan ${b} secara langsung`, 'Arah, kekuatan dan konteks dapatan', 'Dapatan yang bercanggah dan puncanya', 'Ayat jangkaan yang membawa kepada hipotesis'],
    jangan: [[`Kajian tentang ${a} atau ${b} secara berasingan`, 'subseksyen kajian lepas pemboleh ubah berkenaan'], ['Kajian tentang peranan perantara', 'subseksyen perantara'], ['Pernyataan hipotesis rasmi', 'Bab 1, Soalan dan Hipotesis Kajian']],
    henti: `Pembaca boleh meramalkan arah hipotesis${H ? ' ' + H : ''} daripada bukti yang dibentangkan. Berhenti selepas ayat jangkaan.`,
    rekod: { pu: [A.id, B.id], kedua: true },
    gerakan: [
      { label: 'Bukti yang menyokong', saham: 3, ayat: [`Beberapa kajian melaporkan bahawa ${A.nama} berkait secara positif dengan ${B.nama} ${ruj('tiga hingga enam sumber')}.`, `${isi('Pengarang A (Tahun)')} mendapati ${isi('dapatan, dengan pekali, negara dan sampel')}, selari dengan ${isi('Pengarang B (Tahun)')} dalam ${isi('latar')}.`] },
      { label: 'Bukti yang bercanggah atau terhad', saham: 2, ayat: [`Walau bagaimanapun, ${isi('Pengarang C (Tahun)')} melaporkan ${isi('dapatan yang lemah, tidak signifikan atau bersyarat')}.`, `Perbezaan ini berpunca daripada ${isi('kaedah, pengukuran atau konteks')}.`] },
      { label: 'Kedudukan konteks kajian', saham: 2, ayat: [`Bukti tersebut kebanyakannya diperoleh daripada ${isi('latar yang sudah dikaji')}, manakala kajian dalam konteks ${k.K} masih terhad ${ruj('satu ulasan atau kluster kajian')}.`] },
      { label: 'Jangkaan', ayat: [(t.gaya || {}).hipotesis === 'nol' && H ? `Berdasarkan bukti tersebut, ${hubung(t).frasa(a, b)} dalam kalangan ${k.RK} diuji melalui ${H}.` : `Berdasarkan bukti tersebut, ${a} dijangka ${hubung(t).v} ${b} dalam kalangan ${k.RK}${H ? ' (' + H + ')' : ''}.`] }
    ]
  };
};
P['b2.perantara'] = ({ t, m, k, a1, kd }) => {
  const M = m.cari(a1) || m.M; if (!M || !m.Y) return null; const X = m.X[0]; const r = jajaran(t).find(x => x.jenis === 'perantara'); const H = r ? r.label : '';
  const x = X.sing || X.nama, y = m.Y.sing || m.Y.nama, md = M.sing || M.nama;
  return {
    label: 'Peranan perantara', berat: 12,
    fungsi: `Menghujahkan sebab ${M.nama} dijangka menjadi saluran antara ${X.nama} dengan ${m.Y.nama}, berdasarkan teori dan bukti.`,
    masuk: [`Logik rantaian: ${x} membentuk ${md}, dan ${md} membentuk ${y}`, 'Kajian yang menguji konstruk ini atau konstruk serupa sebagai perantara', 'Kaedah pengujian pengantaraan dalam kajian tersebut', 'Ayat jangkaan'],
    jangan: [[`Ulangan penuh bukti laluan ${x} ke ${md} dan ${md} ke ${y}`, 'subseksyen hubungan; rujuk silang sahaja'], ['Prosedur bootstrapping', 'Bab 3, Analisis Kesan Perantara']],
    henti: 'Rantaian logik lengkap dan sekurang-kurangnya dua kajian pengantaraan dibandingkan. Berhenti selepas ayat jangkaan.',
    rekod: { pu: m.pu.map(v => v.id), kedua: false, perantara: true },
    gerakan: [
      { label: 'Logik rantaian', saham: 2, ayat: [`${awal(X.nama)} dijangka mempengaruhi ${m.Y.nama} bukan sahaja secara langsung, tetapi juga melalui ${M.nama}.`, `Logiknya, ${isi('cara ' + x + ' membentuk ' + md)}, dan seterusnya ${isi('cara ' + md + ' membentuk ' + y)} ${ruj('sandaran teori')}.`] },
      { label: 'Bukti pengantaraan', saham: 3, ayat: [`${isi('Pengarang A (Tahun)')} mendapati ${isi('konstruk perantara')} mengantara hubungan antara ${isi('pemboleh ubah bebas')} dengan ${isi('pemboleh ubah bersandar')} dalam ${isi('latar')}.`, `${isi('Pengarang B (Tahun)')} pula melaporkan ${isi('jenis pengantaraan yang berbeza')}.`, `Perbezaan jenis pengantaraan ini berkait dengan kaedah ujian yang digunakan, iaitu ${isi('contohnya pendekatan langkah sebab akibat lawan bootstrapping')}.`] },
      { label: 'Jurang dan jangkaan', saham: 2, ayat: [`Kajian yang menguji ${md} sebagai perantara antara ${x} dengan ${y} dalam konteks ${k.K} masih terhad ${ruj('satu ulasan atau kluster kajian')}.`, (t.gaya || {}).hipotesis === 'nol' && H ? `Oleh itu, peranan ${md} sebagai perantara antara ${x} dengan ${y} diuji melalui ${H}.` : `Oleh itu, ${md} dijangka mengantara hubungan antara ${x} dengan ${y}${H ? ' (' + H + ')' : ''}.`] }
    ]
  };
};
P['b2.kumpulan'] = ({ t, m, k }) => {
  const kp = t.kumpulan || {}; const asas = kp.asas || isi('asas perbandingan');
  return {
    label: 'Perbezaan antara kumpulan', berat: 3,
    fungsi: `Menunjukkan sebab ${asas} wajar dibandingkan dalam kajian ini.`,
    masuk: ['Dapatan kajian lepas tentang perbezaan antara kumpulan', 'Punca perbezaan yang dihujahkan dalam literatur', 'Ayat jangkaan'],
    jangan: [['Data profil responden', 'Bab 4'], ['Kaedah perbandingan', 'Bab 3']],
    henti: 'Dua hingga tiga perenggan. Berhenti selepas ayat yang menjustifikasi perbandingan.',
    gerakan: [{ label: 'Bukti dan punca', saham: 2, ayat: [`Kajian lepas melaporkan perbezaan ${isi('pemboleh ubah yang berbeza')} antara ${k.ins} ${kp.a || isi('kumpulan pertama')} dengan ${k.ins} ${kp.b || isi('kumpulan kedua')} ${ruj('tiga sumber')}.`, `Perbezaan ini dikaitkan dengan ${isi('punca, contohnya capaian infrastruktur atau sokongan')}.`] }, { label: 'Justifikasi perbandingan', ayat: [`Oleh itu, kajian ini membandingkan ${senaraiDan(m.X.concat([m.M, m.Y]).filter(Boolean).map(v => v.sing || v.nama))} berdasarkan ${asas}.`] }]
  };
};
P['b2.rumusan'] = ({ m }) => ({
  label: 'Rumusan bab', berat: 1.5,
  fungsi: 'Merumuskan perkara yang sudah diketahui dan jurang yang tinggal, selari dengan Pernyataan Masalah.',
  masuk: ['Dua hingga tiga ayat rumusan sorotan', 'Satu ayat jurang yang sama dengan jurang dalam Bab 1', 'Satu ayat jambatan ke Bab 3'],
  jangan: [['Jurang baharu yang tidak disebut dalam Bab 1', 'selaraskan dengan Pernyataan Masalah'], ['Sitasi baharu', 'seksyen yang berkaitan']],
  henti: 'Satu hingga dua perenggan.',
  gerakan: [{ label: 'Rumusan dan jambatan', ayat: [`Bab ini telah menyoroti konsep, definisi dan model bagi ${senaraiDan(m.urut.map(v => v.nama))}, teori sandaran serta kajian lepas tentang hubungan antara pemboleh ubah tersebut.`, `Sorotan ini menunjukkan ${isi('satu ayat rumusan jurang yang selari dengan Pernyataan Masalah')}.`, 'Bab seterusnya menghuraikan metodologi kajian.'] }]
});

/* ---------- Bab 3 ---------- */
P['b3.pendahuluan'] = ({ ctx }) => ({
  label: 'Pembuka bab', berat: 1,
  fungsi: 'Memberitahu pembaca perkara yang dihuraikan dalam bab metodologi dan urutannya.',
  masuk: ['Satu ayat tujuan bab', 'Susunan subtopik mengikut urutan sebenar'],
  jangan: [['Ulangan pernyataan masalah', 'Bab 1'], ['Keputusan kajian rintis', 'Kajian Rintis']],
  henti: 'Satu perenggan.',
  gerakan: [{ label: 'Tujuan dan susunan bab', ayat: ['Bab ini menghuraikan kaedah yang digunakan untuk menjawab soalan kajian.', susunan(ctx)] }]
});
P['b3.reka'] = ({ t, m, k, kd, hb }) => ({
  label: 'Reka bentuk kajian', berat: 2.5,
  fungsi: 'Menyatakan reka bentuk kajian dan menjustifikasinya berdasarkan soalan kajian.',
  masuk: ['Pendekatan dan reka bentuk', 'Justifikasi berdasarkan soalan kajian', 'Unit analisis'],
  jangan: [['Huraian umum tentang semua jenis reka bentuk', 'gugurkan'], ['Prosedur persampelan', 'Populasi dan Sampel Kajian'], ['Teknik analisis', 'Kaedah Analisis Data']],
  henti: 'Pembaca tahu reka bentuk yang dipilih dan sebab reka bentuk itu sesuai dengan soalan kajian.',
  gerakan: [{ label: 'Reka bentuk dan justifikasi', ayat: [`Kajian ini menggunakan pendekatan ${kd.pendekatan || isi('pendekatan kajian')} dengan reka bentuk ${kd.reka || isi('reka bentuk kajian')}.`, `Reka bentuk ini dipilih kerana kajian bertujuan menguji ${hb.n} antara pemboleh ubah dalam populasi yang besar pada satu tempoh pengumpulan data ${ruj('sumber kaedah, contohnya Creswell dan Creswell (2018)')}.`, `Unit analisis kajian ini ialah ${k.res}.`] }]
});
P['b3.falsafah'] = ({ kd, d }) => ({
  label: 'Falsafah kajian', berat: 3,
  fungsi: 'Menyatakan falsafah penyelidikan dan kesannya terhadap pilihan kaedah.',
  masuk: ['Falsafah yang dipegang dan andaian terasnya', 'Kaitan falsafah dengan pendekatan deduktif dan pengukuran berangka'],
  jangan: [['Perbahasan panjang tentang semua paradigma', 'ringkaskan kepada satu perenggan perbandingan'], ['Huraian reka bentuk', 'seksyen reka bentuk']],
  henti: 'Dua hingga tiga perenggan. Setiap andaian dikaitkan dengan satu keputusan kaedah.',
  gerakan: [
    { label: 'Falsafah dan andaian', ayat: [`Kajian ini bersandarkan falsafah ${kd.falsafah || isi('falsafah, contohnya pasca positivisme')}, yang berpegang bahawa ${isi('andaian tentang realiti dan cara pengetahuan diperoleh, dalam satu ayat')} ${ruj('sumber kaedah')}.`] },
    { label: 'Kesan terhadap kaedah', ayat: [`Selaras dengan falsafah ini, ${d} menggunakan pendekatan deduktif: hipotesis dibina daripada teori dan literatur, kemudian diuji dengan data.`, 'Setiap konstruk diukur secara berangka supaya hubungan antaranya boleh diuji secara statistik.'] }
  ]
});
P['b3.strategi'] = ({ kd, d }) => ({
  label: 'Pendekatan dan strategi', berat: 3,
  fungsi: 'Menjustifikasi pendekatan kuantitatif dan strategi tinjauan berbanding pilihan lain.',
  masuk: ['Sebab pendekatan dipilih', 'Sebab strategi tinjauan dengan soal selidik sesuai', 'Had strategi ini'],
  jangan: [['Butiran instrumen', 'Instrumen Kajian'], ['Butiran persampelan', 'Kaedah Persampelan']],
  henti: 'Dua perenggan. Berhenti selepas menyatakan had strategi yang dipilih.',
  gerakan: [{ label: 'Justifikasi', ayat: [`Pendekatan ${kd.pendekatan || isi('pendekatan')} dipilih kerana semua pemboleh ubah diukur secara berangka dan hubungan antaranya diuji secara statistik.`, `Strategi tinjauan dengan soal selidik membolehkan ${d} mengumpulkan data daripada sampel yang besar dalam tempoh yang singkat ${ruj('sumber kaedah')}.`, `Tiada pemboleh ubah yang dimanipulasi; ${d} mengukur keadaan sedia ada.`] }, { label: 'Had strategi', ayat: [`Strategi ini tidak membolehkan ${isi('had utama, contohnya penerokaan mendalam tentang sebab di sebalik jawapan responden')}.`] }]
});
P['b3.popsampel'] = () => ({
  label: 'Pembuka populasi dan sampel', berat: 0.5,
  fungsi: 'Memperkenalkan tiga perkara: populasi, saiz sampel dan kaedah persampelan.',
  masuk: ['Satu ayat pembuka'], jangan: [['Butiran', 'subseksyen masing-masing']], henti: 'Satu ayat sudah memadai.',
  gerakan: [{ label: 'Pembuka', ayat: ['Bahagian ini menghuraikan populasi kajian, saiz sampel dan kaedah persampelan.'] }]
});
P['b3.populasi'] = ({ t, k, kd }) => {
  const kp = t.kumpulan || {};
  return {
    label: 'Populasi kajian', berat: 3,
    fungsi: 'Mentakrifkan populasi sasaran dan rangka persampelan.',
    masuk: ['Takrif populasi', 'Bilangan dan sumber data rasmi', 'Rangka persampelan', 'Pecahan mengikut strata, jika ada'],
    jangan: [['Cara sampel dipilih', 'Kaedah Persampelan'], ['Profil responden sebenar', 'Bab 4']],
    henti: 'Pembaca tahu siapa populasi, berapa bilangannya dan dari mana angka itu diperoleh.',
    gerakan: [{ label: 'Takrif dan bilangan', ayat: [`Populasi kajian ini ialah ${k.RK}${kd.N ? ', iaitu seramai ' + ribu(kd.N) + ' orang' : ', iaitu seramai ' + isi('bilangan populasi dan tarikh data')} ${ruj('sumber rasmi data populasi')}.`, `Populasi ini dipilih kerana ${isi('sebab, contohnya responden mengalami kepimpinan ' + k.pem + ' secara langsung')}.`].concat(kp.ada ? [`Populasi dibahagikan mengikut ${kp.asas || isi('asas strata')}, iaitu ${kp.a || isi('kumpulan pertama')} dan ${kp.b || isi('kumpulan kedua')}, dengan ${isi('bilangan bagi setiap kumpulan')}.`] : []) }, { label: 'Rangka persampelan', ayat: [`Rangka persampelan kajian ini ialah ${isi('senarai yang digunakan, contohnya senarai sekolah dan bilangan guru daripada pihak berkuasa pendidikan')}.`] }]
  };
};
P['b3.saiz'] = ({ t, k, kd, d }) => ({
  label: 'Saiz sampel', berat: 3,
  fungsi: 'Menjustifikasi saiz sampel berdasarkan populasi dan keperluan analisis.',
  masuk: ['Kaedah penentuan saiz sampel', 'Saiz minimum dan saiz yang disasarkan', 'Keperluan teknik analisis', 'Tambahan bagi soal selidik yang tidak dipulangkan'],
  jangan: [['Kadar pulangan sebenar', 'Bab 4'], ['Langkah pemilihan responden', 'Kaedah Persampelan']],
  henti: 'Saiz sampel dijustifikasi dari dua sudut: populasi dan teknik analisis.',
  gerakan: [{ label: 'Penentuan saiz', ayat: [`Saiz sampel ditentukan berdasarkan ${kd.kaedahSaiz || isi('kaedah, contohnya jadual penentuan saiz sampel atau analisis kuasa')} ${ruj('sumber kaedah, contohnya Krejcie dan Morgan (1970)')}.`, `Bagi populasi seramai ${kd.N ? ribu(kd.N) : isi('bilangan populasi')} orang, saiz sampel minimum ialah ${kd.n ? ribu(kd.n) : isi('saiz sampel')} orang.`, `Saiz ini juga memenuhi keperluan ${namaSem(t)}, iaitu ${isi('syarat, contohnya nisbah responden kepada parameter')} ${ruj('sumber kaedah')}.`, `Bagi menampung soal selidik yang tidak dipulangkan atau tidak lengkap, ${d} mengedarkan ${isi('bilangan')} soal selidik kepada ${k.res}.`] }]
});
P['b3.pensampelan'] = ({ t, kd }) => {
  const kp = t.kumpulan || {};
  return {
    label: 'Kaedah persampelan', berat: 4,
    fungsi: 'Menerangkan langkah pemilihan sampel dengan cukup terperinci untuk diulang oleh pengkaji lain.',
    masuk: ['Nama teknik persampelan', 'Langkah pemilihan mengikut peringkat', 'Justifikasi teknik', 'Cara strata diwakili'],
    jangan: [['Definisi umum setiap teknik persampelan', 'gugurkan'], ['Bilangan responden sebenar', 'Bab 4']],
    henti: 'Pengkaji lain boleh mengulang pemilihan sampel dengan membaca seksyen ini sahaja.',
    gerakan: [
      { label: 'Teknik dan langkah', saham: 2, ayat: [`Kajian ini menggunakan ${kd.teknik || isi('teknik persampelan')}.`, `Pada peringkat pertama, ${isi('unit yang dipilih dan caranya, contohnya daerah')}.`, `Pada peringkat kedua, ${isi('unit yang dipilih dan caranya, contohnya sekolah')}.`, `Pada peringkat ketiga, ${isi('cara responden dipilih di setiap sekolah')}.`] },
      { label: 'Justifikasi', ayat: [`Teknik ini dipilih kerana ${isi('sebab, contohnya populasi tersebar dan senarai lengkap responden tidak tersedia')} ${ruj('sumber kaedah')}.`].concat(kd.strata || kp.ada ? [`Strata ditetapkan mengikut ${kd.strata || kp.asas || isi('asas strata')} supaya setiap kumpulan diwakili secara berkadar.`] : []) }
    ]
  };
};
P['b3.instrumen'] = ({ m, kd }) => {
  const ji = jumlahItem(m);
  return {
    label: 'Pembuka instrumen', berat: 2,
    fungsi: 'Memberikan gambaran keseluruhan instrumen: bahagian, bilangan item dan skala.',
    masuk: ['Bilangan item dan bahagian', 'Skala pengukuran', 'Satu jadual ringkas struktur instrumen'],
    jangan: [['Sumber dan proses pembinaan item', 'Pembangunan Instrumen Kajian'], ['Nilai kesahan dan kebolehpercayaan', 'subseksyen masing-masing']],
    henti: 'Pembaca tahu rupa instrumen secara keseluruhan.',
    gerakan: [{ label: 'Gambaran instrumen', ayat: [`Data dikumpulkan menggunakan satu set soal selidik yang mengandungi ${ji || isi('jumlah')} item konstruk dan ${isi('bilangan')} item demografi.`, `Semua item konstruk diukur dengan ${kd.skala || isi('skala pengukuran')}.`, `Jadual ${isi('nombor jadual')} menunjukkan struktur instrumen.`], jadual: { kepala: ['Bahagian', 'Kandungan', 'Bilangan item'], baris: [['A', 'Maklumat demografi', isi('bilangan')]].concat(m.X.concat([m.M, m.Y]).filter(Boolean).map((v, i) => [String.fromCharCode(66 + i), tajukHuruf(v.nama), v.item || isi('bilangan')])) } }]
  };
};
P['b3.bina'] = ({ m }) => ({
  label: 'Pembangunan instrumen', berat: 4,
  fungsi: 'Menerangkan asal item dan langkah pembinaan atau adaptasi instrumen.',
  masuk: ['Langkah pembangunan instrumen mengikut urutan', 'Kerangka sumber bagi setiap konstruk', 'Prosedur terjemahan atau adaptasi, jika berkenaan'],
  jangan: [['Keputusan kesahan dan kebolehpercayaan', 'subseksyen masing-masing'], ['Senarai item penuh', 'lampiran']],
  henti: 'Setiap konstruk mempunyai sumber item yang dinyatakan.',
  gerakan: [
    { label: 'Langkah pembangunan', ayat: [`Instrumen kajian dibangunkan melalui ${isi('bilangan')} langkah, iaitu ${isi('contohnya pengenalpastian kerangka, penjanaan item, terjemahan, semakan pakar dan kajian rintis')} ${ruj('sumber kaedah pembangunan instrumen')}.`] },
    { label: 'Sumber item setiap konstruk', saham: 2, ayat: m.X.concat([m.M, m.Y]).filter(Boolean).map(v => `Item ${v.nama} dibina berdasarkan ${kerangkaPu(v)}.`) },
    { label: 'Terjemahan dan adaptasi', ayat: [isi('prosedur terjemahan atau adaptasi, contohnya terjemahan ke hadapan dan ke belakang oleh panel, jika berkenaan') + '.'] }
  ]
});
P['b3.item'] = ({ m }) => ({
  label: 'Spesifikasi instrumen', berat: 3,
  fungsi: 'Menunjukkan taburan item mengikut konstruk dan dimensi.',
  masuk: ['Jadual spesifikasi: konstruk, dimensi, bilangan item dan nombor item', 'Contoh satu item bagi setiap konstruk'],
  jangan: [['Senarai item penuh', 'lampiran'], ['Keputusan analisis item', 'Kajian Rintis']],
  henti: 'Jumlah item dalam jadual sama dengan jumlah item instrumen.',
  gerakan: [{ label: 'Jadual spesifikasi', ayat: [`Jadual ${isi('nombor jadual')} menunjukkan spesifikasi instrumen mengikut konstruk dan dimensi.`], jadual: { kepala: ['Konstruk', 'Dimensi', 'Bilangan item'], baris: [].concat(...m.X.concat([m.M, m.Y]).filter(Boolean).map(v => (v.dimensi.length ? v.dimensi : [isi('dimensi')]).map((dm, i) => [i === 0 ? tajukHuruf(v.nama) + (v.item ? ' (' + v.item + ' item)' : '') : '', dm, isi('bilangan')]))) } }]
});
P['b3.kesahan'] = ({ kd }) => ({
  label: 'Kesahan instrumen', berat: 4,
  fungsi: 'Melaporkan cara kesahan instrumen ditentukan sebelum kajian sebenar.',
  masuk: ['Kesahan kandungan: bilangan pakar, bidang kepakaran dan nilai Indeks Kesahan Kandungan', 'Kesahan muka', 'Rancangan kesahan konstruk'],
  jangan: [['Keputusan analisis faktor pengesahan kajian sebenar', 'Bab 4, Penilaian Model Pengukuran'], ['Definisi umum jenis kesahan yang panjang', 'ringkaskan kepada satu ayat setiap jenis']],
  henti: 'Setiap jenis kesahan mempunyai prosedur dan keputusan atau rancangan yang jelas.',
  gerakan: [
    { label: 'Kesahan kandungan', saham: 2, ayat: [`Kesahan kandungan instrumen dinilai oleh ${kd.bilPakar || isi('bilangan')} orang pakar dalam bidang ${isi('bidang kepakaran')}.`, `Setiap pakar menilai kerelevanan setiap item, dan Indeks Kesahan Kandungan (CVI) dikira bagi setiap item dan bagi keseluruhan skala ${ruj('sumber kaedah, contohnya Lynn (1986) atau Polit dan Beck (2006)')}.`, `Item dengan nilai CVI di bawah ${isi('ambang yang ditetapkan')} disemak semula atau digugurkan.`, kd.cvi ? `Nilai CVI keseluruhan ialah ${stat(kd.cvi)}.` : isi('nilai CVI item dan skala selepas semakan pakar') + '.'] },
    { label: 'Kesahan muka', ayat: [`Kesahan muka dinilai melalui ${isi('prosedur, contohnya semakan oleh beberapa orang responden yang serupa dengan sampel')}.`] },
    { label: 'Kesahan konstruk', ayat: ['Kesahan konstruk diuji melalui analisis faktor dalam kajian rintis dan analisis faktor pengesahan (CFA) dalam kajian sebenar.'] }
  ]
});
P['b3.kebolehpercayaan'] = ({ kd }) => ({
  label: 'Kebolehpercayaan instrumen', berat: 2.5,
  fungsi: 'Melaporkan ketekalan dalaman instrumen berdasarkan kajian rintis.',
  masuk: ['Kaedah yang digunakan', 'Ambang penerimaan dan sumbernya', 'Nilai bagi setiap konstruk dan dimensi'],
  jangan: [['Kebolehpercayaan komposit kajian sebenar', 'Bab 4'], ['Huraian prosedur kajian rintis', 'Kajian Rintis']],
  henti: 'Setiap konstruk mempunyai nilai alpha yang dilaporkan.',
  gerakan: [{ label: 'Kaedah dan keputusan', ayat: ['Kebolehpercayaan instrumen dinilai melalui ketekalan dalaman dengan nilai Cronbach Alpha.', `Nilai alpha ${isi('ambang, contohnya .70')} atau lebih diterima sebagai memuaskan ${ruj('sumber ambang')}.`, kd.alpha ? `Dalam kajian rintis, nilai alpha bagi setiap konstruk ialah ${kd.alpha}.` : isi('nilai alpha setiap konstruk dan dimensi dalam kajian rintis') + '.', 'Dalam kajian sebenar, kebolehpercayaan komposit (CR) turut dilaporkan sebagai sebahagian daripada penilaian model pengukuran.'] }]
});
P['b3.kejelasan'] = ({ k }) => ({
  label: 'Kejelasan item', berat: 2,
  fungsi: 'Menunjukkan bahawa item difahami oleh responden sebagaimana yang dimaksudkan.',
  masuk: ['Prosedur semakan kejelasan', 'Jenis pindaan yang dibuat', 'Bilangan item yang dipinda'],
  jangan: [['Keputusan statistik kajian rintis', 'Kajian Rintis'], ['Penilaian pakar kandungan', 'Kesahan Instrumen Kajian']],
  henti: 'Satu hingga dua perenggan, dengan sekurang-kurangnya satu contoh pindaan.',
  gerakan: [{ label: 'Prosedur dan pindaan', ayat: [`Kejelasan item dinilai melalui ${isi('prosedur, contohnya semakan bahasa oleh pakar bahasa dan temu bual kognitif dengan beberapa orang ' + k.res)}.`, `Item yang mengelirukan dimurnikan dari segi ${isi('istilah, panjang ayat atau contoh')}.`, isi('bilangan item yang dipinda dan satu contoh pindaan') + '.'] }]
});
P['b3.rintis'] = ({ k, kd }) => ({
  label: 'Kajian rintis', berat: 4,
  fungsi: 'Melaporkan pelaksanaan dan keputusan kajian rintis serta perubahan yang dibuat selepasnya.',
  masuk: ['Bilangan dan ciri responden rintis', 'Tujuan kajian rintis', 'Keputusan analisis item dan analisis faktor, jika dijalankan', 'Perubahan pada instrumen'],
  jangan: [['Dapatan kajian sebenar', 'Bab 4'], ['Responden rintis yang sama dengan sampel sebenar', 'nyatakan bahawa mereka dikecualikan']],
  henti: 'Pembaca tahu instrumen akhir yang dibawa ke kajian sebenar.',
  gerakan: [
    { label: 'Pelaksanaan', ayat: [`Kajian rintis dijalankan terhadap ${kd.rintisN ? ribu(kd.rintisN) : isi('bilangan')} orang ${k.res} di ${isi('lokasi')} yang tidak terlibat dalam kajian sebenar.`, 'Kajian rintis bertujuan menilai kejelasan item, tempoh menjawab dan kebolehpercayaan awal instrumen.'] },
    { label: 'Keputusan', saham: 2, ayat: [isi('keputusan analisis faktor, jika dijalankan: nilai KMO, ujian Bartlett, bilangan faktor dan item yang digugurkan') + '.', `Berdasarkan kajian rintis, ${isi('bilangan')} item dikekalkan bagi kajian sebenar.`] }
  ]
});
P['b3.prosedur'] = ({ k, kd }) => ({
  label: 'Prosedur pengumpulan data', berat: 4,
  fungsi: 'Menerangkan langkah pengumpulan data mengikut urutan masa.',
  masuk: ['Kelulusan yang diperoleh, mengikut urutan', 'Cara soal selidik ditadbir dan tempohnya', 'Langkah susulan bagi meningkatkan kadar pulangan'],
  jangan: [['Butiran etika yang panjang', 'Pertimbangan Etika'], ['Kadar pulangan sebenar', 'Bab 4']],
  henti: 'Langkah dari kelulusan hingga data diterima sudah lengkap dan berurutan.',
  gerakan: [
    { label: 'Kelulusan', ayat: [`Pengumpulan data dijalankan selepas kelulusan diperoleh daripada ${kd.kelulusan || isi('pihak yang meluluskan, mengikut urutan')}.`] },
    { label: 'Pentadbiran soal selidik', saham: 2, ayat: [`Soal selidik ditadbir secara ${kd.tadbir || isi('dalam talian atau bercetak')} dalam tempoh ${kd.tempoh || isi('tempoh pengumpulan data')}.`, isi('langkah pentadbiran: cara sekolah dihubungi, cara soal selidik diedarkan dan dikutip, serta peringatan susulan') + '.', `Penyertaan ${k.res} bersifat sukarela, dan persetujuan termaklum diperoleh sebelum responden menjawab.`] }
  ]
});
P['b3.analisis'] = ({ kd }) => ({
  label: 'Pembuka analisis data', berat: 1,
  fungsi: 'Memberikan gambaran peringkat analisis dan perisian yang digunakan.',
  masuk: ['Peringkat analisis', 'Perisian'], jangan: [['Butiran setiap analisis', 'subseksyen masing-masing']], henti: 'Satu perenggan.',
  gerakan: [{ label: 'Pembuka', ayat: ['Data dianalisis dalam tiga peringkat, iaitu penyediaan dan pemeriksaan awal data, analisis statistik deskriptif dan analisis statistik inferensi.', `Analisis dijalankan dengan ${kd.perisian || isi('perisian')}.`] }]
});
P['b3.awal'] = ({ k }) => ({
  label: 'Pemeriksaan awal data', berat: 4,
  fungsi: 'Menerangkan pemeriksaan yang dibuat sebelum analisis utama dan kriteria yang digunakan.',
  masuk: ['Data hilang', 'Data terpencil', 'Normaliti', 'Multikolineariti', 'Bias kaedah sepunya'],
  jangan: [['Keputusan pemeriksaan', 'Bab 4, Penyediaan dan Pemeriksaan Data'], ['Huraian teori statistik', 'ringkaskan']],
  henti: 'Setiap pemeriksaan mempunyai kaedah dan kriteria penerimaan yang bersumber.',
  gerakan: [
    { label: 'Data hilang, data terpencil dan normaliti', saham: 2, ayat: ['Sebelum analisis utama, data diperiksa dari segi data hilang, data terpencil, normaliti dan multikolineariti.', `Data hilang ${isi('kaedah pengendalian')}, manakala data terpencil dikesan melalui ${isi('kaedah, contohnya jarak Mahalanobis')}.`, `Normaliti dinilai melalui nilai kepencongan dan kurtosis, dengan julat ${isi('julat yang diterima')} ${ruj('sumber ambang')}.`] },
    { label: 'Bias kaedah sepunya', ayat: [`Bias kaedah sepunya diperiksa melalui ${isi('kaedah, contohnya ujian faktor tunggal Harman')} kerana semua pemboleh ubah dilaporkan oleh ${k.res} yang sama ${ruj('sumber kaedah, contohnya Podsakoff et al. (2003)')}.`] }
  ]
});
P['b3.deskriptif'] = ({ t }) => {
  const r = jajaran(t).find(x => x.jenis === 'tahap');
  return {
    label: 'Analisis deskriptif', berat: 2,
    fungsi: 'Menyatakan statistik deskriptif yang digunakan dan cara tahap ditafsir.',
    masuk: ['Statistik yang digunakan', 'Soalan kajian yang dijawab', 'Julat tafsiran tahap dan sumbernya'],
    jangan: [['Keputusan deskriptif', 'Bab 4']],
    henti: 'Julat tafsiran tahap dinyatakan bersama sumbernya.',
    gerakan: [{ label: 'Statistik dan tafsiran', ayat: [`Statistik deskriptif, iaitu kekerapan, peratusan, min dan sisihan piawai, digunakan untuk menghuraikan profil responden${r ? ' dan menjawab soalan kajian ' + r.no : ''}.`, `Tahap setiap pemboleh ubah ditafsir berdasarkan ${isi('julat skor min dan tafsirannya, contohnya rendah, sederhana dan tinggi')} ${ruj('sumber julat tafsiran')}.`] }]
  };
};
P['b3.inferensi'] = ({ t }) => {
  const r = jajaran(t).filter(x => x.label);
  return {
    label: 'Pembuka analisis inferensi', berat: 3,
    fungsi: 'Menjustifikasi teknik analisis inferensi dan menerangkan peringkat pelaksanaannya.',
    masuk: ['Teknik analisis dan hipotesis yang diuji', 'Sebab teknik itu dipilih', 'Dua peringkat: model pengukuran dan model struktur'],
    jangan: [['Kriteria setiap peringkat', 'subseksyen masing-masing'], ['Keputusan', 'Bab 4']],
    henti: 'Pembaca tahu teknik, sebab dan urutan analisis.',
    gerakan: [{ label: 'Teknik dan justifikasi', ayat: [`Analisis inferensi menggunakan ${namaSem(t)} bagi menguji hipotesis ${julatLabel(r) || isi('label hipotesis')}.`, `Teknik ini dipilih kerana ${isi('sebab, contohnya kajian menguji model yang dibina daripada teori dan menilai kesepadanan model secara keseluruhan')} ${ruj('sumber kaedah')}.`, `Analisis dijalankan dalam dua peringkat, iaitu penilaian model pengukuran, diikuti penilaian model struktur ${ruj('sumber kaedah, contohnya Anderson dan Gerbing (1988)')}.`] }]
  };
};
P['b3.cfa'] = () => ({
  label: 'Analisis faktor pengesahan', berat: 3,
  fungsi: 'Menyatakan cara model pengukuran dinilai dan kriteria penerimaannya.',
  masuk: ['Tujuan analisis faktor pengesahan', 'Ambang muatan faktor', 'Indeks kesepadanan model dan ambangnya'],
  jangan: [['Keputusan muatan faktor dan indeks', 'Bab 4, Penilaian Model Pengukuran']],
  henti: 'Setiap kriteria mempunyai ambang dan sumber.',
  gerakan: [{ label: 'Kriteria model pengukuran', ayat: ['Analisis faktor pengesahan (CFA) dijalankan bagi menilai sama ada item mengukur konstruk yang ditetapkan.', `Item dengan muatan faktor di bawah ${isi('ambang, contohnya .60')} dipertimbangkan untuk digugurkan ${ruj('sumber ambang')}.`, `Kesepadanan model dinilai berdasarkan ${isi('indeks dan ambang, contohnya RMSEA, CFI, TLI dan khi kuasa dua ternormal')} ${ruj('sumber ambang, contohnya Hu dan Bentler (1999)')}.`] }]
});
P['b3.kesahankonstruk'] = () => ({
  label: 'Kesahan dan kebolehpercayaan konstruk', berat: 3,
  fungsi: 'Menyatakan kriteria kesahan menumpu, kesahan mencapah dan kebolehpercayaan konstruk.',
  masuk: ['Kesahan menumpu dan ambangnya', 'Kesahan mencapah dan kaedahnya', 'Kebolehpercayaan komposit dan ambangnya'],
  jangan: [['Nilai sebenar', 'Bab 4'], ['Kesahan kandungan', 'Kesahan Instrumen Kajian']],
  henti: 'Tiga kriteria, tiga ambang, tiga sumber.',
  gerakan: [{ label: 'Kriteria', ayat: [`Kesahan menumpu dinilai melalui purata varians diekstrak (AVE), dengan nilai ${isi('ambang, contohnya .50')} atau lebih ${ruj('sumber ambang, contohnya Fornell dan Larcker (1981)')}.`, `Kesahan mencapah dinilai melalui ${isi('kaedah, contohnya kriteria Fornell dan Larcker atau nisbah HTMT')} ${ruj('sumber kaedah')}.`, `Kebolehpercayaan konstruk dinilai melalui kebolehpercayaan komposit (CR), dengan nilai ${isi('ambang, contohnya .70')} atau lebih ${ruj('sumber ambang')}.`] }]
});
P['b3.laluan'] = ({ t, m, kd }) => {
  const r = jajaran(t).filter(x => x.jenis === 'langsung'); const en = [m.M, m.Y].filter(Boolean).map(v => v.sing || v.nama);
  return {
    label: 'Analisis laluan dan model struktur', berat: 3,
    fungsi: 'Menyatakan cara hipotesis kesan langsung diuji dalam model struktur.',
    masuk: ['Hipotesis yang diuji', 'Statistik yang dilaporkan bagi setiap laluan', 'Aras signifikan', 'Kuasa penerangan model'],
    jangan: [['Keputusan pekali laluan', 'Bab 4, Penilaian Model Struktur'], ['Pengujian pengantaraan', 'Analisis Kesan Perantara']],
    henti: 'Pembaca tahu statistik yang akan dilaporkan bagi setiap hipotesis.',
    gerakan: [{ label: 'Pengujian kesan langsung', ayat: [`Selepas model pengukuran diterima, model struktur dianggarkan bagi menguji hipotesis ${julatLabel(r) || isi('label hipotesis')}.`, `Setiap laluan dinilai berdasarkan pekali laluan piawai, nisbah kritikal dan nilai p pada aras signifikan ${kd.aras || isi('aras signifikan')}.`, `Kuasa penerangan model dilaporkan melalui nilai R kuasa dua bagi ${senaraiDan(en)}.`] }]
  };
};
P['b3.perantara'] = ({ t, m, kd }) => {
  const r = jajaran(t).filter(x => x.jenis === 'perantara'); const md = m.M ? (m.M.sing || m.M.nama) : isi('perantara');
  return {
    label: 'Analisis kesan pengantaraan', berat: 3,
    fungsi: 'Menyatakan cara kesan tidak langsung diuji dan cara jenis pengantaraan ditentukan.',
    masuk: ['Kaedah bootstrapping dan bilangan sampel', 'Kriteria signifikan bagi kesan tidak langsung', 'Tipologi yang digunakan untuk menentukan jenis pengantaraan'],
    jangan: [['Keputusan kesan tidak langsung', 'Bab 4, Pengujian Kesan Perantara'], ['Hujah teori tentang peranan perantara', 'Bab 2']],
    henti: 'Kaedah, kriteria dan tipologi sudah dinyatakan bersama sumbernya.',
    gerakan: [{ label: 'Pengujian kesan tidak langsung', ayat: [`Kesan pengantaraan ${md}${r.length ? ' (' + julatLabel(r) + ')' : ''} diuji melalui kesan tidak langsung dengan kaedah bootstrapping sebanyak ${kd.bootstrap || isi('bilangan')} sampel.`, `Kesan tidak langsung dianggap signifikan apabila selang keyakinan bootstrapping terbetul bias ${kd.ci || isi('aras')} peratus tidak merangkumi sifar ${ruj('sumber kaedah, contohnya Preacher dan Hayes (2008)')}.`, `Jenis pengantaraan ditentukan mengikut tipologi ${kd.tipologi || isi('tipologi dan sumbernya')}, iaitu pengantaraan pelengkap, pengantaraan bersaing atau pengantaraan tidak langsung sahaja.`] }]
  };
};
P['b3.kumpulan'] = ({ t, k, kd }) => {
  const kp = t.kumpulan || {};
  return {
    label: 'Analisis perbandingan kumpulan', berat: 2.5,
    fungsi: 'Menyatakan cara perbandingan antara kumpulan dijalankan dan syarat yang diperiksa dahulu.',
    masuk: ['Kaedah perbandingan', 'Syarat yang diperiksa dahulu', 'Statistik yang dilaporkan'],
    jangan: [['Keputusan perbandingan', 'Bab 4']],
    henti: 'Kaedah dan syaratnya dinyatakan bersama sumber.',
    gerakan: [{ label: 'Kaedah perbandingan', ayat: [`Perbandingan antara ${k.ins} ${kp.a || isi('kumpulan pertama')} dengan ${k.ins} ${kp.b || isi('kumpulan kedua')} dijalankan melalui ${kd.analisisKumpulan || isi('kaedah, contohnya analisis pelbagai kumpulan atau ujian-t sampel bebas')} ${ruj('sumber kaedah')}.`, `Sebelum perbandingan dibuat, ${isi('syarat yang diperiksa dahulu, contohnya kesetaraan pengukuran antara kumpulan')}.`] }]
  };
};
P['b3.jadual'] = ({ t }) => {
  const r = jajaran(t);
  return {
    label: 'Jadual rumusan soalan, hipotesis dan analisis', berat: 1.5,
    fungsi: 'Menunjukkan dalam satu jadual bahawa setiap soalan kajian mempunyai hipotesis dan analisis yang sepadan.',
    masuk: ['Satu ayat pengenalan', 'Jadual: soalan kajian, hipotesis dan kaedah analisis'],
    jangan: [['Huraian semula setiap analisis', 'subseksyen analisis']],
    henti: 'Jadual sahaja. Bilangan baris sama dengan bilangan soalan kajian.',
    gerakan: [{ label: 'Jadual jajaran', ayat: [`Jadual ${isi('nombor jadual')} merumuskan padanan antara soalan kajian, hipotesis dan kaedah analisis.`], jadual: { kepala: ['Soalan kajian', 'Hipotesis', 'Analisis'], baris: r.map(x => [x.no + '. ' + x.soalan, x.hipotesis ? x.label + ': ' + x.hipotesis : x.jenis === 'tahap' ? 'Tiada (soalan deskriptif)' : 'Tiada hipotesis ditetapkan', x.analisis]) } }]
  };
};
P['b3.etika'] = ({ k, kd }) => ({
  label: 'Pertimbangan etika', berat: 3,
  fungsi: 'Menunjukkan bahawa hak dan kerahsiaan responden dilindungi sepanjang kajian.',
  masuk: ['Kelulusan etika dan kebenaran', 'Persetujuan termaklum dan penyertaan sukarela', 'Kerahsiaan dan penyimpanan data'],
  jangan: [['Langkah pentadbiran soal selidik', 'Prosedur Pengumpulan Data']],
  henti: 'Tiga perkara dilindungi: persetujuan, kerahsiaan dan keselamatan data.',
  gerakan: [{ label: 'Kelulusan, persetujuan dan kerahsiaan', ayat: [`Kajian ini mematuhi ${isi('garis panduan etika penyelidikan universiti dan kementerian')}, dan kelulusan diperoleh daripada ${kd.kelulusan || isi('pihak yang meluluskan')}.`, `${awal(k.res)} dimaklumkan tentang tujuan kajian, hak untuk menarik diri dan kerahsiaan maklumat sebelum memberikan persetujuan termaklum.`, `Data disimpan ${isi('cara dan tempoh simpanan')} dan dilaporkan secara agregat supaya sekolah dan individu tidak dapat dikenal pasti.`] }]
});
P['b3.rumusan'] = () => ({
  label: 'Rumusan bab', berat: 1,
  fungsi: 'Menutup bab metodologi dan memperkenalkan bab dapatan.',
  masuk: ['Satu hingga dua ayat rumusan', 'Satu ayat jambatan ke Bab 4'], jangan: [['Maklumat kaedah baharu', 'seksyen yang berkaitan']], henti: 'Satu perenggan.',
  gerakan: [{ label: 'Rumusan dan jambatan', ayat: ['Bab ini telah menghuraikan reka bentuk kajian, populasi dan sampel, instrumen, prosedur pengumpulan data, kaedah analisis data serta pertimbangan etika.', 'Bab seterusnya melaporkan dapatan kajian.'] }]
});

/* ---------- Bab 4 ---------- */
/* Bab 4 melaporkan, bukan membincangkan. Angka datang daripada output analisis, maka setiap nilai ditulis sebagai slot, kecuali keputusan
   yang sudah diisi dalam "Keputusan kajian". Susunan subtopik mengikut acuan yang dikongsi tesis kuantitatif berasaskan pemodelan
   persamaan berstruktur: penyediaan data, demografi, tahap, model pengukuran bagi setiap konstruk, model pengukuran gabungan, model
   struktur, ujian perantara dan rumusan ujian hipotesis. Seksyen induk yang mempunyai subseksyen hanya membawa perenggan pembuka. */
const JANGAN_B4 = [['Sebab sesuatu dapatan berlaku dan perbandingan dengan kajian lepas', 'Bab 5, Perbincangan Dapatan Kajian'], ['Justifikasi kaedah dan huraian sumber ambang', 'Bab 3']];
const xmyB4 = m => m.X.concat([m.M, m.Y]).filter(Boolean);
const tajukKecil = ctx => String(ctx.tajuk || '').trim().toLowerCase();
const adaAnakB4 = ctx => (ctx.anak || []).length > 0;
const jd = () => 'Jadual ' + isi('nombor jadual');
const rjh = () => 'Rajah ' + isi('nombor rajah');
/* Huruf pertama dikecilkan hanya bagi perkataan biasa; singkatan (KD, PPDO) dan slot [ISI: ...] dikekalkan. */
const kecilAwal = s => { s = String(s || ''); return /^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s; };
/* Kata keputusan hipotesis. Dalam bentuk nol, dapatan yang signifikan bermaksud hipotesis nol ditolak.
   Digunakan oleh Bab 4 dan Bab 5 supaya kedua-dua bab memberikan keputusan yang sama. */
function kataPutusan(t, sig) {
  const nol = (t.gaya || {}).hipotesis === 'nol';
  return sig == null ? isi(nol ? 'ditolak atau gagal ditolak' : 'disokong atau tidak disokong') : nol ? (sig ? 'ditolak' : 'gagal ditolak') : (sig ? 'disokong' : 'tidak disokong');
}
const putusanH = (t, r, sig) => `Oleh itu, hipotesis ${r.label} ${kataPutusan(t, sig)}.`;
function ayatTahapB4(t, v) {
  const u = v.unit || 'dimensi';
  return [ayatTahap(t, v), `${awal(u)} ${isi(u + ' tertinggi')} memperoleh min tertinggi (${isi('min dan sisihan piawai')}), manakala ${u} ${isi(u + ' terendah')} memperoleh min terendah (${isi('min dan sisihan piawai')}).`, `Min dan sisihan piawai bagi setiap ${u} ditunjukkan dalam ${jd()}.`];
}
function ayatHipotesisB4(t, r) {
  const d = ayatDapatanLaluan(t, r);
  return [`Hipotesis ${r.label} menyatakan bahawa ${kecilAwal(r.hipotesis)}`, d.ayat, `Nisbah kritikal bagi laluan ini ialah ${isi('nilai')} dengan ralat piawai ${isi('nilai')}.`, putusanH(t, r, d.status === 'disokong' ? true : d.status === 'tidak' ? false : null)];
}
const notaKeputusan = ada => (ada ? [] : ['Isi keputusan dalam bahagian "Keputusan kajian" di atas supaya ayat dapatan diisi dengan angka sebenar. Medan yang kosong kekal sebagai slot.']);
P['b4.pendahuluan'] = ({ kd, ctx }) => ({
  label: 'Pembuka bab', berat: 1,
  fungsi: 'Memberitahu pembaca perkara yang dilaporkan dalam bab dapatan dan urutannya.',
  masuk: ['Satu ayat tujuan bab', 'Perisian analisis', 'Susunan subtopik mengikut urutan analisis'],
  jangan: [['Ulangan penuh objektif dan hipotesis', 'Bab 1'], ['Dapatan', 'seksyen masing-masing']],
  henti: 'Satu hingga dua perenggan.',
  gerakan: [{ label: 'Tujuan dan susunan bab', ayat: ['Bab ini melaporkan dapatan analisis data bagi menjawab soalan kajian.', `Analisis dijalankan dengan ${kd.perisian || isi('perisian')}.`, susunan(ctx)] }]
});
P['b4.sedia'] = ({ k, ctx }) => {
  const anak = adaAnakB4(ctx);
  const buka = { label: 'Kadar pulangan dan data hilang', ayat: [`Sebanyak ${isi('bilangan')} set soal selidik diedarkan dan ${isi('bilangan')} set dikembalikan, iaitu kadar pulangan ${isi('peratus')} peratus.`, `Selepas ${isi('bilangan')} respons digugurkan kerana ${isi('sebab, contohnya data hilang atau corak jawapan seragam')}, sebanyak ${isi('bilangan respons yang dianalisis')} respons ${k.res} dianalisis.`] };
  return {
    label: 'Penyediaan dan pemeriksaan data', berat: anak ? 1.5 : 4,
    fungsi: 'Melaporkan hasil pemeriksaan data sebelum analisis utama, supaya pembaca yakin data memenuhi andaian analisis.',
    masuk: ['Kadar pulangan dan bilangan respons yang dianalisis', 'Data hilang dan data terpencil', 'Normaliti dan multikolineariti', 'Bias kaedah sepunya'],
    jangan: [['Kaedah dan kriteria pemeriksaan secara terperinci', 'Bab 3, Penyediaan dan Pemeriksaan Awal Data'], ['Profil responden', 'Profil Demografi Responden'], ['Tafsiran dapatan', 'Bab 5']],
    henti: 'Setiap pemeriksaan diakhiri dengan satu keputusan: andaian dipenuhi, atau tindakan yang diambil.',
    gerakan: anak ? [buka] : [buka,
      { label: 'Data terpencil dan normaliti', ayat: [`Data terpencil diperiksa melalui ${isi('kaedah, contohnya jarak Mahalanobis')}, dan ${isi('bilangan kes yang dikesan serta tindakan yang diambil')}.`, `Nilai kepencongan berada antara ${isi('nilai')} hingga ${isi('nilai')} dan nilai kurtosis antara ${isi('nilai')} hingga ${isi('nilai')}, iaitu ${isi('dalam atau di luar')} julat yang ditetapkan dalam Bab 3.`] },
      { label: 'Multikolineariti dan bias kaedah sepunya', ayat: [`Nilai toleransi (${isi('julat')}) dan faktor inflasi varians (${isi('julat')}) menunjukkan ${isi('keputusan multikolineariti')}.`, `Ujian ${isi('kaedah, contohnya faktor tunggal Harman')} menunjukkan satu faktor menerangkan ${isi('peratus')} peratus varians, maka ${isi('keputusan bias kaedah sepunya')}.`] }]
  };
};
P['b4.sediaitem'] = ({ ctx }) => ({
  label: 'Satu langkah pemeriksaan data', berat: 1.2,
  fungsi: `Melaporkan hasil satu langkah pemeriksaan data, iaitu ${tajukKecil(ctx) || isi('langkah pemeriksaan')}.`,
  masuk: ['Ujian yang dijalankan', 'Nilai yang diperoleh', 'Keputusan berbanding kriteria dalam Bab 3'],
  jangan: [['Huraian kaedah', 'Bab 3'], ['Langkah pemeriksaan lain', 'subseksyen masing-masing']],
  henti: 'Satu perenggan: ujian, nilai dan keputusan.',
  gerakan: [{ label: 'Ujian, nilai dan keputusan', ayat: [`${isi('ujian yang dijalankan')} menunjukkan ${isi('nilai yang diperoleh')}.`, `Nilai ini ${isi('memenuhi atau tidak memenuhi')} kriteria yang ditetapkan dalam Bab 3, maka ${isi('keputusan atau tindakan')}.`] }]
});
P['b4.demografi'] = ({ t, k }) => {
  const kp = t.kumpulan || {};
  const ciri = [`Dari segi ${isi('ciri pertama, contohnya jantina')}, ${isi('kategori terbesar, bilangan dan peratusan')}, manakala ${isi('kategori lain, bilangan dan peratusan')}.`];
  if (kp.ada) ciri.push(`Dari segi ${kp.asas || isi('asas perbandingan')}, ${isi('bilangan dan peratusan')} responden berada dalam kumpulan ${kp.a || isi('kumpulan pertama')} dan ${isi('bilangan dan peratusan')} dalam kumpulan ${kp.b || isi('kumpulan kedua')}.`);
  ciri.push(isi('ulang pola yang sama bagi setiap ciri demografi dalam soal selidik') + '.');
  return {
    label: 'Profil demografi responden', berat: 3,
    fungsi: 'Menghuraikan ciri responden supaya pembaca dapat menilai sejauh mana sampel menggambarkan populasi.',
    masuk: ['Bilangan respons yang dianalisis', 'Kekerapan dan peratusan bagi setiap ciri demografi', 'Rujukan kepada jadual profil'],
    jangan: [['Sebab sesuatu taburan berlaku', 'Bab 5'], ['Tahap pemboleh ubah', 'Analisis Deskriptif Pemboleh Ubah Kajian'], ['Cara responden dipilih', 'Bab 3, Kaedah Persampelan']],
    henti: 'Satu perenggan pendek bagi setiap ciri; angka dalam teks sama dengan angka dalam jadual.',
    gerakan: [
      { label: 'Bilangan responden', ayat: [`Sebanyak ${isi('bilangan respons yang dianalisis')} orang ${k.res} terlibat dalam analisis ini.`, `${jd()} menunjukkan profil demografi responden.`] },
      { label: 'Ciri demografi', saham: 3, ayat: ciri }
    ]
  };
};
P['b4.tahap'] = ({ t, m, ctx }) => {
  const vs = xmyB4(m); const r = jajaran(t).find(x => x.jenis === 'tahap'); const anak = adaAnakB4(ctx); const dt = (t.dapatan || {}).tahap || {};
  return {
    label: 'Analisis deskriptif', berat: anak ? 1 : 4,
    fungsi: 'Menjawab soalan kajian tentang tahap setiap pemboleh ubah melalui min dan sisihan piawai.',
    masuk: ['Soalan kajian yang dijawab', 'Julat tafsiran skor min yang ditetapkan dalam Bab 3', 'Min dan sisihan piawai keseluruhan serta bagi setiap dimensi'],
    jangan: [['Sebab tahap itu tinggi atau rendah', 'Bab 5, perbincangan tahap'], ['Min setiap item, satu demi satu', 'jadual atau lampiran'], ['Hubungan antara pemboleh ubah', 'Penilaian Model Struktur']],
    henti: 'Setiap pemboleh ubah mempunyai satu ayat tahap keseluruhan dan satu ayat tentang dimensi tertinggi dan terendah.',
    nota: anak ? [] : notaKeputusan(vs.every(v => (dt[v.id] || {}).tafsir)),
    gerakan: [{ label: 'Pembuka', ayat: [`Bahagian ini menjawab soalan kajian${r ? ' ' + r.no : ''} tentang tahap ${senaraiDan(vs.map(v => v.nama))}.`, `Tahap ditafsir berdasarkan julat skor min dalam ${jd()}, seperti yang ditetapkan dalam Bab 3.`] }]
      .concat(anak ? [] : vs.map(v => ({ label: 'Tahap ' + (v.sing || v.nama), ayat: ayatTahapB4(t, v) })))
  };
};
P['b4.tahappu'] = ({ t, m, a1 }) => {
  const v = m.cari(a1); if (!v) return null; const u = v.unit || 'dimensi'; const dp = ((t.dapatan || {}).tahap || {})[v.id] || {};
  return {
    label: 'Tahap satu pemboleh ubah', berat: 1.5,
    fungsi: `Melaporkan tahap ${v.nama} secara keseluruhan dan mengikut ${u}.`,
    masuk: ['Min dan sisihan piawai keseluruhan', 'Tafsiran tahap mengikut julat skor min', awal(u) + ' tertinggi dan terendah', 'Rujukan kepada jadual'],
    jangan: [['Sebab tahap itu tinggi atau rendah', 'Bab 5, perbincangan tahap'], ['Min setiap item, satu demi satu', 'jadual atau lampiran']],
    henti: 'Satu hingga dua perenggan yang berpaut pada jadual tahap.',
    nota: notaKeputusan(dp.tafsir),
    gerakan: [{ label: 'Tahap keseluruhan dan mengikut ' + u, ayat: ayatTahapB4(t, v) }]
  };
};
P['b4.ukur'] = ({ m }) => ({
  label: 'Pembuka penilaian model pengukuran', berat: 1,
  fungsi: 'Menyatakan bahawa model pengukuran setiap konstruk dinilai dahulu sebelum hipotesis diuji, dan urutan pelaporannya.',
  masuk: ['Tujuan penilaian model pengukuran', 'Urutan konstruk yang dilaporkan', 'Kriteria yang dirujuk daripada Bab 3'],
  jangan: [['Keputusan setiap konstruk', 'subseksyen konstruk masing-masing'], ['Pengujian hipotesis', 'Penilaian Model Struktur']],
  henti: 'Satu perenggan.',
  gerakan: [{ label: 'Pembuka', ayat: ['Sebelum hipotesis diuji, model pengukuran setiap konstruk dinilai dari segi kesepadanan model, kesahan menumpu, kesahan mencapah dan kebolehpercayaan konstruk.', `Penilaian dilaporkan mengikut konstruk, iaitu ${senaraiDan(xmyB4(m).map(v => v.nama))}, berdasarkan kriteria yang ditetapkan dalam Bab 3.`] }]
});
P['b4.cfa'] = ({ m, a1, ctx }) => {
  const v = m.cari(a1); if (!v) return null; const nm = v.sing || v.nama; const u = v.unit || 'dimensi'; const anak = adaAnakB4(ctx);
  const awalModel = { label: 'Model awal hingga model akhir', saham: 2, ayat: [`Model pengukuran ${nm} dianggarkan dengan ${bilDim(v)} dan ${v.item || isi('bilangan')} item.`, `Model awal menunjukkan ${isi('indeks kesepadanan model awal')}, dan ${isi('bilangan')} item digugurkan kerana ${isi('sebab, contohnya muatan faktor di bawah ambang')}.`, `Model akhir mencapai ${isi('indeks kesepadanan, contohnya RMSEA, CFI, TLI dan khi kuasa dua ternormal')}, seperti dalam ${rjh()} dan ${jd()}.`] };
  return {
    label: 'Model pengukuran satu konstruk', berat: anak ? 2.5 : 6,
    fungsi: `Melaporkan sama ada item ${v.nama} mengukur konstruk itu dengan sah dan boleh dipercayai.`,
    masuk: ['Model awal dan muatan faktor', 'Item yang digugurkan dan sebabnya', 'Indeks kesepadanan model akhir', 'Purata varians diekstrak dan kebolehpercayaan komposit', 'Kesahan mencapah antara ' + u],
    jangan: JANGAN_B4.concat([['Hubungan antara konstruk', 'Model Pengukuran Gabungan dan Penilaian Model Struktur']]),
    henti: `Seksyen ditutup dengan satu ayat keputusan: bilangan item dan ${u} yang dikekalkan bagi analisis seterusnya.`,
    gerakan: anak ? [awalModel] : [awalModel,
      { label: 'Kesahan dan kebolehpercayaan', saham: 2, ayat: [`Muatan faktor berada antara ${isi('nilai')} hingga ${isi('nilai')}.`, `Nilai purata varians diekstrak (${isi('julat')}) dan kebolehpercayaan komposit (${isi('julat')}) ${isi('memenuhi atau tidak memenuhi')} ambang dalam Bab 3.`, `Kesahan mencapah antara ${u} ${isi('keputusan dan kaedah, contohnya kriteria Fornell dan Larcker atau nisbah HTMT')}.`] },
      { label: 'Keputusan', ayat: [`Oleh itu, ${isi('bilangan')} item dalam ${isi('bilangan')} ${u} ${nm} dikekalkan bagi analisis seterusnya.`] }]
  };
};
P['b4.cfaitem'] = ({ m, a1, ctx }) => {
  const v = m.cari(a1);
  return {
    label: 'Satu langkah penilaian model pengukuran', berat: 1.2,
    fungsi: `Melaporkan satu langkah penilaian model pengukuran${v ? ' ' + v.nama : ''}, iaitu ${tajukKecil(ctx) || isi('langkah penilaian')}.`,
    masuk: ['Nilai yang diperoleh', 'Rujukan kepada jadual atau rajah', 'Keputusan berbanding ambang dalam Bab 3'],
    jangan: JANGAN_B4, henti: 'Satu hingga dua perenggan pendek yang berpaut pada satu jadual atau rajah.',
    gerakan: [{ label: 'Nilai dan keputusan', ayat: [`${jd()} menunjukkan ${isi('nilai yang dilaporkan')}.`, `Nilai ini ${isi('memenuhi atau tidak memenuhi')} ambang yang ditetapkan dalam Bab 3, maka ${isi('keputusan')}.`] }]
  };
};
P['b4.ukuritem'] = ({ m, ctx }) => ({
  label: 'Satu jenis ujian model pengukuran', berat: 4,
  fungsi: `Melaporkan ${tajukKecil(ctx) || isi('jenis ujian')} bagi setiap konstruk.`,
  masuk: ['Nilai bagi setiap konstruk', 'Rujukan kepada jadual atau rajah', 'Keputusan berbanding ambang dalam Bab 3'],
  jangan: JANGAN_B4, henti: 'Setiap konstruk mempunyai satu keputusan.',
  gerakan: [{ label: 'Nilai dan keputusan bagi setiap konstruk', ayat: xmyB4(m).map(v => `Bagi ${v.sing || v.nama}, ${isi('nilai yang diperoleh')}, maka ${isi('keputusan')}.`).concat([`Butiran ditunjukkan dalam ${jd()}.`]) }]
});
P['b4.gabung'] = ({ m }) => ({
  label: 'Model pengukuran gabungan', berat: 4,
  fungsi: 'Melaporkan kesepadanan, kesahan dan kebolehpercayaan apabila semua konstruk dianggarkan serentak, sebelum model struktur diuji.',
  masuk: ['Rajah model gabungan', 'Indeks kesepadanan', 'Purata varians diekstrak dan kebolehpercayaan komposit setiap konstruk', 'Kesahan mencapah antara konstruk'],
  jangan: JANGAN_B4.concat([['Pekali laluan dan keputusan hipotesis', 'Penilaian Model Struktur']]),
  henti: 'Seksyen ditutup dengan keputusan sama ada model pengukuran diterima sebelum model struktur diuji.',
  gerakan: [
    { label: 'Kesepadanan model gabungan', ayat: [`Model pengukuran gabungan yang memuatkan ${senaraiDan(xmyB4(m).map(v => v.sing || v.nama))} dianggarkan serentak (${rjh()}).`, `Indeks kesepadanan, iaitu ${isi('nilai indeks')}, ${isi('memenuhi atau tidak memenuhi')} ambang dalam Bab 3 (${jd()}).`] },
    { label: 'Kesahan dan kebolehpercayaan', ayat: [`Nilai purata varians diekstrak bagi setiap konstruk berada antara ${isi('nilai')} hingga ${isi('nilai')}, manakala kebolehpercayaan komposit berada antara ${isi('nilai')} hingga ${isi('nilai')}.`, `Kesahan mencapah antara konstruk ${isi('keputusan dan kaedah')}, dengan korelasi antara konstruk antara ${isi('nilai')} hingga ${isi('nilai')}.`] },
    { label: 'Keputusan', ayat: [`Berdasarkan keputusan ini, model pengukuran ${isi('diterima, atau diubah suai dengan cara tertentu')} sebelum model struktur diuji.`] }
  ]
});
P['b4.sem'] = ({ t, m, ctx }) => {
  const lg = jajaran(t).filter(x => x.jenis === 'langsung'); const en = [m.M, m.Y].filter(Boolean); const anak = adaAnakB4(ctx);
  const buka = { label: 'Kesepadanan model dan kuasa penerangan', ayat: [`Model struktur dianggarkan selepas model pengukuran diterima (${rjh()}).`, `Indeks kesepadanan model struktur ialah ${isi('nilai indeks, contohnya RMSEA, CFI, TLI dan khi kuasa dua ternormal')} (${jd()}).`, `Model ini menerangkan ${senaraiDan(en.map(v => isi('peratus') + ' peratus varians ' + (v.sing || v.nama)))}.`] };
  return {
    label: 'Model struktur dan hipotesis kesan langsung', berat: anak ? 2 : 6,
    fungsi: 'Melaporkan kesepadanan model struktur, varians yang diterangkan dan keputusan setiap hipotesis kesan langsung.',
    masuk: ['Rajah model struktur dengan pekali laluan piawai', 'Indeks kesepadanan model struktur', 'Nilai R kuasa dua bagi ' + senaraiDan(en.map(v => v.sing || v.nama)), 'Bagi setiap hipotesis: pekali laluan piawai, nisbah kritikal, nilai p dan keputusan', 'Jadual rumusan hipotesis kesan langsung'],
    jangan: JANGAN_B4.concat([['Kesan tidak langsung', 'Pengujian Kesan Perantara']]),
    henti: 'Setiap hipotesis kesan langsung mempunyai satu perenggan yang berakhir dengan keputusan.',
    nota: anak ? [] : notaKeputusan(lg.every(r => dapatLaluan(t, r.k).status)),
    gerakan: anak ? [buka] : [buka].concat(lg.map(r => ({ label: 'Hipotesis ' + r.label, ayat: ayatHipotesisB4(t, r) })), [{ label: 'Rumusan hipotesis kesan langsung', ayat: [`${jd()} merumuskan keputusan hipotesis ${julatLabel(lg) || isi('label hipotesis')}.`] }])
  };
};
P['b4.semitem'] = ({ ctx }) => ({
  label: 'Satu bahagian penilaian model struktur', berat: 1.2,
  fungsi: `Melaporkan ${tajukKecil(ctx) || isi('bahagian penilaian')} bagi model struktur.`,
  masuk: ['Nilai yang diperoleh', 'Rujukan kepada jadual atau rajah', 'Keputusan berbanding ambang dalam Bab 3'],
  jangan: JANGAN_B4.concat([['Keputusan setiap hipotesis', 'subseksyen pengujian hipotesis']]), henti: 'Satu hingga dua perenggan pendek yang berpaut pada satu jadual atau rajah.',
  gerakan: [{ label: 'Nilai dan keputusan', ayat: [`${jd()} menunjukkan ${isi('nilai yang dilaporkan')}.`, `Nilai ini ${isi('memenuhi atau tidak memenuhi')} ambang yang ditetapkan dalam Bab 3.`] }]
});
P['b4.langsung'] = ({ t }) => {
  const lg = jajaran(t).filter(x => x.jenis === 'langsung');
  return {
    label: 'Hipotesis kesan langsung', berat: 4,
    fungsi: 'Melaporkan keputusan setiap hipotesis kesan langsung, satu perenggan bagi setiap hipotesis.',
    masuk: ['Pernyataan hipotesis', 'Pekali laluan piawai, ralat piawai, nisbah kritikal dan nilai p', 'Keputusan hipotesis', 'Jadual rumusan'],
    jangan: JANGAN_B4.concat([['Kesan tidak langsung', 'Pengujian Kesan Perantara']]),
    henti: 'Setiap hipotesis berakhir dengan keputusan; jadual rumusan menutup bahagian ini.',
    nota: notaKeputusan(lg.every(r => dapatLaluan(t, r.k).status)),
    gerakan: lg.map(r => ({ label: 'Hipotesis ' + r.label, ayat: ayatHipotesisB4(t, r) })).concat([{ label: 'Rumusan', ayat: [`${jd()} merumuskan keputusan hipotesis ${julatLabel(lg) || isi('label hipotesis')}.`] }])
  };
};
P['b4.perantara'] = ({ t, kd }) => {
  const rs = jajaran(t).filter(x => x.jenis === 'perantara'); if (!rs.length) return null; const tip = kd.tipologi || isi('tipologi dan sumbernya'); let lengkap = true; const nota = [];
  const g = rs.map(r => {
    const da = ayatDapatanPerantara(t, r); const z = da.z; const x = r.dari.sing || r.dari.nama, y = r.ke.sing || r.ke.nama; if (!z.lengkap) lengkap = false;
    semakPerantara(t, r).forEach(q => nota.push(q));
    const ayat = [`Hipotesis ${r.label} menyatakan bahawa ${kecilAwal(r.hipotesis)}`, da.ayat];
    if (z.lengkap) ayat.push(`Kesan langsung ${x} terhadap ${y} ${z.dirSig ? 'signifikan' : 'tidak signifikan'}.`, `Mengikut tipologi ${tip}, corak ini ialah ${JENIS_PENGANTARAAN[z.jenis]}.`, putusanH(t, r, !!z.indSig));
    else ayat.push(`Kesan langsung ${x} terhadap ${y} ${isi('signifikan atau tidak signifikan, dengan pekali dan nilai p')}.`, `Mengikut tipologi ${tip}, corak ini ialah ${isi('jenis pengantaraan')}.`, putusanH(t, r, null));
    return { label: 'Hipotesis ' + r.label, saham: 2, ayat };
  });
  return {
    label: 'Pengujian kesan perantara', berat: 4,
    fungsi: 'Melaporkan kesan tidak langsung, selang keyakinan bootstrapping dan jenis pengantaraan bagi setiap hipotesis pengantaraan.',
    masuk: ['Pernyataan hipotesis pengantaraan', 'Kesan tidak langsung dengan selang keyakinan', 'Kesan langsung dan kesignifikanannya', 'Jenis pengantaraan mengikut tipologi dalam Bab 3', 'Jadual keputusan'],
    jangan: JANGAN_B4.concat([['Prosedur bootstrapping secara terperinci', 'Bab 3, Analisis Kesan Perantara'], ['Makna jenis pengantaraan dalam konteks kajian', 'Bab 5, perbincangan perantara']]),
    henti: 'Jenis pengantaraan sudah dinamakan dan hipotesis sudah diputuskan. Berhenti sebelum tafsiran.',
    nota: notaKeputusan(lengkap).concat(nota),
    gerakan: [{ label: 'Kaedah ringkas', ayat: [`Kesan pengantaraan diuji melalui bootstrapping sebanyak ${kd.bootstrap || isi('bilangan')} sampel dengan selang keyakinan ${kd.ci || isi('aras')} peratus, seperti yang dihuraikan dalam Bab 3.`] }].concat(g, [{ label: 'Jadual keputusan', ayat: [`Keputusan pengujian kesan perantara ditunjukkan dalam ${jd()}.`] }])
  };
};
P['b4.kumpulan'] = ({ t, m, k, kd }) => {
  const kp = t.kumpulan || {}; const s = ((t.dapatan || {}).kumpulan || {}).status; const A = `${k.ins} ${kp.a || isi('kumpulan pertama')}`, B = `${k.ins} ${kp.b || isi('kumpulan kedua')}`;
  const dapat = s === 'ada' ? `Dapatan menunjukkan terdapat perbezaan yang signifikan antara ${A} dengan ${B}, iaitu ${isi('pemboleh ubah atau laluan yang berbeza, dengan statistik ujian')}.` : s === 'tiada' ? `Dapatan menunjukkan tiada perbezaan yang signifikan antara ${A} dengan ${B} (${isi('statistik ujian')}).` : isi(`dapatan perbandingan antara ${A} dengan ${B}, dengan statistik ujian`) + '.';
  return {
    label: 'Perbandingan kumpulan', berat: 3,
    fungsi: `Melaporkan sama ada dapatan berbeza berdasarkan ${kp.asas || 'kumpulan'}.`,
    masuk: ['Bilangan responden bagi setiap kumpulan', 'Kaedah perbandingan dalam satu ayat', 'Statistik ujian dan keputusan', 'Jadual perbandingan'],
    jangan: JANGAN_B4.concat([['Punca perbezaan antara kumpulan', 'Bab 5, perbincangan perbandingan kumpulan']]),
    henti: 'Perbezaan atau ketiadaan perbezaan sudah dilaporkan bersama statistiknya.',
    nota: notaKeputusan(s),
    gerakan: [
      { label: 'Kumpulan dan kaedah', ayat: [`Perbandingan melibatkan ${isi('bilangan')} responden ${A} dan ${isi('bilangan')} responden ${B}.`, `Perbandingan dijalankan melalui ${kd.analisisKumpulan || isi('kaedah perbandingan kumpulan')}, seperti yang dihuraikan dalam Bab 3.`] },
      { label: 'Keputusan', saham: 2, ayat: [dapat, `Butiran perbandingan bagi ${senaraiDan(xmyB4(m).map(v => v.sing || v.nama))} ditunjukkan dalam ${jd()}.`] }
    ]
  };
};
P['b4.rumusanhipotesis'] = ({ t, m }) => {
  const rows = jajaran(t); const kp = t.kumpulan || {}; const sk = ((t.dapatan || {}).kumpulan || {}).status; const asas = kp.asas || isi('asas perbandingan');
  /* Satu jawapan ringkas bagi setiap soalan kajian, dibina daripada keputusan yang sama dengan ringkasan Bab 5. */
  const jawapan = rows.map(r => {
    const a = r.jenis === 'tahap' ? xmyB4(m).map(v => ayatTahap(t, v)).join(' ') : r.jenis === 'langsung' ? ayatDapatanLaluan(t, r).ayat : r.jenis === 'perantara' ? ayatDapatanPerantara(t, r).ayat
      : sk === 'ada' ? `Terdapat perbezaan yang signifikan berdasarkan ${asas}, iaitu ${isi('pemboleh ubah atau laluan yang berbeza')}.` : sk === 'tiada' ? `Tiada perbezaan yang signifikan ditemui berdasarkan ${asas}.` : isi(`dapatan perbandingan berdasarkan ${asas}`) + '.';
    return `Bagi soalan kajian ${r.no}, ${kecilAwal(a)}`;
  });
  const baris = rows.map(r => {
    let kep = isi('dapatan');
    if (r.jenis === 'langsung') { const d = ayatDapatanLaluan(t, r); kep = d.status === 'disokong' ? 'Signifikan' : d.status === 'tidak' ? 'Tidak signifikan' : isi('signifikan atau tidak signifikan'); }
    else if (r.jenis === 'perantara') { const z = ayatDapatanPerantara(t, r).z; kep = z.lengkap ? awal(JENIS_PENGANTARAAN[z.jenis]) : isi('jenis pengantaraan'); }
    else if (r.jenis === 'beza') kep = sk === 'ada' ? 'Ada perbezaan yang signifikan' : sk === 'tiada' ? 'Tiada perbezaan yang signifikan' : isi('ada atau tiada perbezaan');
    else if (r.jenis === 'tahap') { const tf = xmyB4(m).map(v => { const x = (((t.dapatan || {}).tahap || {})[v.id] || {}).tafsir; return x ? (v.sing || v.nama) + ': ' + x : ''; }); kep = tf.length && tf.every(Boolean) ? tf.join('; ') : isi('tahap setiap pemboleh ubah'); }
    return [String(r.no), r.hipotesis ? r.label : 'Tiada', r.analisis, kep];
  });
  return {
    label: 'Rumusan ujian hipotesis', berat: 3,
    fungsi: 'Merumuskan jawapan kepada setiap soalan kajian dan keputusan setiap hipotesis dalam satu tempat.',
    masuk: ['Satu ayat pembuka', 'Jadual rumusan: soalan kajian, hipotesis, analisis dan keputusan', 'Bilangan hipotesis yang disokong', 'Satu jawapan ringkas bagi setiap soalan kajian'],
    jangan: JANGAN_B4.concat([['Angka terperinci yang sudah dilaporkan', 'rujuk seksyen berkenaan']]),
    henti: 'Setiap soalan kajian mempunyai satu baris keputusan. Tiada dapatan baharu diperkenalkan di sini.',
    gerakan: [
      { label: 'Pembuka', ayat: [`Bahagian ini merumuskan keputusan bagi ${bilangan(rows.length)} soalan kajian${kp.ada && !kp.hipotesis ? ', termasuk soalan perbandingan yang tidak diuji dengan hipotesis' : ''}.`, `Daripada ${bilangan(rows.filter(r => r.hipotesis).length)} hipotesis yang diuji, ${isi('bilangan')} hipotesis ${(t.gaya || {}).hipotesis === 'nol' ? 'ditolak' : 'disokong'} (${jd()}).`] },
      { label: 'Jadual rumusan keputusan', ayat: [], jadual: { kepala: ['Soalan kajian', 'Hipotesis', 'Analisis', 'Keputusan'], baris } },
      { label: 'Jawapan ringkas bagi setiap soalan kajian', saham: 3, ayat: jawapan }
    ]
  };
};
P['b4.rumusan'] = () => ({
  label: 'Rumusan bab', berat: 1,
  fungsi: 'Menutup bab dapatan dan memperkenalkan bab perbincangan.',
  masuk: ['Satu hingga dua ayat rumusan dapatan utama', 'Satu ayat jambatan ke Bab 5'], jangan: [['Tafsiran dan implikasi', 'Bab 5'], ['Angka terperinci', 'seksyen berkenaan']], henti: 'Satu perenggan.',
  gerakan: [{ label: 'Rumusan dan jambatan', ayat: ['Bab ini telah melaporkan pemeriksaan data, profil responden, penilaian model pengukuran, penilaian model struktur dan keputusan ujian hipotesis.', `Secara ringkas, ${isi('dapatan utama dalam satu ayat')}.`, 'Bab seterusnya membincangkan dapatan ini berdasarkan teori dan kajian lepas.'] }]
});

/* ---------- Bab 5 ---------- */
const dapatLaluan = (t, kunci) => ((t.dapatan || {}).laluan || {})[kunci] || {};
/* Ayat dapatan bagi satu laluan langsung, mengikut keputusan yang dimasukkan dalam Teras. */
function ayatDapatanLaluan(t, r) {
  const dp = dapatLaluan(t, r.k); const a = r.dari.sing || r.dari.nama, b = r.ke.sing || r.ke.nama; const hb = hubung(t);
  const angka = [dp.beta ? 'pekali laluan piawai = ' + stat(dp.beta) : '', nilaiP(dp.p)].filter(Boolean).join(', '); const kur = angka ? ' (' + angka + ')' : ' ' + isi('pekali laluan piawai dan nilai p');
  const neg = /^-/.test(String(dp.beta || '').trim());
  if (dp.status === 'disokong') return { status: 'disokong', ayat: `${awal(a)} ${hb.v} ${b} secara ${neg ? 'negatif' : 'positif'} dan signifikan${kur}.` };
  if (dp.status === 'tidak') return { status: 'tidak', ayat: `${awal(a)} tidak ${hb.v} ${b} secara signifikan${kur}.` };
  return { status: '', ayat: isi(`dapatan ${r.label}: nyatakan sama ada ${a} ${hb.v} ${b}, berserta pekali laluan piawai dan nilai p`) + '.' };
}
function ayatDapatanPerantara(t, r) {
  const dp = ((t.dapatan || {}).perantara || {})[r.dari.id] || {}; const z = tipologiZhao(dp); const kd = t.kaedah || {};
  const x = r.dari.sing || r.dari.nama, y = r.ke.sing || r.ke.nama, md = r.melalui.sing || r.melalui.nama;
  const sel = dp.ll && dp.ul ? `selang keyakinan ${kd.ci || '95'} peratus [${stat(dp.ll)}, ${stat(dp.ul)}]` : ''; const angka = [dp.ind ? 'kesan tidak langsung = ' + stat(dp.ind) : '', sel].filter(Boolean).join(', '); const kur = angka ? ' (' + angka + ')' : ' ' + isi('kesan tidak langsung dan selang keyakinan');
  if (!z.lengkap) return { z, ayat: isi(`dapatan ${r.label}: nyatakan sama ada ${md} mengantara hubungan antara ${x} dengan ${y}, berserta kesan tidak langsung, selang keyakinan dan kesignifikanan kesan langsung`) + '.' };
  if (z.indSig) return { z, ayat: `${awal(md)} mengantara hubungan antara ${x} dengan ${y}${kur}.` };
  return { z, ayat: `${awal(md)} tidak mengantara hubungan antara ${x} dengan ${y} kerana selang keyakinan kesan tidak langsung merangkumi sifar${kur}.` };
}
function ayatTahap(t, v) {
  const dp = ((t.dapatan || {}).tahap || {})[v.id] || {}; const angka = [dp.min ? 'min = ' + dp.min : '', dp.sp ? 'SP = ' + dp.sp : ''].filter(Boolean).join(', ');
  return dp.tafsir ? `${awal(v.nama)} berada pada tahap ${dp.tafsir}${angka ? ' (' + angka + ')' : ' ' + isi('min dan sisihan piawai')}.` : `${awal(v.nama)} berada pada tahap ${isi('tafsiran tahap')} ${isi('min dan sisihan piawai')}.`;
}
P['b5.pendahuluan'] = ({ ctx }) => ({
  label: 'Pembuka bab', berat: 1,
  fungsi: 'Memberitahu pembaca cara perbincangan disusun.',
  masuk: ['Satu ayat tujuan bab', 'Susunan subtopik'], jangan: [['Ulangan jadual dan angka terperinci', 'Bab 4']], henti: 'Satu perenggan.',
  gerakan: [{ label: 'Tujuan dan susunan bab', ayat: ['Bab ini membincangkan dapatan kajian berdasarkan soalan kajian.', susunan(ctx)] }]
});
P['b5.ringkasan'] = ({ t, m, k, kd, hb }) => {
  const r = jajaran(t); const ji = jumlahItem(m); const dp = [];
  r.forEach(x => {
    if (x.jenis === 'tahap') m.X.concat([m.M, m.Y]).filter(Boolean).forEach(v => dp.push(ayatTahap(t, v)));
    else if (x.jenis === 'langsung') dp.push(ayatDapatanLaluan(t, x).ayat);
    else if (x.jenis === 'perantara') dp.push(ayatDapatanPerantara(t, x).ayat);
    else if (x.jenis === 'beza') { const s = ((t.dapatan || {}).kumpulan || {}).status; const asas = (t.kumpulan || {}).asas || isi('asas perbandingan'); dp.push(s === 'ada' ? `Terdapat perbezaan yang signifikan berdasarkan ${asas}, iaitu ${isi('pemboleh ubah atau laluan yang berbeza')}.` : s === 'tiada' ? `Tiada perbezaan yang signifikan ditemui berdasarkan ${asas}.` : isi(`dapatan perbandingan berdasarkan ${asas}`) + '.'); }
  });
  return {
    label: 'Ringkasan kajian', berat: 5,
    fungsi: 'Mengingatkan pembaca tentang tujuan, kaedah dan dapatan utama kajian dalam bentuk padat.',
    masuk: ['Tujuan kajian dalam satu ayat', 'Kaedah dalam dua hingga tiga ayat', 'Dapatan utama mengikut soalan kajian, tanpa jadual'],
    jangan: [['Angka terperinci dan jadual', 'Bab 4'], ['Tafsiran dan perbandingan dengan kajian lepas', 'Perbincangan Dapatan Kajian'], ['Maklumat kaedah yang baharu', 'Bab 3']],
    henti: 'Dua hingga tiga perenggan. Setiap soalan kajian mempunyai satu ayat dapatan.',
    gerakan: [
      { label: 'Tujuan dan kaedah', ayat: [`Kajian ini bertujuan menentukan ${hb.frasa(senaraiDan(m.X.map(v => v.nama)), m.Y.nama)} dalam kalangan ${k.RK}${m.M ? ', dengan ' + m.M.nama + ' sebagai perantara' : ''}.`, `Kajian ${kd.pendekatan || isi('pendekatan')} ini menggunakan reka bentuk ${kd.reka || isi('reka bentuk')}.`, `Data dikumpulkan daripada ${kd.n ? ribu(kd.n) : isi('bilangan responden sebenar')} orang ${k.res} melalui soal selidik ${ji || isi('bilangan')} item dan dianalisis dengan ${namaSem(t)}.`] },
      { label: 'Dapatan utama mengikut soalan kajian', saham: 2, ayat: dp }
    ]
  };
};
P['b5.bincang'] = () => ({
  label: 'Pembuka perbincangan', berat: 0.8,
  fungsi: 'Menyatakan cara perbincangan disusun.',
  masuk: ['Satu hingga dua ayat'], jangan: [['Dapatan dan tafsiran', 'subseksyen masing-masing']], henti: 'Satu perenggan pendek.',
  gerakan: [{ label: 'Pembuka', ayat: ['Perbincangan disusun mengikut soalan kajian.', 'Setiap dapatan ditafsir, dibandingkan dengan kajian lepas dan dikaitkan dengan teori sandaran.'] }]
});
P['b5.tahap'] = ({ t, m, k }) => {
  const vs = m.X.concat([m.M, m.Y]).filter(Boolean);
  return {
    label: 'Perbincangan tahap', berat: 6,
    fungsi: `Mentafsir tahap setiap pemboleh ubah dan menerangkan sebab tahap itu wujud dalam konteks ${k.K}.`,
    masuk: ['Dapatan tahap dalam satu ayat bagi setiap pemboleh ubah', 'Dimensi tertinggi dan terendah', 'Perbandingan dengan kajian lepas', 'Penjelasan berdasarkan konteks'],
    jangan: [['Jadual min setiap item', 'Bab 4'], ['Hubungan antara pemboleh ubah', 'subseksyen laluan'], ['Cadangan tindakan', 'Implikasi Amalan']],
    henti: 'Setiap pemboleh ubah mempunyai tafsiran, perbandingan dan penjelasan. Jangan mengulang angka melebihi yang perlu untuk tafsiran.',
    gerakan: vs.map(v => ({ label: 'Tahap ' + (v.sing || v.nama), saham: 2, ayat: [ayatTahap(t, v), `${awal(v.unit || 'dimensi')} ${isi('tertinggi')} memperoleh min tertinggi, manakala ${v.unit || 'dimensi'} ${isi('terendah')} memperoleh min terendah.`, `Dapatan ini selari dengan ${isi('Pengarang (Tahun)')} dalam ${isi('latar')}, tetapi berbeza daripada ${isi('Pengarang (Tahun)')} yang melaporkan ${isi('dapatan berbeza')}.`, `Tahap ini boleh dijelaskan oleh ${isi('faktor konteks, contohnya dasar, latihan atau infrastruktur')}.`] }))
  };
};
P['b5.laluan'] = ({ t, m, k, a1, D }) => {
  const r = jajaran(t).find(x => x.k === a1); if (!r) return null; const dl = ayatDapatanLaluan(t, r); const a = r.dari.sing || r.dari.nama, b = r.ke.sing || r.ke.nama; const te = (t.teori || []).filter(x => (x.nama || '').trim());
  const teori = te.length ? te[0].nama : isi('teori sandaran'); const g = [];
  if (dl.status === 'tidak') {
    g.push({ label: 'Dapatan', ayat: [dl.ayat, putusanH(t, r, false)] });
    g.push({ label: 'Kedudukan berbanding jangkaan', saham: 2, ayat: [`Dapatan ini tidak selari dengan jangkaan teori dan dengan ${isi('kajian lepas yang menyokong hubungan ini, seperti yang disorot dalam Bab 2')}.`, `Dapatan yang serupa dilaporkan oleh ${isi('Pengarang (Tahun)')}, yang ${isi('dapatan dan latar')}.`] });
    g.push({ label: 'Penjelasan yang munasabah', saham: 3, ayat: ['Terdapat beberapa penjelasan yang munasabah.', `Pertama, ${isi('penjelasan konteks')}.`, `Kedua, ${isi('penjelasan pengukuran atau kaedah')}.`].concat(m.M && r.ke === m.Y && r.dari !== m.M ? [`Ketiga, pengaruh ${a} mungkin disalurkan melalui ${m.M.sing || m.M.nama}, seperti yang dibincangkan dalam subseksyen perantara.`] : []) });
    g.push({ label: 'Pendirian pengkaji', ayat: [`${D} berpendapat dapatan ini tidak menafikan kepentingan ${a}, sebaliknya menunjukkan ${isi('syarat atau saluran yang perlu wujud')}.`] });
  } else {
    g.push({ label: 'Dapatan', ayat: dl.status ? [dl.ayat, putusanH(t, r, true)] : [dl.ayat] });
    g.push({ label: 'Tafsiran: apa maknanya', ayat: [`Dapatan ini bermaksud ${isi('tafsiran dalam bahasa amalan, contohnya semakin tinggi ' + a + ', semakin tinggi ' + b)}.`] });
    g.push({ label: 'Perbandingan dengan kajian lepas', saham: 3, ayat: [`Dapatan ini selari dengan ${isi('Pengarang A (Tahun)')} dan ${isi('Pengarang B (Tahun)')}, yang melaporkan ${isi('dapatan serupa dan latarnya')}.`, `Walau bagaimanapun, dapatan ini berbeza daripada ${isi('Pengarang C (Tahun)')}, yang ${isi('dapatan berbeza')}.`, `Perbezaan ini mungkin berpunca daripada ${isi('konteks, pengukuran atau kaedah')}.`] });
    g.push({ label: 'Penjelasan teori', saham: 2, ayat: [`Dari sudut ${teori}, dapatan ini dijangka kerana ${isi('mekanisme teori dalam satu hingga dua ayat')}.`] });
    g.push({ label: 'Pendirian pengkaji', ayat: [`${D} berpendapat dapatan ini ${isi('sumbangan khusus kepada ' + k.K)}.`] });
  }
  return {
    label: 'Perbincangan satu hipotesis', berat: 7,
    fungsi: `Mentafsir dapatan hipotesis ${r.label}: maknanya, kedudukannya berbanding kajian lepas dan penjelasannya dari sudut teori.`,
    masuk: ['Dapatan dalam satu ayat dengan pekali', `Tafsiran makna dapatan dalam konteks ${k.K}`, 'Perbandingan dengan kajian yang selari dan yang bercanggah', 'Penjelasan berdasarkan teori sandaran', 'Penjelasan alternatif jika dapatan di luar jangkaan'],
    jangan: [['Ulangan jadual dan indeks kesepadanan model', 'Bab 4'], ['Kajian lepas yang tidak disebut dalam Bab 2', 'tambah dahulu dalam Bab 2'], ['Cadangan amalan dan dasar', 'Implikasi Kajian'], ['Dapatan laluan lain', 'subseksyen laluan berkenaan']],
    henti: `Dapatan sudah ditafsir, dibandingkan dan dijelaskan dengan teori. Berhenti sebelum menulis ayat seperti "oleh itu, ${k.pem} perlu", kerana ayat itu milik Implikasi.`,
    nota: dl.status ? [] : ['Isi keputusan hipotesis ini dalam bahagian "Keputusan kajian" di atas supaya draf disesuaikan dengan dapatan sebenar.'],
    rekod: { pu: [r.dari.id, r.ke.id], kedua: true },
    gerakan: g
  };
};
P['b5.perantara'] = ({ t, m, k, kd, D }) => {
  const rs = jajaran(t).filter(x => x.jenis === 'perantara'); if (!rs.length) return null; const r = rs[0]; const da = ayatDapatanPerantara(t, r); const z = da.z;
  const x = r.dari.sing || r.dari.nama, y = r.ke.sing || r.ke.nama, md = r.melalui.sing || r.melalui.nama; const tip = kd.tipologi || isi('tipologi dan sumbernya');
  const dapat = [da.ayat]; const makna = [];
  if (z.lengkap) {
    if (z.jenis === 'pelengkap') { dapat.push(`Kesan langsung ${x} terhadap ${y} kekal signifikan dan searah dengan kesan tidak langsung.`, `Mengikut tipologi ${tip}, corak ini ialah ${JENIS_PENGANTARAAN.pelengkap}, dan hipotesis ${r.label} ${kataPutusan(t, true)}.`); makna.push(`Corak ini bermaksud ${md} menyalurkan sebahagian pengaruh ${x}, manakala sebahagian lagi sampai kepada ${y} secara langsung atau melalui perantara lain yang tidak diukur dalam kajian ini.`); }
    else if (z.jenis === 'bersaing') { dapat.push(`Kesan langsung ${x} terhadap ${y} juga signifikan, tetapi berlawanan arah dengan kesan tidak langsung.`, `Mengikut tipologi ${tip}, corak ini ialah ${JENIS_PENGANTARAAN.bersaing}, dan hipotesis ${r.label} ${kataPutusan(t, true)}.`); makna.push(`Corak ini menandakan wujudnya ${isi('mekanisme lain yang berlawanan arah')} yang wajar diteliti dalam kajian lanjutan.`); }
    else if (z.jenis === 'taklangsung') { dapat.push(`Kesan langsung ${x} terhadap ${y} tidak signifikan.`, `Mengikut tipologi ${tip}, corak ini ialah ${JENIS_PENGANTARAAN.taklangsung}, dan hipotesis ${r.label} ${kataPutusan(t, true)}.`); makna.push(`Corak ini bermaksud pengaruh ${x} terhadap ${y} disalurkan melalui ${md}; tanpa ${md}, ${x} tidak membawa perubahan yang signifikan kepada ${y}.`); }
    else if (z.jenis === 'langsung') { dapat.push(`Kesan langsung ${x} terhadap ${y} pula signifikan.`, `Mengikut tipologi ${tip}, corak ini bukan pengantaraan, dan hipotesis ${r.label} ${kataPutusan(t, false)}.`); makna.push(`Corak ini bermaksud ${x} mempengaruhi ${y} tanpa melalui ${md}, maka ${isi('saluran lain yang mungkin, atau sebab ' + md + ' tidak berfungsi sebagai saluran dalam konteks ini')}.`); }
    else { dapat.push(`Kesan langsung ${x} terhadap ${y} juga tidak signifikan.`, `Mengikut tipologi ${tip}, tiada kesan dan tiada pengantaraan ditemui, dan hipotesis ${r.label} ${kataPutusan(t, false)}.`); makna.push(`Dapatan ini menuntut ${D.toLowerCase()} menyemak semula ${isi('andaian teori atau pengukuran yang mungkin menjelaskan ketiadaan kesan')}.`); }
  } else makna.push(`Corak ini bermaksud ${isi('makna jenis pengantaraan yang ditemui')}.`);
  const nota = []; if (!z.lengkap) nota.push('Isi kesan tidak langsung, selang keyakinan dan kesignifikanan kesan langsung dalam bahagian "Keputusan kajian" supaya jenis pengantaraan ditentukan secara automatik.'); if (z.tandaTidakPasti) nota.push('Arah kesan langsung atau kesan tidak langsung tidak diisi. Sistem menganggap kedua-duanya searah (pengantaraan pelengkap); isi kedua-dua pekali untuk mengesahkannya.');
  semakPerantara(t, r).forEach(x => nota.push(x));
  if (rs.length > 1) nota.push(`Model mempunyai ${rs.length} laluan pengantaraan. Draf ini bagi ${r.label}; ulang corak yang sama bagi hipotesis pengantaraan yang lain.`);
  const te = (t.teori || []).filter(q => (q.nama || '').trim()); const teori = te.length ? te[0].nama : isi('teori sandaran'); const tiadaPeng = z.lengkap && !z.indSig;
  const banding = tiadaPeng ? [`Dapatan ini tidak selari dengan ${isi('Pengarang A (Tahun)')}, yang melaporkan ${isi('pengantaraan yang signifikan dan latarnya')}.`, `Dapatan yang serupa dilaporkan oleh ${isi('Pengarang B (Tahun)')}, dan perbezaan antara kajian ini berkait dengan ${isi('kaedah ujian, pengukuran atau konteks')}.`]
    : [`Dapatan ini selari dengan ${isi('Pengarang A (Tahun)')}, yang melaporkan ${isi('jenis pengantaraan dan latar')}.`, `Sebaliknya, ${isi('Pengarang B (Tahun)')} melaporkan ${isi('jenis pengantaraan yang berbeza')}, dan perbezaan ini berkait dengan ${isi('kaedah ujian atau konteks')}.`];
  const jelas = tiadaPeng ? [`Dari sudut ${teori}, ketiadaan pengantaraan ini ${isi('penjelasan teori, contohnya syarat yang belum wujud supaya ' + md + ' berfungsi sebagai saluran')}.`, `${D} berpendapat dapatan ini ${isi('makna khusus kepada ' + k.K)}.`]
    : [`Dari sudut ${teori}, ${md} berfungsi sebagai saluran kerana ${isi('mekanisme')}.`, `${D} berpendapat dapatan ini ${isi('sumbangan khusus kepada ' + k.K)}.`];
  return {
    label: 'Perbincangan pengantaraan', berat: 8,
    fungsi: `Mentafsir peranan ${r.melalui.nama} sebagai perantara, termasuk jenis pengantaraan yang ditemui.`,
    masuk: ['Dapatan kesan tidak langsung dengan selang keyakinan', 'Jenis pengantaraan mengikut tipologi yang dinyatakan dalam Bab 3', 'Makna jenis pengantaraan itu dalam konteks kajian', 'Perbandingan dengan kajian pengantaraan lain', 'Penjelasan teori'],
    jangan: [['Ulangan perbincangan setiap laluan langsung', 'subseksyen laluan; rujuk silang sahaja'], ['Prosedur bootstrapping', 'Bab 3'], ['Cadangan amalan', 'Implikasi Amalan']],
    henti: 'Jenis pengantaraan sudah dinamakan, ditafsir dan dibandingkan. Berhenti sebelum cadangan.',
    nota, rekod: { pu: m.pu.map(v => v.id), kedua: false, perantara: true },
    gerakan: [
      { label: 'Dapatan dan jenis pengantaraan', saham: 2, ayat: dapat },
      { label: 'Makna dapatan', ayat: makna },
      { label: 'Perbandingan dengan kajian lepas', saham: 3, ayat: banding },
      { label: 'Penjelasan teori dan pendirian pengkaji', saham: 2, ayat: jelas }
    ]
  };
};
P['b5.kumpulan'] = ({ t, k }) => {
  const kp = t.kumpulan || {}; const s = ((t.dapatan || {}).kumpulan || {}).status; const A = `${k.ins} ${kp.a || isi('kumpulan pertama')}`, B = `${k.ins} ${kp.b || isi('kumpulan kedua')}`;
  const dapat = s === 'ada' ? `Dapatan menunjukkan terdapat perbezaan yang signifikan antara ${A} dengan ${B}, iaitu ${isi('pemboleh ubah atau laluan yang berbeza, dengan statistik')}.` : s === 'tiada' ? `Dapatan menunjukkan tiada perbezaan yang signifikan antara ${A} dengan ${B} ${isi('statistik ujian')}.` : isi(`dapatan perbandingan antara ${A} dengan ${B}, dengan statistik`) + '.';
  return {
    label: 'Perbincangan perbandingan kumpulan', berat: 5,
    fungsi: `Mentafsir dapatan perbandingan berdasarkan ${kp.asas || 'kumpulan'} dan menerangkan puncanya.`,
    masuk: ['Dapatan perbandingan dalam satu hingga dua ayat', 'Perbandingan dengan kajian lepas', 'Penjelasan berdasarkan konteks setiap kumpulan'],
    jangan: [['Jadual perbandingan', 'Bab 4'], ['Cadangan kepada setiap kumpulan', 'Implikasi Amalan']],
    henti: 'Perbezaan atau ketiadaan perbezaan sudah dijelaskan dengan sekurang-kurangnya dua punca yang munasabah.',
    nota: s ? [] : ['Isi keputusan perbandingan kumpulan dalam bahagian "Keputusan kajian" supaya draf disesuaikan.'],
    gerakan: [
      { label: 'Dapatan', ayat: [dapat] },
      { label: 'Perbandingan dengan kajian lepas', saham: 2, ayat: [`Dapatan ini ${isi('selari atau tidak selari')} dengan ${isi('Pengarang (Tahun)')}, yang melaporkan ${isi('dapatan dan latar')}.`] },
      { label: 'Penjelasan', saham: 2, ayat: [s === 'tiada' ? `Ketiadaan perbezaan ini mungkin berpunca daripada ${isi('punca pertama, contohnya dasar dan latihan yang seragam')} dan ${isi('punca kedua')}.` : `Perbezaan ini mungkin berpunca daripada ${isi('punca pertama, contohnya capaian infrastruktur')} dan ${isi('punca kedua')}.`] }
    ]
  };
};
P['b5.implikasi'] = () => ({
  label: 'Pembuka implikasi', berat: 0.5,
  fungsi: 'Memperkenalkan tiga jenis implikasi.', masuk: ['Satu ayat pembuka'], jangan: [['Butiran implikasi', 'subseksyen masing-masing']], henti: 'Satu ayat.',
  gerakan: [{ label: 'Pembuka', ayat: ['Dapatan kajian ini membawa implikasi kepada teori, amalan dan dasar.'] }]
});
P['b5.iteori'] = ({ t, m, k }) => {
  const te = (t.teori || []).filter(x => (x.nama || '').trim()); const teori = te.length ? senaraiDan(te.map(x => x.nama)) : isi('teori sandaran'); const r = jajaran(t).filter(x => x.label);
  return {
    label: 'Implikasi teori', berat: 5,
    fungsi: 'Menyatakan perkara yang ditambah atau diubah oleh dapatan terhadap teori dan model sedia ada.',
    masuk: ['Sokongan atau cabaran terhadap teori sandaran', m.M ? `Sumbangan model kajian, khususnya peranan ${m.M.nama}` : 'Sumbangan model kajian', `Sumbangan konteks: ${k.K}`],
    jangan: [['Ulangan perbincangan dapatan', 'Perbincangan Dapatan Kajian'], [`Cadangan kepada ${k.pem}`, 'Implikasi Amalan'], ['Dakwaan sumbangan yang tidak disokong oleh dapatan', 'gugurkan']],
    henti: 'Setiap implikasi berpunca daripada satu dapatan yang dinamakan.',
    gerakan: [
      { label: 'Teori sandaran', saham: 2, ayat: [`Pertama, dapatan ${julatLabel(r) || isi('hipotesis yang berkaitan')} ${isi('menyokong atau mencabar')} ${teori} dalam konteks ${k.K}, kerana ${isi('sebab')}.`] },
      { label: 'Model kajian', saham: 2, ayat: [m.M ? `Kedua, peranan ${m.M.nama} sebagai perantara menunjukkan ${isi('perkara yang ditambah kepada model sedia ada')}.` : `Kedua, model kajian ini menunjukkan ${isi('perkara yang ditambah kepada model sedia ada')}.`] },
      { label: 'Konteks', ayat: [`Ketiga, kajian ini meluaskan bukti kepada ${k.K}, iaitu latar yang ${isi('kurang diteliti, selaras dengan jurang dalam Bab 1')}.`] }
    ]
  };
};
P['b5.iamalan'] = ({ m, k }) => ({
  label: 'Implikasi amalan', berat: 5,
  fungsi: 'Menterjemahkan dapatan kepada tindakan yang boleh diambil oleh pihak di sekolah dan pejabat pendidikan.',
  masuk: [`Cadangan kepada ${k.pem}`, `Cadangan kepada ${k.res}`, 'Cadangan kepada pegawai pendidikan daerah dan negeri'],
  jangan: [['Cadangan yang tidak berpunca daripada dapatan', 'gugurkan'], ['Cadangan kajian', 'Cadangan Kajian Lanjutan'], ['Cadangan dasar peringkat kementerian', 'Implikasi Dasar']],
  henti: 'Setiap cadangan menyebut siapa, apa dan dapatan yang menjadi asasnya.',
  gerakan: [
    { label: 'Kepada ' + k.pem, saham: 2, ayat: [`Kepada ${k.pem}, dapatan ${isi('hipotesis yang berkaitan')} menunjukkan ${isi('amalan yang wajar diutamakan')}.`, `Amalan ini penting kerana ${isi('dimensi atau laluan yang paling kuat pengaruhnya')}.`] },
    { label: 'Kepada ' + k.res, ayat: [`Kepada ${k.res}, dapatan ini menunjukkan ${isi('tindakan yang boleh diambil')}${m.M ? ', khususnya melalui ' + m.M.nama : ''}.`] },
    { label: 'Kepada pegawai pendidikan', ayat: [`Kepada pegawai pendidikan daerah dan negeri, dapatan ini menjadi asas bagi ${isi('program sokongan, latihan atau pemantauan')}.`] }
  ]
});
P['b5.idasar'] = ({ m, k }) => ({
  label: 'Implikasi dasar', berat: 4,
  fungsi: 'Menyatakan input dapatan kepada dasar dan garis panduan di peringkat kementerian.',
  masuk: ['Kaitan dapatan dengan dasar yang dinamakan', 'Satu hingga tiga cadangan dasar, setiap satu dengan dapatan sandaran'],
  jangan: [['Cadangan kepada sekolah', 'Implikasi Amalan'], ['Kritikan dasar tanpa dapatan sandaran', 'gugurkan']],
  henti: 'Setiap cadangan dasar boleh dijejak kepada satu dapatan.',
  gerakan: [{ label: 'Input kepada dasar', saham: 2, ayat: [`Dapatan kajian ini memberikan input kepada pelaksanaan ${k.dasar}.`, isi('cadangan dasar pertama, dikaitkan dengan satu dapatan') + '.', isi(`cadangan kedua, contohnya standard, latihan atau pemantauan ${m.X[0].nama}`) + '.'] }]
});
P['b5.batasan'] = ({ k, kd }) => ({
  label: 'Batasan selepas kajian', berat: 3,
  fungsi: 'Mengakui batasan yang mempengaruhi tafsiran dapatan, selepas kajian selesai.',
  masuk: ['Batasan reka bentuk', 'Batasan sampel dan lokasi', 'Batasan pengukuran', 'Kesan setiap batasan terhadap tafsiran'],
  jangan: [['Salinan Batasan Kajian Bab 1 tanpa perubahan', 'tulis semula berdasarkan pengalaman kajian sebenar'], ['Cadangan kajian', 'Cadangan Kajian Lanjutan']],
  henti: 'Tiga hingga empat batasan, setiap satu dengan kesannya terhadap tafsiran.',
  gerakan: [{ label: 'Batasan dan kesannya', saham: 3, ayat: [`Pertama, reka bentuk ${kd.reka || isi('reka bentuk')} tidak membolehkan kesimpulan sebab dan akibat yang muktamad.`, `Kedua, sampel terbatas kepada ${k.RK}, maka generalisasi kepada ${isi('kumpulan atau lokasi lain')} perlu dibuat dengan berhati-hati.`, `Ketiga, semua pemboleh ubah diukur melalui laporan ${k.res}, maka ${isi('kesan terhadap dapatan dan langkah kawalan yang telah diambil')}.`, isi('batasan lain yang ditemui semasa kajian dijalankan') + '.'] }]
});
P['b5.cadangan'] = ({ m }) => ({
  label: 'Cadangan kajian lanjutan', berat: 3,
  fungsi: 'Mencadangkan kajian seterusnya yang berpunca daripada batasan dan dapatan kajian ini.',
  masuk: ['Satu cadangan bagi setiap batasan', 'Cadangan daripada dapatan di luar jangkaan', 'Jurang kaedah, contohnya reka bentuk longitudinal atau kaedah campuran'],
  jangan: [['Cadangan amalan', 'Implikasi Amalan'], ['Cadangan umum yang tidak berkaitan dengan kajian ini', 'gugurkan']],
  henti: 'Setiap cadangan boleh dijejak kepada satu batasan atau satu dapatan.',
  gerakan: [{ label: 'Cadangan', saham: 3, ayat: [`Pertama, kajian lanjutan wajar menggunakan reka bentuk longitudinal bagi mengesahkan arah pengaruh antara ${senaraiDan(m.X.concat([m.M, m.Y]).filter(Boolean).map(v => v.sing || v.nama))}.`, `Kedua, kajian boleh diluaskan kepada ${isi('negeri, jenis sekolah atau peringkat lain')}.`, `Ketiga, ${isi('pemboleh ubah lain, contohnya penyederhana atau perantara tambahan')} wajar dimasukkan ke dalam model.`, `Keempat, kaedah kualitatif boleh digunakan untuk menerangkan ${isi('dapatan di luar jangkaan')}.`] }]
});
P['b5.kesimpulan'] = ({ t, m, k }) => {
  const r = jajaran(t); const ayat = [];
  const lg = r.filter(x => x.jenis === 'langsung' && x.ke === m.Y && m.X.includes(x.dari)); const pr = r.filter(x => x.jenis === 'perantara');
  const st = lg.map(x => dapatLaluan(t, x.k).status); const z = pr.length ? tipologiZhao(((t.dapatan || {}).perantara || {})[pr[0].dari.id] || {}) : null;
  const x = senaraiDan(m.X.map(v => v.nama)), y = m.Y.nama;
  if (st.length && st.every(Boolean) && (!z || z.lengkap)) {
    const lsg = st.every(s => s === 'disokong'), tak = z ? z.indSig : false;
    ayat.push(lsg && tak ? `Kajian ini mendapati ${x} mempengaruhi ${y} secara langsung dan secara tidak langsung melalui ${m.M.nama}.` : lsg ? `Kajian ini mendapati ${x} mempengaruhi ${y} secara langsung${z ? ', tetapi tidak melalui ' + m.M.nama : ''}.` : tak ? `Kajian ini mendapati ${x} mempengaruhi ${y} melalui ${m.M.nama}, bukan secara langsung.` : `Kajian ini mendapati ${x} tidak mempengaruhi ${y} secara signifikan dalam kalangan ${k.RK}.`);
  } else ayat.push(`Kajian ini menunjukkan ${isi('jawapan satu ayat kepada tujuan kajian')}.`);
  ayat.push(`Dapatan ini menegaskan bahawa ${isi('mesej utama kajian dalam satu ayat')}.`, isi(`ayat penutup tentang sumbangan kajian kepada ${k.K}`) + '.');
  return {
    label: 'Kesimpulan', berat: 2.5,
    fungsi: 'Menjawab tujuan kajian dalam bentuk paling ringkas dan menutup tesis.',
    masuk: ['Jawapan kepada tujuan kajian', 'Mesej utama', 'Ayat penutup'],
    jangan: [['Dapatan atau sitasi baharu', 'seksyen berkenaan'], ['Ulangan penuh ringkasan kajian', 'ringkaskan kepada mesej utama']],
    henti: 'Satu hingga dua perenggan. Pembaca yang hanya membaca perenggan ini tahu jawapan kepada tujuan kajian.',
    gerakan: [{ label: 'Jawapan, mesej dan penutup', ayat }]
  };
};
/* ---------- seksyen yang tidak dikenali ---------- */
const LAIN = ({ ctx }) => ({
  label: 'Di luar peta', berat: 1.2, luar: true,
  fungsi: `Seksyen "${ctx.tajuk || 'tanpa tajuk'}" tidak dikenali oleh peta bab ini, maka sistem tidak dapat menetapkan sempadannya.`,
  masuk: [], jangan: [],
  henti: 'Tentukan dahulu soalan kajian atau pemboleh ubah yang dilayan oleh seksyen ini. Jika tiada, gabungkan kandungannya ke dalam seksyen induk atau gugurkan.',
  gerakan: []
});

/* Panduan bagi satu kunci. ctx: { n, tajuk, aras, aras1: [tajuk aras 1], anak: [tajuk subseksyen terus], pilih } */
export function panduan(t, kunci, ctx) {
  ctx = ctx || {}; const m = model(t); const k = ktx(t); const [jenis, a1, a2] = String(kunci || '').split(':');
  const asas = { jenis, label: '', berat: 1, fungsi: '', masuk: [], jangan: [], henti: '', gerakan: [], nota: [] };
  if (!m.ok) return Object.assign(asas, LAIN({ ctx }), { jenis });
  const c = { t, m, k, hb: hubung(t), kd: t.kaedah || {}, sb: sebutan(), D: awal(k.diri), d: k.diri, a1, a2, ctx, kunci };
  let p = null; try { p = P[jenis] ? P[jenis](c) : null; } catch (e) { p = null; }
  const out = Object.assign(asas, p || LAIN(c), { jenis });
  out.gerakan = (out.gerakan || []).map(g => Object.assign({ saham: 1, ayat: [] }, g)).filter(g => g.ayat.length || (g.senarai && g.senarai.length) || g.jadual);
  out.gerakan.forEach(g => { g.ayat = g.ayat.map(a => { a = awal(String(a).trim()); return /[.?!:;]$/.test(a) ? a : a + '.'; }); });
  return out;
}

/* Label konstruk: apabila nama ringkas bukan sebahagian daripada nama penuh (contoh: nama penuh mengandungi "digital" tetapi nama ringkas tidak),
   tajuk yang menggunakan setiap bentuk dikira supaya ketidakseragaman label kelihatan pada peringkat bab. */
export function labelKonstruk(t, kad) {
  const m = model(t); const out = [];
  m.pu.forEach(v => {
    const penuh = nrm(v.nama), rg = nrm(v.ringkas); if (!rg || rg === penuh || (' ' + penuh + ' ').includes(' ' + rg + ' ')) return;
    const a = [], b = []; kad.forEach(k => { const tj = ' ' + nrm(k.tajuk) + ' '; if (tj.includes(' ' + penuh + ' ')) a.push(k.tajuk); else if (tj.includes(' ' + rg + ' ')) b.push(k.tajuk); });
    if (a.length && b.length) out.push({ pu: v.id, penuh: tajukHuruf(v.nama), ringkas: tajukHuruf(v.ringkas), bilPenuh: a.length, bilRingkas: b.length, contoh: b.slice(0, 3) });
  });
  return out;
}

/* ================= susunan satu bab: kad seksyen, peruntukan dan status ================= */
/* nota: [{ id, tajuk, aras, patah }] seksyen buku nota mengikut urutan; jika kosong, peta janaan digunakan.
   rj: set tesis rujukan yang sudah disahkan (pilihan). Jika ada, setiap kad menerima k.rj (padanan dan panjang penanda aras), dan, apabila
   Teras menetapkan agihan 'rujukan', peruntukan bab dibahagi mengikut panjang penanda aras itu, bukan wajaran am. */
export function susunBab(t, n, nota, rj) {
  const kanon = petaBab(t, n); const bertajuk = (nota || []).filter(s => (s.tajuk || '').trim()); let kad;
  if (bertajuk.length) { const patah = new Map(bertajuk.map(s => [s.id, s.patah || 0])); kad = kelaskan(t, n, bertajuk).map(k => Object.assign(k, { sumber: 'nota', patah: patah.get(k.id) || 0 })); }
  else kad = kanon.map(e => ({ id: null, tajuk: e.tajuk, aras: e.aras, kunci: e.kunci, pu: null, nota: [], sumber: 'peta', patah: 0, pilih: !!e.pilih }));
  const kira = {}; kad.forEach(k => { kira[k.kunci] = (kira[k.kunci] || 0) + 1; if (kira[k.kunci] > 1 && !/\.lain:/.test(k.kunci)) k.nota.push('Seksyen ini mempunyai fungsi yang sama dengan satu seksyen terdahulu dalam bab ini. Pertimbangkan untuk menggabungkannya.'); });
  const ada = new Set(kad.map(k => k.kunci)); const adaAwalan = aw => kad.some(k => k.kunci.startsWith(aw));
  const puas = e => ada.has(e.kunci) || (SETARA[e.kunci] || []).some(s => s.every(x => ada.has(x))) || (e.kunci.startsWith('b2.dimensiinduk:') && adaAwalan('b2.dimensi:' + e.kunci.split(':')[1] + ':')) || (e.kunci.startsWith('b4.cfa:') && adaAwalan('b4.ukuritem:'));
  const tiada = bertajuk.length ? kanon.filter(e => !puas(e)) : [];
  const aras1 = kad.filter(k => k.aras === 1).map(k => k.tajuk);
  kad.forEach((k, i) => {
    const anak = []; for (let j = i + 1; j < kad.length && kad[j].aras > k.aras; j++) if (kad[j].aras === k.aras + 1) anak.push(kad[j].tajuk);
    k.p = panduan(t, k.kunci, { n, tajuk: k.tajuk, aras: k.aras, aras1, anak, pilih: k.pilih });
    k.berat = k.p.berat; k.kunciBajet = n + '|' + k.kunci; k.luar = !!k.p.luar;
  });
  const adaRj = !!(rj && rj.padanan); let rjr = null;
  if (adaRj) { pasangRujukan(rj, model(t), kad); if ((t.bajet || {}).agihan === 'rujukan') rjr = beratRujukan(kad); } else kad.forEach(k => { k.rj = null; });
  agihBajet(bajetBab(t, n), kad, (t.bajet || {}).manual);
  kad.forEach(k => { if (k.p.tetap) { k.perenggan = k.p.gerakan.length; k.bahagi = k.p.gerakan.map(() => 1); } else k.bahagi = agihPerenggan(k.perenggan, k.p.gerakan); k.status = statusPatah(k.patah, k.bajet); k.slot = kiraSlot(teksDraf(k)); });
  const ring = { bajet: bajetBab(t, n), patah: kad.reduce((s, k) => s + (k.patah || 0), 0), seksyen: kad.length, lebih: kad.filter(k => k.status === 'lebih').length, bawah: kad.filter(k => k.status === 'bawah').length, dalam: kad.filter(k => k.status === 'dalam').length, kosong: kad.filter(k => k.status === 'kosong').length, luar: kad.filter(k => k.luar).length, slot: kad.reduce((s, k) => s + k.slot, 0), dariNota: !!bertajuk.length };
  ring.status = statusPatah(ring.patah, ring.bajet);
  if (adaRj) {
    /* skala: nisbah had seksyen kepada panjang penanda aras, bagi kad yang berpenanda aras dan tidak mempunyai had sendiri */
    let had = 0, aras = 0; kad.forEach(k => { if (k.rj && k.rj.panjang && !k.bajetManual) { had += k.bajet; aras += k.rj.panjang; } });
    ring.rj = { aktif: !!rjr, liputan: liputan(kad), jumlah: kad.reduce((s, k) => s + ((k.rj && k.rj.panjang) || 0), 0), skala: rjr && aras ? had / aras : 0 };
  } else ring.rj = null;
  return { n, kad, tiada, ring, kanon, label: bertajuk.length ? labelKonstruk(t, kad) : [] };
}
/* Draf satu kad sebagai teks biasa: label gerakan dalam kurungan siku, ayat sebagai perenggan, senarai dan jadual sebagai baris. */
export function teksDraf(k, tanpaLabel) {
  const baris = [];
  (k.p.gerakan || []).forEach((g, i) => {
    const bil = k.bahagi && !g.senarai && !g.jadual && !k.p.tetap ? k.bahagi[i] : 0; if (!tanpaLabel) baris.push('[' + g.label + (bil ? ': lebih kurang ' + bil + ' perenggan' : '') + ']');
    if (g.ayat.length) baris.push(g.ayat.join(' '));
    (g.senarai || []).forEach(x => baris.push(x));
    if (g.jadual) { baris.push(g.jadual.kepala.join(' | ')); g.jadual.baris.forEach(r => baris.push(r.join(' | '))); }
    baris.push('');
  });
  return baris.join('\n').trim();
}
export function teksSempadan(k) {
  const p = k.p; const b = ['Fungsi: ' + p.fungsi];
  if (p.masuk.length) b.push('Masuk: ' + p.masuk.join('; ') + '.');
  if (p.jangan.length) b.push('Jangan masuk: ' + p.jangan.map(([a, ke]) => a + ' (' + ke + ')').join('; ') + '.');
  if (p.henti) b.push('Tanda berhenti: ' + p.henti);
  teksRujukan(k).forEach(x => b.push(x));
  return b.join('\n');
}
