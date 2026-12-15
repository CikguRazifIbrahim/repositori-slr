/* Bina Bab (v1.55.0): teras logik tanpa DOM bagi tab "Bina Bab" dalam Tulisan Tesis.
   Idea asas: maklumat teras kajian dimasukkan sekali sahaja ("Teras kajian"), kemudian sistem menjana senarai subtopik, sempadan setiap
   subtopik, peruntukan patah perkataan dan draf berslot bagi Bab 1 hingga Bab 5. Bagi Bab 4 (sejak v1.56.0), draf ialah kerangka pelaporan
   sahaja: setiap nilai statistik kekal sebagai slot kerana angkanya ditentukan oleh output analisis (lihat Ruang Output SPSS dan AMOS
   dalam Pandu Tulis).
   Modul ini tidak memanggil sebarang model bahasa dan tidak menggunakan token: semua ayat dibina daripada templat dan nilai Teras.
   Integriti: sistem tidak mereka sitasi, statistik atau dapatan. Perkara yang tidak diketahui ditulis sebagai slot [ISI: ...] dan
   [RUJUKAN DIPERLUKAN: ...] supaya Prof Dr tahu dengan tepat bahagian yang masih perlu diisi dan disahkan.
   Fail berkaitan: mod/bina-bab.js (peta bab, pengelasan seksyen, sempadan dan templat ayat) dan mod/bina.js (antara muka). */

export const VERSI = 1;
export const isi = s => '[ISI: ' + s + ']';
export const ruj = s => '[RUJUKAN DIPERLUKAN: ' + s + ']';
export const RX_SLOT = /\[(?:ISI|RUJUKAN DIPERLUKAN): [^\]]*\]/g;
export const kiraSlot = teks => (String(teks || '').match(RX_SLOT) || []).length;

/* ---------------- pembantu teks ---------------- */
const KATA_KECIL = new Set(['dan', 'atau', 'dengan', 'di', 'ke', 'dari', 'daripada', 'kepada', 'terhadap', 'dalam', 'untuk', 'bagi', 'yang', 'sebagai', 'antara', 'oleh', 'pada', 'serta', 'tentang']);
/* Huruf besar gaya tajuk: kata sendi dan kata hubung kekal huruf kecil; singkatan dan perkataan berhuruf besar di tengah (DigCompEdu) dikekalkan. */
export function tajukHuruf(s) {
  return String(s || '').trim().split(/\s+/).filter(Boolean).map((w, i) => {
    if (/[A-Z]/.test(w.slice(1)) || /^\(?[A-Z0-9-]+\)?[,.;:]?$/.test(w)) return w;
    const k = w.toLowerCase();
    if (i > 0 && KATA_KECIL.has(k)) return k;
    return k.replace(/^([^\p{L}]*)(\p{L})/u, (_, a, b) => a + b.toUpperCase());
  }).join(' ');
}
export const awal = s => { s = String(s || ''); return s.charAt(0) === '[' ? s : s.charAt(0).toUpperCase() + s.slice(1); };
export function senaraiDan(a, kata) { a = (a || []).filter(Boolean); if (a.length < 2) return a[0] || ''; return a.slice(0, -1).join(', ') + ' ' + (kata || 'dan') + ' ' + a[a.length - 1]; }
const ANGKA = ['sifar', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'lapan', 'sembilan', 'sepuluh', 'sebelas', 'dua belas'];
export const bilangan = n => (Number.isInteger(n) && n >= 0 && n < ANGKA.length ? ANGKA[n] : String(n));
const URUTAN = ['Pertama', 'Kedua', 'Ketiga', 'Keempat', 'Kelima', 'Keenam', 'Ketujuh', 'Kelapan', 'Kesembilan', 'Kesepuluh'];
export const urutan = i => URUTAN[i] || 'Seterusnya';
export function ribu(n) { const s = String(n == null ? '' : n).trim(); if (!/^\d+([.,]\d+)*$/.test(s)) return s; const x = Number(s.replace(/,/g, '')); return Number.isFinite(x) ? x.toLocaleString('en-US') : s; }
/* Nilai statistik yang tidak boleh melebihi satu ditulis tanpa sifar di hadapan titik perpuluhan (.45, < .001); nilai lain dikekalkan (4.26). */
export function stat(v) {
  const s = String(v == null ? '' : v).trim().replace(/\s+/g, ' '); if (!s) return '';
  const m = s.match(/^([<>=]\s*)?(-?)0?([.,]\d+)$/); if (!m) return s;
  return (m[1] ? m[1].trim() + ' ' : '') + m[2] + m[3].replace(',', '.');
}
export function nilaiP(p) { const s = stat(p); if (!s) return ''; return /^[<>=]/.test(s) ? 'p ' + s : 'p = ' + s; }
export const nomborDari = v => { const x = parseFloat(String(v == null ? '' : v).replace(/[<>=\s]/g, '').replace(',', '.')); return Number.isFinite(x) ? x : null; };
/* Normalisasi tajuk bagi padanan: huruf kecil, tanpa nombor seksyen dan tanpa tanda baca (sama dengan norm() dalam mod/tulisan.js). */
export const nrm = s => String(s || '').toLowerCase().replace(/^\s*(bab\s*\d+[.:]?\s*)?/i, '').replace(/^[\d.]+\s*/, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
export const tanpaKurung = s => String(s || '').replace(/\([^)]*\)/g, ' ');
export const patahKata = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;

/* ---------------- Teras kajian ---------------- */
export const PU_KOSONG = () => ({ id: '', peranan: 'bebas', nama: '', ringkas: '', sing: '', kerangka: '', sumber: '', dimensi: [], unit: 'dimensi', item: '', penilai: '', kataModel: 'Model', model: [], tema: '', kunci: '' });
const KAEDAH_KOSONG = () => ({ pendekatan: '', reka: '', falsafah: '', N: '', n: '', kaedahSaiz: '', teknik: '', strata: '', skala: '', bilPakar: '', cvi: '', rintisN: '', alpha: '', tadbir: '', tempoh: '', kelulusan: '', perisian: '', sem: 'CB-SEM', bootstrap: '', ci: '95', tipologi: '', analisisKumpulan: '', aras: '.05' });
const JURANG_KOSONG = () => ({ pembuka: '', fungsi: '', hasil1: '', hasil2: '', mek1: '', mek2: '', mek3: '', keluarga: '', fenomena: '', k: [] });
export const K_KOSONG = () => ({ pengarang: '', tahun: '', jenis: 'HASIL', dikaji: '', latar: '', tinggal: '', n: '', elemen: [] });
/* agihan: cara peruntukan bab dibahagi kepada seksyen. 'wajaran' menggunakan wajaran fungsi setiap seksyen; 'rujukan' menggunakan panjang
   seksyen yang setara dalam tesis rujukan (hanya berkesan apabila set tesis rujukan sudah diimport; lihat mod/bina-rujukan.js). */
export const BAJET_LALAI = () => ({ jumlah: 80000, bab: { 1: 12, 2: 30, 3: 18, 4: 25, 5: 15 }, manual: {}, agihan: 'wajaran' });
export function terasKosong() {
  return {
    v: VERSI, contoh: false, tajuk: '', peringkat: 'Doktor Falsafah', universiti: '', bidang: '',
    institusi: '', negeri: '', responden: '', pemimpin: '', dasar: '',
    kumpulan: { ada: false, asas: '', a: '', b: '', hipotesis: false },
    pu: [Object.assign(PU_KOSONG(), { id: 'p1', peranan: 'bebas' }), Object.assign(PU_KOSONG(), { id: 'p2', peranan: 'bersandar' })],
    teori: [], konteksBab2: [], kaedah: KAEDAH_KOSONG(),
    gaya: { diri: 'pengkaji', hubung: 'pengaruh', hipotesis: 'alternatif', gabungSoalan: true, tahap: true },
    jurang: JURANG_KOSONG(), dapatan: { tahap: {}, laluan: {}, perantara: {}, kumpulan: { status: '', nota: '' } }, bajet: BAJET_LALAI()
  };
}
/* Contoh pra-isi: kajian Prof Dr seperti yang direkodkan dalam profil kajian aplikasi (mod/isi.js) dan subtopik proposal (mod/tulisan.js).
   Medan yang tidak diketahui sistem (bilangan populasi, sumber kaedah, sumber dimensi perantara) sengaja dibiarkan kosong supaya muncul sebagai slot. */
export function terasLalai() {
  const t = terasKosong();
  Object.assign(t, {
    contoh: true,
    tajuk: 'Pengaruh Kepimpinan Digital Guru Besar terhadap Kompetensi Digital Guru dengan Pengurusan Pengetahuan Organisasi sebagai Perantara di Sekolah Rendah Negeri Perak',
    peringkat: 'Doktor Falsafah', universiti: 'Universiti Pendidikan Sultan Idris', bidang: 'pengurusan pendidikan',
    institusi: 'sekolah rendah', negeri: 'Negeri Perak', responden: 'guru', pemimpin: 'guru besar', dasar: 'Dasar Pendidikan Digital',
    kumpulan: { ada: true, asas: 'lokasi sekolah', a: 'bandar', b: 'luar bandar', hipotesis: false },
    pu: [
      Object.assign(PU_KOSONG(), { id: 'x', peranan: 'bebas', nama: 'kepimpinan digital guru besar', ringkas: 'kepimpinan digital', sing: 'KD', kerangka: 'Standard ISTE untuk Pemimpin Pendidikan', sumber: 'ISTE, 2024', unit: 'dimensi', item: '61', penilai: 'penilaian guru terhadap guru besar', kataModel: 'Model', tema: 'Kepimpinan Digital', kunci: 'kepimpinan digital, digital leadership',
        dimensi: ['Penyokong Kewarganegaraan Digital', 'Perancang Berwawasan', 'Pemimpin Pemerkasa', 'Pereka Bentuk Sistem', 'Pembelajar Berhubung'] }),
      Object.assign(PU_KOSONG(), { id: 'm', peranan: 'perantara', nama: 'pengurusan pengetahuan digital organisasi', ringkas: 'pengurusan pengetahuan organisasi', sing: 'PPDO', kerangka: '', sumber: '', unit: 'dimensi', item: '40', penilai: 'penilaian kendiri guru', kataModel: 'Model', tema: 'Pengurusan Pengetahuan Organisasi', kunci: 'pengurusan pengetahuan, knowledge management',
        dimensi: ['Pemerolehan Digital', 'Penyimpanan dan Pendokumentasian Digital', 'Perkongsian Digital', 'Penciptaan Digital', 'Pengaplikasian Digital'] }),
      Object.assign(PU_KOSONG(), { id: 'y', peranan: 'bersandar', nama: 'kompetensi digital guru', ringkas: 'kompetensi digital guru', sing: 'KDG', kerangka: 'Kerangka DigCompEdu', sumber: 'Redecker, 2017', unit: 'bidang', item: '37', penilai: 'penilaian kendiri guru', kataModel: 'Kerangka', tema: 'Kompetensi Digital Guru', kunci: 'kompetensi digital, digital competence, digital competency',
        dimensi: ['Penglibatan Profesional', 'Sumber Digital', 'Pengajaran dan Pembelajaran', 'Pentaksiran', 'Memperkasa Murid', 'Membimbing Kompetensi Digital Murid'] })
    ],
    teori: [{ nama: 'Teori Kognitif Sosial', sumber: '', peranan: '' }],
    konteksBab2: ['Transformasi Pendidikan Digital Negara', 'Dasar Pendidikan Digital (2023-2030)'],
    kaedah: Object.assign(KAEDAH_KOSONG(), { pendekatan: 'kuantitatif', reka: 'tinjauan keratan rentas', teknik: 'persampelan kelompok berstrata pelbagai peringkat', strata: 'lokasi sekolah', skala: 'skala kekerapan 1 hingga 10', perisian: 'IBM SPSS Amos', sem: 'CB-SEM', bootstrap: '5,000', ci: '95', tipologi: 'Zhao, Lynch dan Chen (2010)', aras: '.05' }),
    jurang: Object.assign(JURANG_KOSONG(), { pembuka: 'Dalam persekitaran yang semakin digital' })
  });
  return t;
}
const teksBersih = v => (v == null ? '' : String(v));
const senaraiBersih = a => (Array.isArray(a) ? a : String(a || '').split('\n')).map(x => String(x || '').trim()).filter(Boolean);
/* Bentuk Teras yang dimuatkan daripada simpanan dilengkapkan supaya setiap medan wujud dan berjenis betul (versi lama, salinan separa). */
export function kemasTeras(mentah) {
  const k = terasKosong(); const s = mentah && typeof mentah === 'object' ? mentah : {};
  const t = Object.assign({}, k);
  ['tajuk', 'peringkat', 'universiti', 'bidang', 'institusi', 'negeri', 'responden', 'pemimpin', 'dasar'].forEach(f => { if (s[f] != null) t[f] = teksBersih(s[f]); });
  t.contoh = !!s.contoh;
  t.kumpulan = Object.assign({}, k.kumpulan, s.kumpulan || {}); t.kumpulan.ada = !!t.kumpulan.ada; t.kumpulan.hipotesis = !!t.kumpulan.hipotesis;
  const guna = new Set();
  t.pu = (Array.isArray(s.pu) ? s.pu : k.pu).filter(p => p && typeof p === 'object').map((p, i) => {
    const o = Object.assign(PU_KOSONG(), p); o.dimensi = senaraiBersih(p.dimensi); o.model = senaraiBersih(p.model);
    ['nama', 'ringkas', 'sing', 'kerangka', 'sumber', 'unit', 'item', 'penilai', 'kataModel', 'tema', 'kunci'].forEach(f => { o[f] = teksBersih(o[f]); });
    if (!['bebas', 'perantara', 'bersandar'].includes(o.peranan)) o.peranan = 'bebas';
    let id = String(o.id || '').replace(/[^a-z0-9]/gi, '').toLowerCase() || 'p' + (i + 1); while (guna.has(id)) id += 'a'; guna.add(id); o.id = id;
    if (!o.unit) o.unit = 'dimensi'; if (!o.kataModel) o.kataModel = 'Model';
    return o;
  });
  t.teori = (Array.isArray(s.teori) ? s.teori : []).filter(x => x && typeof x === 'object').map(x => ({ nama: teksBersih(x.nama), sumber: teksBersih(x.sumber), peranan: teksBersih(x.peranan) }));
  t.konteksBab2 = senaraiBersih(s.konteksBab2);
  t.kaedah = Object.assign(KAEDAH_KOSONG(), s.kaedah || {}); Object.keys(t.kaedah).forEach(f => { t.kaedah[f] = teksBersih(t.kaedah[f]); });
  t.gaya = Object.assign({}, k.gaya, s.gaya || {});
  if (!['pengkaji', 'penyelidik'].includes(t.gaya.diri)) t.gaya.diri = 'pengkaji';
  if (!['pengaruh', 'hubungan', 'kesan'].includes(t.gaya.hubung)) t.gaya.hubung = 'pengaruh';
  if (!['alternatif', 'nol'].includes(t.gaya.hipotesis)) t.gaya.hipotesis = 'alternatif';
  t.gaya.gabungSoalan = t.gaya.gabungSoalan !== false; t.gaya.tahap = t.gaya.tahap !== false;
  t.jurang = Object.assign(JURANG_KOSONG(), s.jurang || {});
  t.jurang.k = (Array.isArray(t.jurang.k) ? t.jurang.k : []).filter(x => x && typeof x === 'object').map(x => { const o = Object.assign(K_KOSONG(), x); o.elemen = Array.isArray(x.elemen) ? x.elemen.filter(e => ['y', 'konteks', 'm', 'x'].includes(e)) : []; if (!JENIS_K[o.jenis]) o.jenis = 'HASIL'; return o; });
  const d = s.dapatan || {};
  t.dapatan = { tahap: Object.assign({}, d.tahap || {}), laluan: Object.assign({}, d.laluan || {}), perantara: Object.assign({}, d.perantara || {}), kumpulan: Object.assign({ status: '', nota: '' }, d.kumpulan || {}) };
  const b = s.bajet || {}; const bl = BAJET_LALAI();
  t.bajet = { jumlah: Math.max(1000, Math.min(400000, Math.round(+b.jumlah) || bl.jumlah)), bab: {}, manual: {}, agihan: b.agihan === 'rujukan' ? 'rujukan' : 'wajaran' };
  [1, 2, 3, 4, 5].forEach(n => { const v = b.bab && b.bab[n] != null ? +b.bab[n] : bl.bab[n]; t.bajet.bab[n] = Number.isFinite(v) && v >= 0 && v <= 100 ? v : bl.bab[n]; });
  Object.keys(b.manual || {}).forEach(key => { const v = Math.round(+b.manual[key]); if (Number.isFinite(v) && v > 0) t.bajet.manual[key] = v; });
  t.v = VERSI;
  return t;
}

/* ---------------- model kajian ---------------- */
export const PERANAN = { bebas: 'pemboleh ubah bebas', perantara: 'pemboleh ubah perantara', bersandar: 'pemboleh ubah bersandar' };
/* Model yang disokong: satu pemboleh ubah bersandar, satu atau lebih pemboleh ubah bebas, dan paling banyak satu perantara.
   Urutan laluan mengikut kelaziman tesis: X ke Y, X ke M, M ke Y, kemudian kesan tidak langsung X ke Y melalui M. */
export function model(t) {
  const pu = (t.pu || []).filter(p => (p.nama || '').trim());
  const Y = pu.find(p => p.peranan === 'bersandar') || null;
  const M = pu.find(p => p.peranan === 'perantara') || null;
  const X = pu.filter(p => p.peranan === 'bebas');
  const isu = [];
  if (!Y) isu.push('Tiada pemboleh ubah bersandar. Tetapkan satu pemboleh ubah sebagai bersandar.');
  if (!X.length) isu.push('Tiada pemboleh ubah bebas. Tetapkan sekurang-kurangnya satu pemboleh ubah sebagai bebas.');
  if (pu.filter(p => p.peranan === 'bersandar').length > 1) isu.push('Lebih daripada satu pemboleh ubah bersandar: hanya yang pertama digunakan.');
  if (pu.filter(p => p.peranan === 'perantara').length > 1) isu.push('Lebih daripada satu perantara: hanya yang pertama digunakan.');
  const laluan = [];
  if (Y && X.length) {
    X.forEach(x => laluan.push({ jenis: 'langsung', dari: x, ke: Y, k: x.id + '>' + Y.id }));
    if (M) { X.forEach(x => laluan.push({ jenis: 'langsung', dari: x, ke: M, k: x.id + '>' + M.id })); laluan.push({ jenis: 'langsung', dari: M, ke: Y, k: M.id + '>' + Y.id }); X.forEach(x => laluan.push({ jenis: 'perantara', dari: x, melalui: M, ke: Y, k: x.id + '>' + M.id + '>' + Y.id })); }
  }
  /* urutan sorotan: pemboleh ubah bersandar dahulu (hujah bermula daripada DV), kemudian pemboleh ubah bebas, akhir sekali perantara */
  const urut = [Y].concat(X, [M]).filter(Boolean);
  return { pu, Y, M, X, laluan, urut, ok: !!(Y && X.length), isu, cari: id => pu.find(p => p.id === id) || null };
}
export function ktx(t) {
  const ins = (t.institusi || '').trim() || isi('jenis institusi'), neg = (t.negeri || '').trim() || isi('lokasi kajian');
  const res = (t.responden || '').trim() || isi('responden'), pem = (t.pemimpin || '').trim() || isi('pemimpin institusi');
  return { ins, neg, res, pem, K: ins + ' di ' + neg, RK: res + ' ' + ins + ' di ' + neg, dasar: (t.dasar || '').trim() || isi('dasar yang berkaitan'), diri: (t.gaya && t.gaya.diri) || 'pengkaji' };
}
const HUBUNG = {
  pengaruh: { n: 'pengaruh', v: 'mempengaruhi', frasa: (a, b) => `pengaruh ${a} terhadap ${b}`, sig: (a, b) => `pengaruh yang signifikan ${a} terhadap ${b}` },
  hubungan: { n: 'hubungan', v: 'berhubung dengan', frasa: (a, b) => `hubungan antara ${a} dengan ${b}`, sig: (a, b) => `hubungan yang signifikan antara ${a} dengan ${b}` },
  kesan: { n: 'kesan', v: 'memberi kesan terhadap', frasa: (a, b) => `kesan ${a} terhadap ${b}`, sig: (a, b) => `kesan yang signifikan ${a} terhadap ${b}` }
};
export const hubung = t => HUBUNG[(t.gaya && t.gaya.hubung) || 'pengaruh'] || HUBUNG.pengaruh;
/* Sebutan pemboleh ubah dalam satu seksyen: nama penuh berserta singkatan pada sebutan pertama, singkatan sahaja selepas itu. */
export function sebutan() {
  const sudah = new Set();
  return v => { if (!v) return isi('pemboleh ubah'); if (!v.sing) return v.nama; if (sudah.has(v.id)) return v.sing; sudah.add(v.id); return `${v.nama} (${v.sing})`; };
}
export const namaSem = t => { const s = (t.kaedah && t.kaedah.sem) || ''; return s === 'PLS-SEM' ? 'pemodelan persamaan berstruktur kuasa dua terkecil separa (PLS-SEM)' : s === 'CB-SEM' ? 'pemodelan persamaan berstruktur berasaskan kovarians (CB-SEM)' : s || isi('teknik analisis inferensi'); };

/* ---------------- jajaran objektif, soalan, hipotesis dan analisis ---------------- */
/* Satu baris bagi setiap laluan dalam model, supaya objektif, soalan, hipotesis dan analisis sejajar 1 banding 1 (termasuk pengantaraan). */
export function jajaran(t) {
  const m = model(t); if (!m.ok) return [];
  const k = ktx(t), g = t.gaya || {}, hb = hubung(t), nol = g.hipotesis === 'nol', kd = t.kaedah || {};
  const sem = kd.sem || isi('teknik analisis');
  const rows = []; let h = 0; const lab = () => (nol ? 'Ho' : 'H') + (++h);
  const semua = senaraiDan(m.X.concat([m.M, m.Y]).filter(Boolean).map(v => v.nama));
  if (g.tahap !== false) rows.push({ jenis: 'tahap', label: '', objektif: `Mengenal pasti tahap ${semua} dalam kalangan ${k.RK}.`, soalan: `Apakah tahap ${semua} dalam kalangan ${k.RK}?`, hipotesis: '', analisis: 'Statistik deskriptif (min dan sisihan piawai)' });
  m.laluan.filter(l => l.jenis === 'langsung').forEach(l => {
    const a = l.dari.nama, b = l.ke.nama;
    rows.push({ jenis: 'langsung', k: l.k, dari: l.dari, ke: l.ke, label: lab(), objektif: `Menentukan ${hb.frasa(a, b)} dalam kalangan ${k.RK}.`, soalan: `Adakah terdapat ${hb.sig(a, b)} dalam kalangan ${k.RK}?`,
      hipotesis: nol ? `Tidak terdapat ${hb.sig(a, b)}.` : `Terdapat ${hb.sig(a, b)}.`, analisis: `Analisis laluan dalam model struktur (${sem})` });
  });
  m.laluan.filter(l => l.jenis === 'perantara').forEach(l => {
    const a = l.dari.nama, b = l.ke.nama, md = l.melalui.nama;
    rows.push({ jenis: 'perantara', k: l.k, dari: l.dari, ke: l.ke, melalui: l.melalui, label: lab(), objektif: `Menguji peranan ${md} sebagai perantara dalam hubungan antara ${a} dengan ${b}.`, soalan: `Adakah ${md} mengantara hubungan antara ${a} dengan ${b}?`,
      hipotesis: nol ? `${awal(md)} tidak mengantara hubungan antara ${a} dengan ${b} secara signifikan.` : `${awal(md)} mengantara hubungan antara ${a} dengan ${b} secara signifikan.`,
      analisis: `Analisis kesan tidak langsung dengan bootstrapping${kd.bootstrap ? ' (' + kd.bootstrap + ' sampel' + (kd.ci ? ', selang keyakinan ' + kd.ci + ' peratus' : '') + ')' : ''}` });
  });
  const kp = t.kumpulan || {};
  if (kp.ada) {
    const asas = kp.asas || isi('asas perbandingan'), a = kp.a || isi('kumpulan pertama'), b = kp.b || isi('kumpulan kedua');
    rows.push({ jenis: 'beza', label: kp.hipotesis ? lab() : '', objektif: `Membandingkan ${semua} berdasarkan ${asas}, iaitu ${a} dan ${b}.`, soalan: kp.hipotesis ? `Adakah terdapat perbezaan yang signifikan dalam ${semua} berdasarkan ${asas}?` : `Adakah terdapat perbezaan dalam ${semua} berdasarkan ${asas}?`,
      nota: kp.hipotesis ? '' : 'Soalan perbandingan ini belum mempunyai hipotesis. Jika perbezaan diuji secara statistik, tandakan pilihan hipotesis perbandingan dalam Teras supaya soalan, hipotesis dan analisis sejajar.',
      hipotesis: kp.hipotesis ? (nol ? `Tidak terdapat perbezaan yang signifikan dalam ${semua} berdasarkan ${asas}.` : `Terdapat perbezaan yang signifikan dalam ${semua} berdasarkan ${asas}.`) : '',
      analisis: kd.analisisKumpulan || isi('kaedah perbandingan kumpulan, contohnya analisis pelbagai kumpulan atau ujian-t sampel bebas') });
  }
  rows.forEach((r, i) => { r.no = i + 1; });
  return rows;
}
export const labelLaluan = (t, kunci) => { const r = jajaran(t).find(x => x.k === kunci); return r ? r.label : ''; };
export function julatLabel(rows) { const l = rows.map(r => r.label).filter(Boolean); if (!l.length) return ''; return l.length === 1 ? l[0] : l.length === 2 ? l[0] + ' dan ' + l[1] : l[0] + ' hingga ' + l[l.length - 1]; }

/* ---------------- peruntukan patah perkataan ---------------- */
export const PATAH_SEPERENGGAN = 130; /* tiga hingga enam ayat, purata 22 hingga 29 patah seayat */
export function bajetBab(t, n) { const b = t.bajet || BAJET_LALAI(); return Math.round((+b.jumlah || 0) * (+((b.bab || {})[n]) || 0) / 100); }
export const jumlahPeratus = t => [1, 2, 3, 4, 5].reduce((s, n) => s + (+((t.bajet.bab || {})[n]) || 0), 0);
export const bilPerenggan = patah => Math.max(1, Math.round(patah / PATAH_SEPERENGGAN));
/* Sempadan panjang: di bawah 70 peratus peruntukan dikira "di bawah", melebihi 115 peratus dikira "melebihi". */
export const HAD_BAWAH = 0.7, HAD_ATAS = 1.15;
export function statusPatah(patah, bajet) { if (!patah) return 'kosong'; if (!bajet) return 'dalam'; const r = patah / bajet; return r > HAD_ATAS ? 'lebih' : r < HAD_BAWAH ? 'bawah' : 'dalam'; }
export const STATUS_NAMA = { kosong: 'belum ditulis', bawah: 'masih ada ruang', dalam: 'dalam sempadan', lebih: 'melebihi sempadan' };
/* Agihan peruntukan bab mengikut wajaran setiap kad; kad yang mempunyai had sendiri (manual) ditolak dahulu daripada jumlah bab. */
export function agihBajet(jumlah, kad, manual) {
  manual = manual || {}; let baki = jumlah, wajaran = 0;
  kad.forEach(k => { const m = manual[k.kunciBajet]; if (m > 0) { k.bajet = m; k.bajetManual = true; baki -= m; } else { k.bajetManual = false; wajaran += k.berat || 1; } });
  baki = Math.max(0, baki);
  kad.forEach(k => { if (!k.bajetManual) k.bajet = wajaran ? Math.max(40, Math.round(baki * (k.berat || 1) / wajaran / 10) * 10) : 0; });
  kad.forEach(k => { k.perenggan = bilPerenggan(k.bajet); });
  return kad;
}
/* Agihan perenggan seksyen kepada gerakan mengikut saham (kaedah baki terbesar); gerakan yang mendapat sifar berkongsi perenggan. */
export function agihPerenggan(jumlah, gerakan) {
  const s = gerakan.map(g => g.saham || 1); const tot = s.reduce((a, b) => a + b, 0) || 1;
  const mentah = s.map(x => jumlah * x / tot); const out = mentah.map(Math.floor); let baki = jumlah - out.reduce((a, b) => a + b, 0);
  mentah.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (baki > 0) { out[i]++; baki--; } });
  return out;
}

/* ---------------- pernyataan masalah: kritikan melalui ketinggalan ---------------- */
export const JENIS_K = { HASIL: 'K-HASIL: hasil lain yang dikaji', ULASAN: 'K-ULASAN: mandat ulasan', KONTEKS: 'K-KONTEKS: latar lain', DIGITAL: 'K-DIGITAL: tanpa unsur digital', PERANAN: 'K-PERANAN: peranan pemboleh ubah bebas' };
export const URUTAN_K = ['HASIL', 'ULASAN', 'KONTEKS', 'DIGITAL', 'PERANAN'];
export const ELEMEN_K = { y: 'pemboleh ubah bersandar', konteks: 'konteks kajian', m: 'perantara atau unsur digital', x: 'peranan pemboleh ubah bebas' };
const adaK = r => !!(String(r.pengarang || '').trim() || String(r.dikaji || '').trim());
const sit = r => `${(r.pengarang || '').trim() || isi('Pengarang')} (${(r.tahun || '').trim() || isi('tahun')})`;
/* Ayat kritikan mengikut formula DNA: pengarang sebagai subjek, apa yang dikaji, latar, penanda ketinggalan dan elemen yang tertinggal. */
export function ayatK(t, r) {
  const m = model(t), k = ktx(t); const Y = m.Y ? m.Y.nama : isi('pemboleh ubah bersandar'), X = m.X.length ? senaraiDan(m.X.map(v => v.nama)) : isi('pemboleh ubah bebas');
  const dikaji = (r.dikaji || '').trim() || isi('apa yang dikaji, contohnya pengaruh A terhadap B'), latar = (r.latar || '').trim() || isi('latar dan sampel kajian'), tinggal = (r.tinggal || '').trim();
  switch (r.jenis) {
    case 'ULASAN': return `Melalui sorotan sistematik terhadap ${(r.n || '').trim() || isi('bilangan')} kajian, ${sit(r)} merumuskan bahawa penyelidikan tentang ${dikaji} dalam ${latar} masih memerlukan penerokaan lanjut.`;
    case 'KONTEKS': return `${sit(r)} memberikan tumpuan utama kepada ${dikaji} dalam ${latar} sahaja, dan bukannya meneliti isu tersebut daripada perspektif ${tinggal || k.K}.`;
    case 'DIGITAL': return `${sit(r)} tidak meneliti kesannya terhadap ${Y}; kajian tersebut sebaliknya meneliti ${dikaji} dalam ${latar} tanpa menyentuh ${tinggal || 'aspek pendigitalan'}.`;
    case 'PERANAN': return `${sit(r)} meneliti ${dikaji} dalam ${latar} tanpa mengambil kira peranan khusus ${tinggal || X} dalam proses tersebut.`;
    default: return `${sit(r)} meneliti ${dikaji} dalam ${latar}, tetapi tidak mengambil kira implikasinya yang lebih luas terhadap ${tinggal || Y}.`;
  }
}
export function senaraiK(t) { const k = ((t.jurang || {}).k || []).filter(adaK); return k.slice().sort((a, b) => URUTAN_K.indexOf(a.jenis) - URUTAN_K.indexOf(b.jenis)); }
/* Sitasi kurungan bagi rumusan R1: susunan abjad, "dan" ditukar kepada "&" (APA 7). */
export function sitasiKurungan(rows) {
  const s = rows.filter(r => (r.pengarang || '').trim() && (r.tahun || '').trim()).map(r => r.pengarang.trim().replace(/\s+dan\s+/g, ' & ') + ', ' + r.tahun.trim());
  const unik = Array.from(new Set(s)).sort((a, b) => a.localeCompare(b));
  return unik.length ? '(' + unik.join('; ') + ')' : '';
}
/* Uji Kesatuan: setiap elemen model mesti dimiliki sekurang-kurangnya satu kritikan; bilangan dan kebaharuan sumber turut disemak. */
export function ujiKesatuan(t, tahunSemasa) {
  const m = model(t); const k = senaraiK(t); const perlu = ['y', 'konteks'].concat(m.M ? ['m'] : [], ['x']);
  const milik = {}; perlu.forEach(e => { milik[e] = k.filter(r => (r.elemen || []).includes(e)).map(sit); });
  const tiada = perlu.filter(e => !milik[e].length);
  const empirikal = k.filter(r => r.jenis !== 'ULASAN').length, ulasan = k.filter(r => r.jenis === 'ULASAN').length;
  const had = (tahunSemasa || new Date().getFullYear()) - 5;
  const lama = k.filter(r => { const y = parseInt(r.tahun, 10); return Number.isFinite(y) && y < had; }).map(sit);
  const isu = [];
  if (!k.length) isu.push('Belum ada kajian dalam Matriks Ketinggalan. Minimum: empat kajian empirikal dan satu ulasan.');
  else {
    if (empirikal < 4) isu.push(`Kajian empirikal: ${empirikal} daripada minimum 4.`);
    if (ulasan < 1) isu.push('Belum ada ulasan (sorotan sistematik, skop atau meta-analisis) sebagai mandat jurang.');
    tiada.forEach(e => isu.push(`Elemen "${ELEMEN_K[e]}" belum dimiliki mana-mana kritikan.`));
    if (lama.length) isu.push(`Sumber sebelum tahun ${had}: ${lama.join('; ')}. Had kebiasaan ialah lima tahun terkini.`);
    k.filter(r => !(r.elemen || []).length).forEach(r => isu.push(`${sit(r)} belum ditandakan elemen yang ditinggalkannya.`));
  }
  return { perlu, milik, tiada, empirikal, ulasan, lama, isu, lulus: !!k.length && !isu.length, bil: k.length };
}

/* ---------------- Bab 5: tipologi pengantaraan Zhao, Lynch dan Chen (2010) ---------------- */
export const JENIS_PENGANTARAAN = {
  pelengkap: 'pengantaraan pelengkap', bersaing: 'pengantaraan bersaing', taklangsung: 'pengantaraan tidak langsung sahaja',
  langsung: 'tiada pengantaraan (kesan langsung sahaja)', tiada: 'tiada pengantaraan (tiada kesan)'
};
/* Kesan tidak langsung signifikan apabila selang keyakinan tidak merangkumi sifar. Kesan langsung: 'ya' atau 'tidak' (signifikan).
   Tanda kesan langsung dan kesan tidak langsung menentukan pelengkap (searah) atau bersaing (berlawanan arah). */
export function tipologiZhao(r) {
  r = r || {}; const ll = nomborDari(r.ll), ul = nomborDari(r.ul), ind = nomborDari(r.ind), c = nomborDari(r.langsungBeta);
  let indSig = null; if (ll != null && ul != null) indSig = !(ll <= 0 && ul >= 0); else if (r.indSig === 'ya') indSig = true; else if (r.indSig === 'tidak') indSig = false;
  const dirSig = r.langsungSig === 'ya' ? true : r.langsungSig === 'tidak' ? false : null;
  if (indSig == null || dirSig == null) return { jenis: '', indSig, dirSig, lengkap: false };
  let jenis;
  if (indSig && dirSig) { const tandaInd = ind != null ? Math.sign(ind) : (ll != null && ul != null ? Math.sign(ll + ul) : 0); const tandaDir = c != null ? Math.sign(c) : 0; jenis = tandaInd && tandaDir && tandaInd !== tandaDir ? 'bersaing' : 'pelengkap'; }
  else if (indSig) jenis = 'taklangsung'; else if (dirSig) jenis = 'langsung'; else jenis = 'tiada';
  return { jenis, indSig, dirSig, lengkap: true, tandaTidakPasti: indSig && dirSig && (c == null || (ind == null && (ll == null || ul == null))) };
}
/* Semakan ketekalan keputusan pengantaraan. Kesan tidak langsung terbentuk daripada dua laluan (bebas ke perantara, perantara ke
   bersandar), maka kesan tidak langsung yang signifikan jarang wujud bersama laluan komponen yang ditanda tidak disokong.
   Memulangkan senarai amaran; kosong jika keputusan tekal atau maklumat belum cukup. `r` ialah baris jajaran berjenis perantara. */
export function semakPerantara(t, r) {
  if (!r || !r.melalui || !r.dari || !r.ke) return []; const d = (t && t.dapatan) || {}; const z = tipologiZhao((d.perantara || {})[r.dari.id]); if (z.indSig !== true) return [];
  const dl = d.laluan || {}; const nm = v => v.sing || v.nama;
  const gagal = [[r.dari, r.melalui], [r.melalui, r.ke]].filter(([a, b]) => (dl[a.id + '>' + b.id] || {}).status === 'tidak');
  return gagal.length ? [`Semak semula keputusan: kesan tidak langsung dilaporkan signifikan, tetapi laluan ${senaraiDan(gagal.map(([a, b]) => nm(a) + ' ke ' + nm(b)))} ditanda tidak disokong. Kesan tidak langsung terbentuk daripada kedua-dua laluan itu, maka dua keputusan ini jarang berlaku serentak. Sahkan dengan output Bab 4 sebelum menulis perbincangan.`] : [];
}
