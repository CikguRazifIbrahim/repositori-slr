/* Bina Bab (v1.56.0): tesis rujukan sebagai penanda aras sempadan setiap subtopik. Logik tanpa DOM.
   Prof Dr menetapkan tesis yang menjadi rujukan bagi sesuatu bahagian tesis. Set tesis rujukan (satu fail JSON yang diimport dalam Bina Bab)
   memuatkan tiga perkara: (1) ukuran setiap seksyen tesis rujukan, iaitu muka surat, anggaran patah perkataan, perenggan, jadual, rajah dan
   kelompok sitasi; (2) nota tentang cara seksyen itu ditulis dan sempadan yang dipatuhinya; (3) padanan antara kunci subtopik Bina Bab
   dengan seksyen tesis rujukan.
   Set itu TIDAK dibundel dalam kod aplikasi. Tesis rujukan ialah karya pihak ketiga dan kod aplikasi ini terbuka kepada umum, maka data
   itu disimpan dalam akaun Prof Dr sahaja (meta/tulisan_rujukan dan storan peranti). Modul ini hanya enjin: sahkan, padankan dan kira.
   Kunci padanan menggunakan token peranan supaya set tidak terikat kepada id pemboleh ubah dalam Teras:
     @x = pemboleh ubah bebas, @m = perantara, @y = pemboleh ubah bersandar.
   Urutan carian bagi satu kad: jenis:@p:pilih (kerangka pilihan), jenis:@p:a2, jenis:@p:*, jenis:@p, jenis:*, jenis.
   Taraf padanan: utama (tesis yang ditetapkan Prof Dr), bandingan (tiada tesis khusus ditetapkan), analog (struktur sahaja, isi berbeza)
   dan tiada (tiada seksyen setara dalam tesis rujukan).
   Panjang penanda aras sesuatu kad ialah jumlah "bahagian" padanannya yang tidak mempunyai kad sendiri dalam peta bab: jika subseksyen
   wujud sebagai kad berasingan, kad induk hanya mengira perenggan pembukanya, supaya panjang tidak dikira dua kali. */
import { ribu } from './bina-data.js';

export const JENIS_SET = 'rslr-tesis-rujukan';
export const HAD_FAIL_SET = 2 * 1024 * 1024;
export const TARAF = {
  utama: { nama: 'Rujukan utama', hurai: 'Tesis yang ditetapkan oleh Prof Dr sebagai rujukan bagi seksyen ini.' },
  bandingan: { nama: 'Bandingan', hurai: 'Tiada tesis khusus ditetapkan bagi seksyen ini, maka tesis rujukan dipaparkan sebagai bandingan.' },
  analog: { nama: 'Analog struktur', hurai: 'Tiada tesis rujukan mengkaji pemboleh ubah ini. Rujukan di bawah menunjukkan struktur dan panjang seksyen yang setara sahaja, bukan isinya.' },
  tiada: { nama: 'Tiada penanda aras', hurai: 'Tiada seksyen yang setara dalam tesis rujukan.' }
};

/* ---------------- pengesahan set yang diimport ---------------- */
const teks = (v, had) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, had || 600);
const nombor = v => { const x = Math.round(+v); return Number.isFinite(x) && x >= 0 && x < 1e7 ? x : 0; };
const perpuluhan = v => { const x = +v; return Number.isFinite(x) && x >= 0 && x <= 100 ? Math.round(x * 10) / 10 : 0; };
const senarai = (a, had, bil) => (Array.isArray(a) ? a : []).slice(0, bil || 12).map(x => teks(x, had || 600)).filter(Boolean);
const objek = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const ukur = q => ({ ms: nombor(q.ms), mt: nombor(q.mt), p: nombor(q.p), g: nombor(q.g), j: nombor(q.j), r: nombor(q.r), s: nombor(q.s) });
function kemasRuj(r, tesis) {
  if (!r || typeof r !== 'object' || !tesis[r.t]) return null;
  const o = Object.assign({ t: String(r.t), seksyen: teks(r.seksyen, 160), tajuk: teks(r.tajuk, 300) }, ukur(r));
  if (r.tunjuk) o.tunjuk = true; if (r.anggar) o.anggar = true; if (r.manual) o.manual = true;
  if (r.cara === 'purata') { o.cara = 'purata'; o.bil = nombor(r.bil); o.min = nombor(r.min); o.maks = nombor(r.maks); }
  if (r.pSemua != null) o.pSemua = nombor(r.pSemua);
  if (r.nota) o.nota = teks(r.nota, 400);
  return o.seksyen ? o : null;
}
function kemasPadanan(p, tesis) {
  if (!p || typeof p !== 'object') return null;
  const kunci = (Array.isArray(p.kunci) ? p.kunci : [p.kunci]).map(k => teks(k, 160)).filter(k => /^b[1-5]\.[a-zA-Z]/.test(k)); if (!kunci.length) return null;
  const ruj = a => (Array.isArray(a) ? a : []).slice(0, 8).map(r => kemasRuj(r, tesis)).filter(Boolean);
  const pj = nombor(p.panjang);
  const o = { kunci, taraf: TARAF[p.taraf] ? p.taraf : 'tiada', ruj: ruj(p.ruj), banding: ruj(p.banding), pola: senarai(p.pola, 700, 10), sempadan: senarai(p.sempadan, 700, 10), beza: teks(p.beza, 700), nota: teks(p.nota, 700), panjang: pj > 0 ? pj : null, panjangNota: teks(p.panjangNota, 500) };
  if (Array.isArray(p.bahagian)) {
    const b = p.bahagian.slice(0, 8).filter(x => x && typeof x === 'object' && nombor(x.p) > 0).map(x => { const q = { p: nombor(x.p) }; if (Array.isArray(x.jika)) q.jika = x.jika.slice(0, 8).map(j => teks(j, 60)).filter(Boolean); return q; });
    if (b.length) o.bahagian = b;
  }
  return o;
}
/* Bentuk set disemak medan demi medan: medan yang tidak dikenali dibuang, teks dipendekkan dan nombor dibundarkan. Paparan tetap melalui
   esc(), maka pengesahan ini bertujuan menjaga bentuk data, bukan menggantikan pelepasan aksara. */
export function kemasSet(mentah) {
  const s = mentah && typeof mentah === 'object' && !Array.isArray(mentah) ? mentah : null;
  if (!s || s.jenis !== JENIS_SET) return { ok: false, sebab: 'Fail ini bukan set tesis rujukan Bina Bab.' };
  if (+s.v !== 1) return { ok: false, sebab: 'Versi set tesis rujukan ini tidak disokong oleh aplikasi. Kemas kini aplikasi dahulu.' };
  const tesis = {};
  Object.keys(objek(s.tesis)).slice(0, 8).forEach(id => {
    const x = s.tesis[id]; if (!x || typeof x !== 'object' || !/^[a-z0-9_-]{1,24}$/i.test(id)) return;
    const bab = {}; [1, 2, 3, 4, 5].forEach(n => { const b = objek(x.bab)[n]; if (b && typeof b === 'object') bab[n] = Object.assign({ t: teks(b.t, 160), pc: perpuluhan(b.pc) }, ukur(b)); });
    const seksyen = (Array.isArray(x.seksyen) ? x.seksyen : []).slice(0, 800).filter(q => q && typeof q === 'object').map(q => {
      const o = Object.assign({ no: teks(q.no, 24), t: teks(q.t, 300), a: Math.max(1, Math.min(4, nombor(q.a) || 1)) }, ukur(q));
      if (q.ps != null) { o.ps = nombor(q.ps); o.gs = nombor(q.gs); } if (q.x) o.x = 1; return o;
    }).filter(q => /^[1-5]\./.test(q.no));
    tesis[id] = { id, sebut: teks(x.sebut, 80) || id, pengarang: teks(x.pengarang, 120), tahun: nombor(x.tahun), tajuk: teks(x.tajuk, 400), institusi: teks(x.institusi, 160), peringkat: teks(x.peringkat, 80), sampel: teks(x.sampel, 400), model: teks(x.model, 400), peranan: teks(x.peranan, 300), fail: teks(x.fail, 300), msAnggar: !!x.msAnggar, jumlah: nombor(x.jumlah), bab, seksyen };
  });
  if (!Object.keys(tesis).length) return { ok: false, sebab: 'Set ini tidak mengandungi sebarang tesis rujukan.' };
  const padanan = (Array.isArray(s.padanan) ? s.padanan : []).slice(0, 800).map(p => kemasPadanan(p, tesis)).filter(Boolean);
  if (!padanan.length) return { ok: false, sebab: 'Set ini tidak mengandungi padanan subtopik.' };
  const peratus = (o, bulat) => { const out = {}; let jum = 0; [1, 2, 3, 4, 5].forEach(n => { const v = perpuluhan(objek(o)[n]); out[n] = bulat ? Math.round(v) : v; jum += out[n]; }); return Math.abs(jum - 100) <= 1.5 ? out : null; };
  const arah = {}; [1, 2, 3, 4, 5].forEach(n => { const a = objek(s.arah)[n]; if (a && typeof a === 'object') arah[n] = { taraf: TARAF[a.taraf] ? a.taraf : 'bandingan', tesis: (Array.isArray(a.tesis) ? a.tesis : []).map(String).filter(id => tesis[id]), nota: senarai(a.nota, 700, 8) }; });
  return { ok: true, set: { jenis: JENIS_SET, v: 1, dijana: teks(s.dijana, 20), catatan: senarai(s.catatan, 600, 12), peratusBab: peratus(s.peratusBab, true), peratusPurata: peratus(s.peratusPurata, false), arah, tesis, padanan } };
}
export const ringkasSet = set => ({ tesis: Object.keys(set.tesis).length, padanan: set.padanan.length, kunci: set.padanan.reduce((s, p) => s + p.kunci.length, 0) });

/* ---------------- padanan kunci ---------------- */
const INDEKS = new WeakMap();
function indeks(set) { let mp = INDEKS.get(set); if (!mp) { mp = new Map(); set.padanan.forEach(p => p.kunci.forEach(k => { if (!mp.has(k)) mp.set(k, p); })); INDEKS.set(set, mp); } return mp; }
const token = (m, id) => { const v = m.cari(id); return !v ? null : v.peranan === 'perantara' ? '@m' : v.peranan === 'bersandar' ? '@y' : '@x'; };
export function calonKunci(m, kunci, pilih) {
  const bhg = String(kunci || '').split(':'); const jenis = bhg[0], a1 = bhg[1] || '', a2 = bhg.slice(2).join(':'); let r1 = null;
  if (a1) { if (a1.includes('>')) { const tk = a1.split('>').map(id => token(m, id)); r1 = tk.every(Boolean) ? tk.join('>') : null; } else r1 = token(m, a1); }
  const out = [];
  if (r1) { if (pilih) out.push(jenis + ':' + r1 + ':pilih'); if (a2) out.push(jenis + ':' + r1 + ':' + a2, jenis + ':' + r1 + ':*'); out.push(jenis + ':' + r1); }
  else if (a1) out.push(jenis + ':' + a1);
  if (a1) out.push(jenis + ':*');
  out.push(jenis);
  return out;
}
export function cariPadanan(set, m, kunci, pilih) {
  if (!set || !set.padanan) return null; const mp = indeks(set);
  for (const c of calonKunci(m, kunci, pilih)) { const pd = mp.get(c); if (pd) return { pd, padan: c }; }
  return null;
}
/* Panjang penanda aras bagi kad ke-i. Syarat `jika` sesuatu bahagian dipenuhi apabila kad lain daripada jenis itu wujud dalam peta bab
   (bagi pemboleh ubah yang sama, jika kedua-dua kunci menyebut pemboleh ubah), atau, bagi "@anak", apabila kad ini mempunyai subseksyen. */
export function panjangPadanan(pd, kad, i) {
  const penuh = pd.panjang > 0 ? pd.panjang : null;
  if (!pd.bahagian || !pd.bahagian.length) return { panjang: penuh, penuh, dikurang: false };
  const k = kad[i]; const a1 = String(k.kunci).split(':')[1] || ''; const adaAnak = i + 1 < kad.length && kad[i + 1].aras > k.aras;
  const wujud = j => kad.some((x, ix) => { if (ix === i) return false; const b = String(x.kunci).split(':'); return b[0] === j && (!a1 || !b[1] || b[1] === a1); });
  let jum = 0, tolak = 0;
  pd.bahagian.forEach(b => { if ((b.jika || []).some(j => (j === '@anak' ? adaAnak : wujud(j)))) tolak += b.p; else jum += b.p; });
  return { panjang: jum > 0 ? jum : null, penuh, dikurang: tolak > 0 };
}
/* Lekatkan padanan pada setiap kad: k.rj = { pd, padan, tesis, panjang, penuh, dikurang } atau null jika set tiada padanan bagi kunci itu. */
export function pasangRujukan(set, m, kad) {
  kad.forEach((k, i) => { const c = cariPadanan(set, m, k.kunci, k.pilih); k.rj = c ? Object.assign({ pd: c.pd, padan: c.padan, tesis: set.tesis }, panjangPadanan(c.pd, kad, i)) : null; });
  return kad;
}
/* Agihan "rujukan": wajaran kad yang mempunyai penanda aras berangka ialah panjang penanda aras itu. Kad tanpa penanda aras mengekalkan
   wajaran amnya, ditukar kepada patah perkataan melalui nisbah (jumlah penanda aras / jumlah wajaran am) bagi kad yang berpenanda aras. */
export function beratRujukan(kad) {
  let jumlah = 0, wajaran = 0, bil = 0;
  kad.forEach(k => { const p = k.rj && k.rj.panjang; if (p > 0) { jumlah += p; wajaran += k.berat || 1; bil++; } });
  if (!bil || !wajaran) return null;
  const unit = jumlah / wajaran;
  kad.forEach(k => { const p = k.rj && k.rj.panjang; k.beratAm = k.berat; k.berat = p > 0 ? p : (k.berat || 1) * unit; });
  return { jumlah, unit, bil };
}
export function liputan(kad) {
  const o = { utama: 0, bandingan: 0, analog: 0, tiada: 0, tanpa: 0, berangka: 0 };
  kad.forEach(k => { if (!k.rj) { o.tanpa++; return; } o[k.rj.pd.taraf]++; if (k.rj.panjang) o.berangka++; });
  return o;
}

/* ---------------- teks rujukan ---------------- */
export const sebutTesis = (tesis, id) => (tesis && tesis[id] ? tesis[id].sebut : id);
export const msRuj = r => (r.ms ? (r.mt && r.mt !== r.ms ? 'm.s. ' + r.ms + ' hingga ' + r.mt : 'm.s. ' + r.ms) + (r.anggar ? ' (anggaran)' : '') : '');
export const labelRuj = (tesis, r) => sebutTesis(tesis, r.t) + ', ' + r.seksyen + (r.tajuk ? ' ' + r.tajuk : '');
/* Ukuran satu rujukan dalam satu frasa. Rujukan purata melaporkan nilai bagi setiap bahagian; rujukan yang diukur terus daripada perenggan
   (manual) tidak melaporkan jadual, rajah dan sitasi kerana ketiga-tiganya tidak dikira bagi julat perenggan itu. */
export function ukuranRuj(r) {
  if (r.tunjuk) return '';
  const purata = r.cara === 'purata'; const u = [ribu(r.p) + ' patah perkataan'];
  if (r.g) u.push(r.g + ' perenggan');
  if (!r.manual) { if (r.j) u.push(r.j + ' jadual'); if (r.r) u.push(r.r + ' rajah'); u.push(r.s ? r.s + ' kelompok sitasi' : 'tiada sitasi'); }
  const julat = purata && r.bil ? ' (' + r.bil + ' bahagian' + (r.min && r.maks ? ', ' + ribu(r.min) + ' hingga ' + ribu(r.maks) + ' patah perkataan' : '') + ')' : '';
  return (purata ? 'purata ' : 'kira-kira ') + u.join(', ') + (purata ? ' bagi setiap satu' + julat : '') + (r.pSemua ? '; seluruh seksyen bersama subseksyennya ' + ribu(r.pSemua) + ' patah perkataan' : '');
}
export const barisRuj = (tesis, r) => labelRuj(tesis, r) + (msRuj(r) ? ', ' + msRuj(r) : '') + (r.tunjuk ? '' : ': ' + ukuranRuj(r)) + (r.nota ? ' (' + r.nota + ')' : '');
export function teksPanjang(rj) {
  if (!rj || !rj.panjang) return '';
  return 'kira-kira ' + ribu(rj.panjang) + ' patah perkataan' + (rj.dikurang && rj.penuh ? ', iaitu bahagian yang tidak mempunyai kad sendiri daripada ' + ribu(rj.penuh) + ' patah perkataan' : '');
}
/* Baris teks biasa bagi sempadan, panduan bab dan blok draf dalam RAM. */
export function teksRujukan(k) {
  const rj = k && k.rj; if (!rj) return []; const pd = rj.pd, T = rj.tesis; const b = [];
  b.push('Tesis rujukan (' + TARAF[pd.taraf].nama.toLowerCase() + '): ' + (pd.ruj.length ? pd.ruj.map(r => barisRuj(T, r)).join('; ') + '.' : 'tiada seksyen yang setara dalam tesis rujukan.'));
  if (rj.panjang) b.push('Panjang penanda aras: ' + teksPanjang(rj) + '.' + (pd.panjangNota ? ' ' + pd.panjangNota : ''));
  if (pd.pola.length) b.push('Cara tesis rujukan menulis seksyen ini: ' + pd.pola.join(' '));
  if (pd.sempadan.length) b.push('Sempadan yang dipatuhi tesis rujukan: ' + pd.sempadan.join(' '));
  if (pd.beza) b.push('Berbeza daripada sempadan am: ' + pd.beza);
  if (pd.nota) b.push('Catatan rujukan: ' + pd.nota);
  if (pd.banding.length) b.push('Bandingan: ' + pd.banding.map(r => barisRuj(T, r)).join('; ') + '.');
  return b;
}
/* Seksyen sesebuah tesis rujukan bagi satu bab, mengikut urutan asal. */
export const rangkaTesis = (set, id, n) => ((set.tesis[id] || {}).seksyen || []).filter(q => q.no.startsWith(n + '.'));
/* Jadual bandingan bab: bahagian prosa setiap bab dalam setiap tesis rujukan, purata, dan peruntukan semasa dalam Teras. */
export function bandingBab(set, bajet) {
  const ids = Object.keys(set.tesis); const b = bajet || {}; const jumlah = +b.jumlah || 0;
  return [1, 2, 3, 4, 5].map(n => {
    const sel = ids.map(id => { const x = (set.tesis[id].bab || {})[n]; return x ? { id, p: x.p, pc: x.pc, ms: x.ms, mt: x.mt } : { id, p: 0, pc: 0, ms: 0, mt: 0 }; });
    const ada = sel.filter(x => x.pc > 0).map(x => x.pc); const teras = +((b.bab || {})[n]) || 0;
    return { n, sel, min: ada.length ? Math.min.apply(null, ada) : 0, maks: ada.length ? Math.max.apply(null, ada) : 0, purata: set.peratusPurata ? set.peratusPurata[n] : 0, syor: set.peratusBab ? set.peratusBab[n] : 0, teras, terasPatah: Math.round(jumlah * teras / 100) };
  });
}
