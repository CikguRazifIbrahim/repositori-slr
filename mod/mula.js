/* Halaman Mula (v1.57.0): laluan kerja langkah demi langkah bagi seluruh aplikasi.
   Kandungan laluan berada dalam mula-data.js. Fail ini (1) melukis Halaman Mula, (2) menyimpan tanda selesai pada
   peranti dan di awan (meta/mula; salinan yang lebih baharu digunakan), (3) membawa pengguna terus ke butang yang
   dimaksudkan oleh sesuatu langkah lalu menyerlahkannya, dan (4) memaparkan bar panduan yang kekal kelihatan semasa
   kerja berjalan dalam paparan lain. Modul ini hanya membaca keadaan modul lain; tiada data kajian yang diubah. */
import { LALUAN, PETA, KEPALA } from './mula-data.js';

export function initMula(R) {
  const { $, $$, esc, toast, lsGet, lsSet } = R;
  const LS = 'rslr_mula', KUNCI = 'meta/mula';
  const PAPARAN = ['papan', 'harian', 'peta', 'banding', 'tulisan', 'artikel', 'bengkel'];
  const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IK = {
    kanan: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'), kiri: svg('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
    semak: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'), tutup: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
    sasar: svg('<circle cx="12" cy="12" r="6.5"/><path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4"/>'),
    senarai: svg('<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>'),
    cetak: svg('<path d="M7 9V4h10v5M7 17H5a1 1 0 0 1-1-1v-5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v5a1 1 0 0 1-1 1h-2"/><path d="M7 14h10v6H7z"/>'),
    kompas: svg('<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>')
  };
  /* Motif kepala halaman: tiga laluan yang bermula berasingan lalu berjalan seiring hingga ke stesen akhir, iaitu naskhah yang siap. */
  const st = (w, ts) => `<g stroke="var(--${w})">${ts.map(t => `<circle cx="${t[0]}" cy="${t[1]}" r="6.5"/>`).join('')}</g>`;
  const MOTIF = `<svg class="mula-motif" viewBox="0 0 640 240" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><g fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path stroke="var(--info)" d="M-10 46H236l52 52H650"/><path stroke="var(--accent)" d="M-10 120H650"/><path stroke="var(--ppd)" d="M-10 200H318l58-58H650"/></g><g fill="var(--surface)" stroke-width="4">${st('info', [[58, 46], [158, 46], [352, 98], [470, 98]])}${st('accent', [[108, 120], [236, 120], [412, 120], [528, 120]])}${st('ppd', [[82, 200], [206, 200], [440, 142], [556, 142]])}<rect x="596" y="86" width="20" height="68" rx="10" stroke="var(--fg)"/></g></svg>`;

  /* ---------------- keadaan ---------------- */
  const lalu = id => LALUAN.find(l => l.id === id) || LALUAN[0];
  const lalai = () => ({ v: 1, laluan: 'tesis', siap: {}, aktif: null, auto: true, arahan: true, akhir: '', masa: 0 });
  /* Keadaan yang dibaca dari peranti atau awan dikemas dahulu: hanya laluan dan langkah yang wujud dalam data diterima.
     Tanda selesai disimpan sebagai cap masa bagi setiap langkah: nilai positif bermaksud ditanda, nilai negatif bermaksud tanda itu dibatalkan. */
  function sah(o) {
    const d = lalai(); if (!o || typeof o !== 'object') return d;
    if (LALUAN.some(l => l.id === o.laluan)) d.laluan = o.laluan;
    LALUAN.forEach(l => { const m = o.siap && typeof o.siap === 'object' ? o.siap[l.id] : null; if (!m || typeof m !== 'object') return; l.langkah.forEach(s => { const t = Number(m[s.id]); if (Number.isFinite(t) && t !== 0) (d.siap[l.id] = d.siap[l.id] || {})[s.id] = t; }); });
    if (o.aktif && typeof o.aktif === 'object') { const l = LALUAN.find(x => x.id === o.aktif.l), i = Number(o.aktif.i); if (l && Number.isInteger(i) && i >= 0 && i < l.langkah.length) d.aktif = { l: l.id, i }; }
    d.auto = o.auto !== false; d.arahan = o.arahan !== false; if (PAPARAN.includes(o.akhir)) d.akhir = o.akhir; d.masa = Number(o.masa) || 0; return d;
  }
  const M = { s: sah(lsGet(LS, null)), buka: null, dimuat: false, tAwan: null, tPantau: null, cap: '', capBar: '', bar: null, cincin: null, tCincin: null, raf: 0, larian: 0, view: '', dalamApp: false, meta: null, tBaca: 0, lindung: false, lindungEl: null };
  /* Dua salinan digabungkan langkah demi langkah; bagi setiap langkah, catatan yang lebih baharu (ditanda atau dibatalkan) digunakan.
     Dengan itu, tanda yang dibuat pada telefon tidak hilang apabila komputer yang dibiarkan terbuka sejak pagi menyimpan tandanya sendiri. */
  const gabungSiap = (a, b) => { const h = {}; LALUAN.forEach(l => l.langkah.forEach(s => { const x = (a[l.id] || {})[s.id] || 0, y = (b[l.id] || {})[s.id] || 0, v = Math.abs(y) > Math.abs(x) ? y : x; if (v) (h[l.id] = h[l.id] || {})[s.id] = v; })); return h; };
  /* Menyerap salinan awan ke dalam keadaan semasa. Langkah yang sedang dipandu dan pilihan pelancaran mengikut salinan yang lebih baharu;
     panel arahan dan paparan terakhir kekal sebagai pilihan peranti ini. Pulangan benar bermaksud awan belum mempunyai semua yang ada di sini. */
  function serap(o) {
    const a = sah(o), siap = gabungSiap(M.s.siap, a.siap);
    if (a.masa > M.s.masa) { M.s.aktif = a.aktif; M.s.auto = a.auto; M.s.laluan = a.laluan; M.s.masa = a.masa; }
    M.s.siap = siap; lsSet(LS, M.s);
    return JSON.stringify(siap) !== JSON.stringify(a.siap) || M.s.masa > a.masa;
  }
  /* Selepas salinan awan diserap: jika apa yang dipaparkan berubah, halaman dan bar dilukis semula. Semasa aplikasi dimuat atau Halaman Mula
     dibuka, langkah yang terbuka diset semula kepada langkah seterusnya; semasa menyimpan, langkah yang sedang dibuka oleh pengguna dikekalkan. */
  function selepasSerap(dulu, setSemula) {
    if (cap() === dulu) return;
    if (setSemula || !M.buka) M.buka = null; else { const l = lalu(M.s.laluan), nx = seterusnya(l); if (nx >= 0) M.buka.add(l.id + '/' + l.langkah[nx].id); }
    segar(); lukisBar();
  }
  /* Sebelum menulis, salinan awan dibaca dan digabungkan dahulu supaya tanda daripada peranti lain tidak ditulis ganti. */
  function hantar() {
    clearTimeout(M.tAwan);
    M.tAwan = setTimeout(async () => {
      try {
        let awan = null; try { awan = await R.db().get(KUNCI); } catch (e) {}
        if (awan) { const dulu = cap(); serap(awan); selepasSerap(dulu, false); }
        await R.db().set(KUNCI, JSON.parse(JSON.stringify(M.s)));
      } catch (e) { console.warn('mula: tanda selesai tidak dapat disimpan di awan', e); }
    }, 1500);
  }
  /* Cap masa keadaan dinaikkan hanya bagi perubahan yang dihantar ke awan, dan sentiasa meningkat walaupun jam peranti lain terkehadapan.
     Pilihan paparan pada peranti ini (kad laluan yang dibuka, panel arahan) disimpan pada peranti sahaja. */
  function simpan(awan = true) { if (awan) M.s.masa = Math.max(Date.now(), M.s.masa + 1); lsSet(LS, M.s); if (awan) hantar(); }
  /* Bacaan awan: semasa aplikasi dimuat, dan apabila Halaman Mula dibuka semula (paling kerap sekali seminit). */
  async function bacaAwan() {
    M.tBaca = Date.now(); let awan = null;
    try { awan = await R.db().get(KUNCI); } catch (e) { console.warn('mula: keadaan dari awan tidak dapat dibaca', e); return; }
    const dulu = cap();
    if (awan ? serap(awan) : M.s.masa > 0) hantar();
    selepasSerap(dulu, true);
  }
  /* Dimuat sekali selepas log masuk: keadaan Halaman Mula dari awan, dan keadaan modul lain yang diperlukan oleh pengesanan automatik. */
  async function muat() {
    if (M.dimuat) return; M.dimuat = true;
    await bacaAwan();
    await bacaMeta();
    try { if (R.Tulisan && R.Tulisan.bina) await R.Tulisan.bina.muat(); } catch (e) {}
    try { if (R.Artikel && R.Artikel.state && !R.Artikel.state.indeks) await R.Artikel.muatIndeks(); } catch (e) {}
    lukisBar(); segar();
  }

  /* Tetapan dibaca semasa aplikasi dimuat dan setiap kali Halaman Mula dibuka; antara dua bacaan itu, salinan tetapan pada
     peranti (dikemas kini sebaik sahaja Tetapan disimpan) turut disemak supaya langkah kunci API dikesan tanpa bacaan awan berulang. */
  async function bacaMeta() { try { const m = (await R.db().getMeta()) || {}; M.meta = { kunci: !!String(m.anthropicKey || '').trim() }; } catch (e) { M.meta = M.meta || null; } }
  const kunciPeranti = () => { try { return !!String((lsGet('rslr_meta', {}) || {}).anthropicKey || '').trim(); } catch (e) { return false; } };

  /* ---------------- pengesanan automatik dan kiraan ---------------- */
  const KESAN = {
    rekod: () => !!(R.S.docs && R.S.docs.size > 0),
    drive: () => { const d = R.drive(); return !!(d && d.hasToken && d.hasToken()); },
    kunci: () => !!(M.meta && M.meta.kunci) || kunciPeranti(),
    teras: () => { const b = R.Tulisan && R.Tulisan.bina; if (!b) return false; const t = b.teras(); return !!t && t.contoh === false; },
    rujukan: () => { const b = R.Tulisan && R.Tulisan.bina; return !!(b && b.rujukan()); },
    artikel: () => !!(R.Artikel && R.Artikel.state && R.Artikel.state.indeks) && R.Artikel.senaraiUnit().length > 0
  };
  const dikesan = s => { if (!s.kesan || !KESAN[s.kesan]) return false; try { return !!KESAN[s.kesan](); } catch (e) { return false; } };
  const siapManual = (l, s) => (M.s.siap[l.id] || {})[s.id] > 0;
  const selesai = (l, s) => siapManual(l, s) || dikesan(s);
  const kira = l => l.langkah.filter(s => selesai(l, s)).length;
  const seterusnya = l => l.langkah.findIndex(s => !selesai(l, s));
  const ribu = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const namaMenu = v => { const b = $('#nav button[data-view="' + v + '"] span'); return b ? b.textContent.trim() : v; };
  const ikonMenu = v => { const g = $('#nav button[data-view="' + v + '"] svg'); return g ? g.outerHTML : ''; };
  function patahTesis() {
    const T = R.Tulisan && R.Tulisan.state; if (!T || !T.docs) return null; const ds = Object.values(T.docs); if (!ds.length) return null;
    let n = 0; ds.forEach(d => Object.values((d && d.seksyen) || {}).forEach(x => { if (x && !x.padam) n += String(x.teks || '').trim().split(/\s+/).filter(Boolean).length; })); return n;
  }
  function fakta() {
    const f = []; const tambah = (k, v, baik) => f.push({ k, v, baik });
    try { tambah('Artikel dalam repositori', ribu(R.S.docs ? R.S.docs.size : 0)); } catch (e) {}
    try { const ok = KESAN.drive(); tambah('Google Drive', ok ? 'disambung' : 'belum disambung', ok); } catch (e) {}
    if (M.meta) { const k = KESAN.kunci(); tambah('Kunci API Anthropic', k ? 'sudah ditetapkan' : 'belum ditetapkan', k); }
    try { if (R.Tulisan && R.Tulisan.bina) { const t = KESAN.teras(), rj = KESAN.rujukan(); tambah('Teras kajian', t ? 'sudah disemak' : 'belum disemak', t); tambah('Set tesis rujukan', rj ? 'sudah diimport' : 'belum diimport', rj); } } catch (e) {}
    try { const p = patahTesis(); if (p != null) tambah('Tesis dalam ASAL', ribu(p) + ' patah perkataan'); } catch (e) {}
    try { if (R.Artikel && R.Artikel.state && R.Artikel.state.indeks) tambah('Artikel penerbitan', ribu(R.Artikel.senaraiUnit().length)); } catch (e) {}
    return f;
  }

  /* ---------------- pembinaan HTML ---------------- */
  /* Dua pasang asterisk menandakan label sebenar dalam aplikasi; dua tanda aksen menandakan kod. */
  const kaya = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<span class="mula-k">$1</span>').replace(/`(.+?)`/g, '<code>$1</code>');
  const polos = s => String(s).replace(/\*\*(.+?)\*\*/g, '$1').replace(/`(.+?)`/g, '$1');
  const tempatHtml = s => `<span class="mula-tempat">${(s.tempat || []).map(t => `<i>${esc(t)}</i>`).join('')}</span>`;
  const isiLangkah = (s, padat) => (padat ? '' : `<p class="mula-tujuan">${kaya(s.tujuan)}</p>`) + `<ol class="mula-buat">${s.buat.map(b => `<li>${kaya(b)}</li>`).join('')}</ol>` + (s.hasil ? `<p class="mula-nota hasil"><b>Hasil yang dijangka</b>${kaya(s.hasil)}</p>` : '') + (s.awas ? `<p class="mula-nota awas"><b>Awas</b>${kaya(s.awas)}</p>` : '');
  const stesen = l => { const nx = seterusnya(l); return `<span class="mula-stesen" aria-hidden="true">${l.langkah.map((s, i) => `<i class="${selesai(l, s) ? 'siap' : i === nx ? 'kini' : ''}"></i>`).join('')}</span>`; };
  function kadLaluan(l) {
    const n = l.langkah.length, k = kira(l), on = l.id === M.s.laluan;
    return `<button class="mula-kad${on ? ' on' : ''}" data-w="${l.id}" data-mula="laluan" data-l="${l.id}" role="tab" aria-selected="${on}" aria-controls="mulaJalur"><span class="mula-kad-atas"><span class="mula-huruf">${l.huruf}</span><span class="mula-kad-nama">${esc(l.nama)}</span></span><span class="mula-kad-ringkas">${esc(l.ringkas)}</span>${stesen(l)}<span class="mula-kad-kira">${k === n ? 'Semua ' + n + ' langkah selesai' : `<b>${k}</b> daripada ${n} langkah selesai`}</span></button>`;
  }
  function langkahHtml(l, s, i, nx) {
    const manual = siapManual(l, s), siap = manual || dikesan(s), auto = siap && !manual, kini = i === nx, k = l.id + '/' + s.id;
    const cip = (kini ? '<span class="mula-cip kini">Langkah seterusnya</span>' : '') + (auto ? '<span class="mula-cip siap" title="Dikesan daripada keadaan sebenar aplikasi">Dikesan selesai</span>' : '') + (s.tag ? `<span class="mula-cip">${esc(s.tag)}</span>` : '') + (s.pilihan ? '<span class="mula-cip">Pilihan</span>' : '') + (s.luar ? '<span class="mula-cip">Di luar sistem</span>' : '');
    const acts = (s.tuju ? `<button class="btn btn-primary" data-mula="buka" data-l="${l.id}" data-i="${i}">${IK.kanan}Buka langkah ini</button>` : '') + `<button class="btn" data-mula="siap" data-l="${l.id}" data-i="${i}"${auto ? ' disabled' : ''}>${manual ? 'Batal tanda selesai' : auto ? 'Dikesan selesai' : IK.semak + 'Tanda selesai'}</button>`;
    return `<details class="mula-l${siap ? ' siap' : ''}${kini ? ' kini' : ''}" data-ml="${k}"${M.buka.has(k) ? ' open' : ''}><summary><span class="mula-no">${siap ? IK.semak : i + 1}</span><span class="mula-l-kepala"><span class="mula-l-tajuk">${esc(s.tajuk)}</span>${tempatHtml(s)}</span><span class="mula-l-cip">${cip}</span></summary><div class="mula-l-isi">${isiLangkah(s)}<div class="mula-l-acts">${acts}</div></div></details>`;
  }
  function jalur(l) {
    const nx = seterusnya(l);
    let h = `<header class="mula-j-kepala"><div class="mula-j-teks"><p class="mula-eyebrow">Laluan ${l.huruf}</p><h2>${esc(l.nama)}</h2><p class="mula-j-untuk">${esc(l.untuk)}</p></div><div class="mula-j-hasil"><b>Hasil akhir</b><span>${esc(l.hasil)}</span></div></header>`;
    h += `<div class="mula-prinsip">${l.prinsip.map((p, i) => `<div><span>${i + 1}</span><b>${esc(p.t)}</b><p>${esc(p.h)}</p></div>`).join('')}</div>`;
    h += `<div class="mula-perlu"><b>Sebelum bermula</b><ul>${l.perlu.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
    l.fasa.forEach((f, fi) => { h += `<section class="mula-fasa"><h3><span>Fasa ${fi + 1}</span>${esc(f.nama)}<em>${esc(f.nota)}</em></h3><div class="mula-fasa-l">${l.langkah.map((s, i) => (s.fasa === fi ? langkahHtml(l, s, i, nx) : '')).join('')}</div></section>`; });
    return h;
  }
  function sambungHtml() {
    const a = M.s.aktif, l = lalu(a ? a.l : M.s.laluan), i = a ? a.i : seterusnya(l), n = l.langkah.length;
    const akhir = M.s.akhir ? `<button class="btn-link mula-akhir" data-mula="pergi" data-v="${M.s.akhir}">Kembali ke paparan terakhir: ${esc(namaMenu(M.s.akhir))}</button>` : '';
    if (i < 0) return `<aside class="mula-sambung" data-w="${l.id}"><p class="mula-sb-lbl">Laluan ${l.huruf} selesai</p><p class="mula-sb-tajuk">Semua ${n} langkah ${esc(l.nama.toLowerCase())} telah ditanda selesai.</p><p class="mula-sb-kecil">Pilih laluan lain di bawah, atau buka semula mana-mana langkah untuk mengulanginya.</p>${akhir}</aside>`;
    const s = l.langkah[i];
    return `<aside class="mula-sambung" data-w="${l.id}"><p class="mula-sb-lbl">${a ? 'Sedang dipandu' : 'Langkah seterusnya'}</p><p class="mula-sb-laluan"><span class="mula-huruf kecil">${l.huruf}</span>${esc(l.nama)} <span class="mula-sb-kira">Langkah ${i + 1} daripada ${n}</span></p><p class="mula-sb-tajuk">${esc(s.tajuk)}</p>${tempatHtml(s)}<div class="mula-sb-acts"><button class="btn btn-primary" data-mula="${s.tuju ? 'buka' : 'lihat'}" data-l="${l.id}" data-i="${i}">${IK.kanan}${a ? 'Sambung langkah ini' : s.tuju ? 'Buka langkah ini' : 'Lihat langkah ini'}</button></div>${akhir}</aside>`;
  }
  function lukis() {
    const el = $('#mula'); if (!el) return;
    const l = lalu(M.s.laluan);
    if (!M.buka) { M.buka = new Set(); const nx = seterusnya(l); if (nx >= 0) M.buka.add(l.id + '/' + l.langkah[nx].id); }
    const f = fakta();
    el.innerHTML = `<div class="mula-wrap">
<header class="mula-hero">${MOTIF}<div class="mula-hero-teks"><p class="mula-eyebrow">${IK.kompas}Halaman Mula</p><h1>Daripada artikel pertama kepada naskhah yang siap dihantar</h1><p class="mula-lede">Sistem ini mempunyai banyak butang kerana setiap satunya menjaga satu keputusan penulisan. Halaman ini menyusun butang itu menjadi tiga laluan kerja. Pilih laluan, ikut langkahnya mengikut urutan, dan tekan <span class="mula-k">Buka langkah ini</span> untuk dibawa terus ke butang yang dimaksudkan.</p></div>${sambungHtml()}</header>
<section class="mula-status" aria-label="Keadaan semasa">${f.map(x => `<div class="${x.baik === true ? 'baik' : x.baik === false ? 'belum' : ''}"><span>${esc(x.k)}</span><b>${esc(x.v)}</b></div>`).join('')}</section>
<div class="mula-kads" role="tablist" aria-label="Laluan kerja">${LALUAN.map(kadLaluan).join('')}</div>
<section class="mula-jalur" id="mulaJalur" data-w="${l.id}" role="tabpanel">${jalur(l)}</section>
<section class="mula-peta"><header><h2>Peta sistem</h2><p>Selain Mula, reben mempunyai tujuh menu kerja, dan setiap satunya menjaga satu jenis kerja. Klik mana-mana kad untuk membuka menu itu.</p></header><div class="mula-peta-grid">${PETA.map(p => `<button class="mula-peta-kad" data-mula="pergi" data-v="${p.view}"><span class="mula-peta-nama">${ikonMenu(p.view)}${esc(namaMenu(p.view))}</span><span class="mula-peta-guna">${esc(p.guna)}</span><span class="mula-peta-bila"><b>Bila dibuka</b>${esc(p.bila)}</span></button>`).join('')}</div><dl class="mula-kepala"><dt class="mula-kepala-t">Bar atas: butang yang sentiasa ada</dt>${KEPALA.map(k => `<div><dt>${esc(k.nama)}</dt><dd>${esc(k.guna)}</dd></div>`).join('')}</dl></section>
<footer class="mula-kaki"><label class="mula-auto"><input type="checkbox" data-mula-auto${M.s.auto ? ' checked' : ''}><span>Buka Halaman Mula setiap kali aplikasi dimulakan</span></label><span class="spacer"></span><button class="btn btn-sm" data-mula="cetak">${IK.cetak}Cetak panduan</button><button class="btn btn-sm" data-mula="reset">Set semula tanda selesai</button></footer>
</div>`;
    M.cap = cap();
  }
  const cap = () => JSON.stringify([fakta(), LALUAN.map(l => l.langkah.map(s => (selesai(l, s) ? 1 : 0)).join('')), M.s.laluan, M.s.aktif, M.s.akhir]);
  const capBar = () => { const a = M.s.aktif; if (!a) return ''; const l = lalu(a.l), s = l.langkah[a.i]; return [a.l, a.i, selesai(l, s) ? 1 : 0, M.s.arahan ? 1 : 0, M.lindung ? 1 : 0].join('/'); };
  /* Lukis semula hanya apabila keadaan yang dipaparkan berubah, supaya kedudukan tatal, langkah yang terbuka dan tatal panel arahan
     tidak terganggu. Pada Halaman Mula yang disemak ialah halaman itu; dalam paparan lain yang disemak ialah bar panduan. */
  function segar() {
    /* Panel arahan yang disorok demi sasaran dipaparkan semula sebaik sahaja sasaran itu tiada lagi pada skrin (contohnya menu ditutup). */
    if (M.lindung && !(M.lindungEl && M.lindungEl.isConnected && nampak(M.lindungEl))) { M.lindung = false; M.lindungEl = null; }
    if (M.view === 'mula') { if (cap() !== M.cap) { const y = window.scrollY; lukis(); window.scrollTo(0, y); } return; }
    if (M.bar && !M.bar.hidden && capBar() !== M.capBar) lukisBar();
  }
  function pantau(hidup) { clearInterval(M.tPantau); M.tPantau = null; if (hidup) M.tPantau = setInterval(segar, 1500); }

  /* ---------------- tindakan pada Halaman Mula ---------------- */
  function tanda(l, s, nilai) { const m = M.s.siap[l.id] = M.s.siap[l.id] || {}, t = Math.max(Date.now(), Math.abs(m[s.id] || 0) + 1); m[s.id] = nilai ? t : -t; simpan(); }
  function fokusLangkah(l, s) { const d = $('#mula details[data-ml="' + l.id + '/' + s.id + '"]'); if (d) { d.open = true; try { d.scrollIntoView({ block: 'center', behavior: lembut() ? 'smooth' : 'auto' }); } catch (e) {} } }
  function lihat(lid, i) { const l = lalu(lid), s = l.langkah[Math.max(0, Math.min(l.langkah.length - 1, i))]; M.s.laluan = l.id; (M.buka = M.buka || new Set()).add(l.id + '/' + s.id); simpan(false); if (R.S.view !== 'mula') R.goView('mula'); else lukis(); setTimeout(() => fokusLangkah(l, s), 60); }
  async function klikMula(e) {
    const b = e.target.closest('[data-mula]'); if (!b) return; const a = b.dataset.mula, lid = b.dataset.l, i = Number(b.dataset.i); if (!M.buka) M.buka = new Set();
    if (a === 'laluan') { if (M.s.laluan === lid) return; M.s.laluan = lid; const l = lalu(lid), nx = seterusnya(l); if (nx >= 0) M.buka.add(l.id + '/' + l.langkah[nx].id); simpan(false); lukis(); const t = $('#mula .mula-kad.on'); if (t) t.focus(); return; }
    if (a === 'buka') { mulakan(lid, i); return; }
    if (a === 'lihat') { lihat(lid, i); return; }
    if (a === 'siap') {
      const l = lalu(lid), s = l.langkah[i]; if (!s) return; const baharu = !siapManual(l, s), ak = M.s.aktif;
      /* Langkah yang sedang dipandu, apabila ditanda selesai pada halaman ini, menamatkan panduan bagi langkah itu. */
      if (baharu && ak && ak.l === l.id && ak.i === i) M.s.aktif = null;
      tanda(l, s, baharu);
      if (baharu) { M.buka.delete(l.id + '/' + s.id); const nx = seterusnya(l); if (nx >= 0) M.buka.add(l.id + '/' + l.langkah[nx].id); else toast('Laluan ' + l.huruf + ' (' + l.nama + ') selesai'); }
      lukis(); lukisBar(); return;
    }
    if (a === 'pergi') { if (PAPARAN.includes(b.dataset.v)) R.goView(b.dataset.v); return; }
    if (a === 'cetak') { cetak(); return; }
    if (a === 'reset') { const ok = await R.confirmBox('Set semula tanda selesai?', 'Semua tanda selesai bagi ketiga-tiga laluan akan dibuang. Tesis, artikel dan rekod Prof Dr tidak terjejas.', 'Set semula', true); if (!ok) return; LALUAN.forEach(l => l.langkah.forEach(s => { if (siapManual(l, s)) tanda(l, s, false); })); M.s.aktif = null; M.buka = null; simpan(); lukis(); lukisBar(); toast('Tanda selesai telah diset semula'); }
  }

  /* ---------------- pergi ke tempat sesuatu langkah ---------------- */
  const jeda = ms => new Promise(r => setTimeout(r, ms));
  const lembut = () => !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  /* Kelihatan: mempunyai kotak, dan tidak terpotong oleh moyang yang menyorok limpahan (contohnya cip status pada skrin sempit). */
  const nampak = el => {
    if (!el || !el.getClientRects().length) return false;
    const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false;
    let kiri = r.left, kanan = r.right, atas = r.top, dasar = r.bottom;
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const cs = getComputedStyle(p), sx = cs.overflowX === 'hidden' || cs.overflowX === 'clip', sy = cs.overflowY === 'hidden' || cs.overflowY === 'clip';
      if (!sx && !sy) continue; const pr = p.getBoundingClientRect();
      if (sx) { kiri = Math.max(kiri, pr.left); kanan = Math.min(kanan, pr.right); }
      if (sy) { atas = Math.max(atas, pr.top); dasar = Math.min(dasar, pr.bottom); }
    }
    return kanan - kiri >= r.width * 0.7 && dasar - atas >= r.height * 0.7;
  };
  const bukaMenu = async () => { const m = $('#moreMenu'), b = $('#btnMore'); if (m && m.hidden && b && b.getClientRects().length) { b.click(); await jeda(90); } };
  const padan = p => { if (!p) return []; try { if (typeof p === 'string') return $$(p); const t = String(p[1]).toLowerCase(); return $$(p[0]).filter(el => el.textContent.trim().toLowerCase().startsWith(t)); } catch (e) { return []; } };
  const cari = p => padan(p).find(nampak) || null;
  const tunggu = async (p, ms) => { const t0 = Date.now(); for (;;) { const el = cari(p); if (el || Date.now() - t0 >= ms) return el; await jeda(70); } };
  /* Tindakan khas: keadaan yang tidak dapat dinyatakan sebagai satu pemilih. Tiada satu pun yang mengubah data. */
  const KHAS = {
    /* Bina Bab: buka kad pertama bab semasa jika belum ada kad yang terbuka. */
    async kadBina() { await tunggu('#bnKeluar details.bn-kad', 2500); if (!cari('#bnKeluar details.bn-kad[open]')) { const k = cari('#bnKeluar details.bn-kad'); if (k) { k.open = true; await jeda(140); } } },
    /* Tesis: keluar daripada tab Rujukan, Draf Tesis atau Bina Bab ke buku nota bab semasa, dan buka seksyen pertama jika editor masih kosong. */
    async editorTesis() {
      const T = R.Tulisan && R.Tulisan.state; await tunggu('#tulBab [data-bab]', 2500);
      if (T && T.draf) { const b = cari('#tulBab [data-bab="' + T.bab + '"]') || cari('#tulBab [data-bab]'); if (b) { b.click(); await jeda(280); } }
      if (!cari('#tulRam')) { const it = await tunggu('#tulSenarai .tul-item', 1500); if (it) { it.click(); await jeda(280); } }
    },
    /* Penerbitan: tunggu sehingga artikel semasa (atau keadaan kosong) selesai dilukis. */
    async artikelAktif() { await tunggu('#artLangkah, #artKosong', 2500); }
  };
  async function pergi(tuju, opsyen) {
    const larian = ++M.larian; padamSerlah(); if (M.lindung) { M.lindung = false; M.lindungEl = null; lukisBar(); } if (!tuju) return { ok: true, el: null };
    const kini = R.S.view; if (tuju.view && kini !== tuju.view && !(tuju.kekal || []).includes(kini)) R.goView(tuju.view);
    await jeda(60);
    for (const a of tuju.mula || []) {
      if (larian !== M.larian) return { ok: false };
      if (a.khas) { try { await KHAS[a.khas](); } catch (e) { console.warn('mula: tindakan khas gagal', a.khas, e); } continue; }
      if (a.menu) { await bukaMenu(); continue; }
      if (a.buka) { const d = await tunggu(a.buka, a.pilihan ? 600 : 2500); if (d && d.tagName === 'DETAILS' && !d.open) d.open = true; await jeda(90); continue; }
      if (a.klik) { const el = await tunggu(a.klik, a.pilihan ? 600 : 2500); if (!el || (a.kecuali && cari(a.kecuali))) continue; el.click(); await jeda(280); }
    }
    if (larian !== M.larian) return { ok: false };
    /* Sasaran tepat ditunggu seketika (paparan mungkin masih dilukis); selepas itu calon pengganti diterima bersama mesejnya. */
    const tepat = tuju.sorot || [], ganti = tuju.ganti || []; const t0 = Date.now(); let el = null, mesej = '';
    for (;;) {
      for (const p of tepat) { el = cari(p); if (el) break; }
      if (!el && Date.now() - t0 >= 900) for (const g of ganti) { if (g.menu) await bukaMenu(); el = cari(g.p); if (el) { mesej = g.m; break; } }
      if (el || Date.now() - t0 >= 2400 || larian !== M.larian) break; await jeda(80);
    }
    if (larian !== M.larian) return { ok: false };
    if (!el) { toast(tepat.length ? 'Sasaran langkah ini belum kelihatan pada skrin. Buat langkah sebelumnya dahulu, kemudian tekan Tunjukkan tempat.' : 'Langkah ini tidak mempunyai butang khusus; ikut arahan pada bar panduan.', !!tepat.length); return { ok: false, el: null }; }
    serlah(el, (opsyen && opsyen.label) || 'Di sini'); if (mesej) toast(mesej, false);
    return { ok: true, el, ganti: !!mesej };
  }

  /* ---------------- serlahan: cincin terapung yang mengikut sasaran ---------------- */
  function padamSerlah() { if (M.raf) cancelAnimationFrame(M.raf); M.raf = 0; clearTimeout(M.tCincin); if (M.cincin) M.cincin.remove(); M.cincin = null; document.removeEventListener('pointerdown', padamSerlah, true); }
  function serlah(el, teks) {
    padamSerlah();
    for (let p = el.parentElement; p; p = p.parentElement) if (p.tagName === 'DETAILS' && !p.open) p.open = true;
    /* Blok yang boleh dilipat diserlahkan pada kepalanya sahaja, supaya cincin menunjuk satu tempat dan bukan seluruh skrin. */
    if (el.tagName === 'DETAILS') { const k = el.querySelector(':scope > summary'); if (k && nampak(k)) el = k; }
    /* Butang pada bar atas (termasuk menu tiga titik) sentiasa kelihatan, maka halaman tidak ditatal untuknya. */
    const tetap = !!el.closest('header.bar');
    const hidup = M.bar && !M.bar.hidden, barH = (($('header.bar') || {}).offsetHeight || 56), jalur = hidup ? M.bar.offsetHeight : 0;
    const panel = hidup ? M.bar.querySelector('.mula-bp:not([hidden])') : null;
    /* Pada skrin sempit panel arahan terbentang selebar skrin di atas jalur bar, maka ruang kerja dikira di atas panel itu. */
    const bawah = jalur + (panel && window.innerWidth <= 820 ? panel.offsetHeight + 10 : 0);
    let r = el.getBoundingClientRect(), anjak = 0;
    if (!tetap) {
      try { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {}
      /* Sasaran diletakkan sedikit di atas tengah ruang kerja supaya tidak terlindung oleh panel arahan di bahagian bawah. */
      r = el.getBoundingClientRect(); const ruang = Math.max(80, window.innerHeight - barH - bawah);
      const mahu = barH + Math.max(14, Math.min(ruang * 0.4 - r.height / 2, ruang - r.height - 14));
      if (Math.abs(r.top - mahu) > 24) {
        const had = Math.max(0, document.documentElement.scrollHeight - window.innerHeight), ke = Math.max(0, Math.min(had, window.scrollY + r.top - mahu));
        anjak = ke - window.scrollY; window.scrollTo({ top: ke, behavior: lembut() ? 'smooth' : 'auto' });
      }
    } else {
      /* Butir menu yang berada di luar bahagian menu yang kelihatan ditatal di dalam menu itu sahaja. */
      const m = el.closest('.menu');
      if (m && m.scrollHeight > m.clientHeight + 1) { const mr = m.getBoundingClientRect(); if (r.bottom > mr.bottom - 4) m.scrollTop += r.bottom - mr.bottom + 8; else if (r.top < mr.top + 4) m.scrollTop -= mr.top - r.top + 8; r = el.getBoundingClientRect(); }
    }
    if (M.bar) M.bar.dataset.sisi = r.left + r.width / 2 > window.innerWidth / 2 ? 'kiri' : 'kanan';
    /* Jika panel arahan masih menutup lebih sepertiga sasaran (contohnya butir menu pada telefon), panel disorok dahulu dan butang
       Arahan ditanda. Butang itu memaparkan panel semula, dan panel kembali sendiri apabila sasaran tiada lagi pada skrin. */
    if (panel) {
      const pr = panel.getBoundingClientRect(), atas = r.top - anjak, dasar = r.bottom - anjak;
      const tindih = Math.max(0, Math.min(r.right, pr.right) - Math.max(r.left, pr.left)) * Math.max(0, Math.min(dasar, pr.bottom) - Math.max(atas, pr.top));
      if (tindih > 0.34 * r.width * r.height) { M.lindung = true; M.lindungEl = el; lukisBar(); }
    }
    const c = document.createElement('div'); c.className = 'mula-cincin'; c.dataset.w = (M.s.aktif && M.s.aktif.l) || M.s.laluan; c.setAttribute('aria-hidden', 'true'); c.innerHTML = `<span>${esc(teks)}</span>`;
    document.body.appendChild(c); M.cincin = c;
    const letak = () => {
      if (M.cincin !== c) return; if (!el.isConnected || !nampak(el)) { padamSerlah(); return; }
      const r = el.getBoundingClientRect(), atas = Math.max(r.top - 5, tetap ? 2 : barH + 2), dasar = Math.min(r.bottom + 5, window.innerHeight - 2), kiri = Math.max(r.left - 5, 2), kanan = Math.min(r.right + 5, window.innerWidth - 2);
      c.style.transform = `translate(${kiri}px,${atas}px)`; c.style.width = Math.max(0, kanan - kiri) + 'px'; c.style.height = Math.max(0, dasar - atas) + 'px'; c.classList.toggle('bawah', atas < barH + 30); c.hidden = dasar - atas < 6;
      M.raf = requestAnimationFrame(letak);
    };
    letak(); M.tCincin = setTimeout(padamSerlah, 6500);
    setTimeout(() => { if (M.cincin === c) document.addEventListener('pointerdown', padamSerlah, true); }, 400);
  }

  /* ---------------- bar panduan ---------------- */
  async function mulakan(lid, i) {
    const l = lalu(lid); i = Math.max(0, Math.min(l.langkah.length - 1, Number(i) || 0)); const s = l.langkah[i];
    M.s.aktif = { l: l.id, i }; M.s.laluan = l.id; simpan();
    if (!s.tuju) { lukisBar(); lihat(l.id, i); return { ok: true, el: null }; }
    lukisBar(); const r = await pergi(s.tuju, { label: 'Langkah ' + (i + 1) }); lukisBar(); return r;
  }
  function lukisBar() {
    const b = M.bar; if (!b) return; const a = M.s.aktif, tunjuk = !!a && M.dalamApp && M.view !== 'mula';
    b.hidden = !tunjuk; document.body.classList.toggle('mula-pandu', tunjuk); if (!tunjuk) return;
    const l = lalu(a.l), s = l.langkah[a.i], n = l.langkah.length, siap = selesai(l, s), akhir = a.i === n - 1;
    b.dataset.w = l.id; const panelBuka = !!M.s.arahan && !M.lindung, sorok = !!M.s.arahan && M.lindung;
    /* Setiap butang membawa label penuh dan label pendek; CSS memilih satu mengikut lebar skrin. */
    const bt = (k, ik, panjang, pendek, lain = '') => `<button class="btn btn-sm${k === 'siap' ? ' btn-primary' : ''}" data-mb="${k}"${lain}>${ik}<span class="mb-p">${panjang}</span><span class="mb-r">${pendek}</span></button>`;
    b.innerHTML = `<div class="mula-bp" id="mulaBarPanel"${panelBuka ? '' : ' hidden'}><div class="mula-bp-kepala">${tempatHtml(s)}<button class="mula-bp-x" data-mb="arahan" title="Sorok arahan" aria-label="Sorok arahan">${IK.tutup}</button></div><p class="mula-bp-tajuk">${esc(s.tajuk)}</p>${isiLangkah(s, true)}</div>
<div class="mula-bj"><button class="mula-bj-cip" data-mb="mula" title="Kembali ke Halaman Mula"><span class="mula-huruf kecil">${l.huruf}</span><span class="mula-bj-teks"><span class="mula-bj-kira">${esc(l.nama)} · Langkah ${a.i + 1} daripada ${n}${siap ? ' · selesai' : ''}</span><span class="mula-bj-tajuk">${esc(s.tajuk)}</span></span></button><div class="mula-bj-acts">${bt('arahan', IK.senarai, sorok ? 'Papar arahan' : 'Arahan', 'Arahan', ` aria-expanded="${panelBuka}" aria-controls="mulaBarPanel"${sorok ? ' data-lindung="1" title="Arahan disorok supaya sasaran kelihatan. Klik untuk memaparkannya."' : ''}`)}${s.tuju ? bt('tunjuk', IK.sasar, 'Tunjukkan tempat', 'Tunjuk') : ''}${bt('sebelum', IK.kiri, 'Sebelum', 'Sebelum', ` title="Langkah sebelumnya"${a.i === 0 ? ' disabled' : ''}`)}${akhir ? '' : bt('langkau', '', 'Langkau', 'Langkau', ' title="Ke langkah seterusnya tanpa menanda langkah ini selesai"')}${bt('siap', IK.semak, akhir ? 'Selesai laluan' : 'Selesai dan seterusnya', 'Selesai')}<button class="mula-bj-x" data-mb="tutup" title="Tutup bar panduan" aria-label="Tutup bar panduan">${IK.tutup}</button></div></div>`;
    M.capBar = capBar(); ukurBar();
  }
  /* Ketinggian jalur bar dilaporkan kepada CSS supaya kandungan, toast dan log muat naik tidak terlindung di bawahnya. */
  function ukurBar() { const j = M.bar && !M.bar.hidden ? M.bar.querySelector('.mula-bj') : null; if (j) document.body.style.setProperty('--mula-bar', j.offsetHeight + 'px'); }
  function klikBar(e) {
    const b = e.target.closest('[data-mb]'); if (!b) return; const k = b.dataset.mb, a = M.s.aktif; if (!a) return; const l = lalu(a.l), s = l.langkah[a.i];
    if (k === 'arahan') { if (M.lindung && M.s.arahan) { M.lindung = false; M.lindungEl = null; lukisBar(); return; } M.s.arahan = !M.s.arahan; simpan(false); lukisBar(); return; }
    if (k === 'mula') { lihat(l.id, a.i); return; }
    if (k === 'tunjuk') { pergi(s.tuju, { label: 'Langkah ' + (a.i + 1) }); return; }
    if (k === 'sebelum') { if (a.i > 0) mulakan(l.id, a.i - 1); return; }
    if (k === 'langkau') { if (a.i < l.langkah.length - 1) mulakan(l.id, a.i + 1); return; }
    if (k === 'tutup') { M.s.aktif = null; simpan(); padamSerlah(); lukisBar(); return; }
    if (k === 'siap') {
      if (!siapManual(l, s)) tanda(l, s, true);
      if (a.i >= l.langkah.length - 1) { M.s.aktif = null; simpan(); padamSerlah(); lukisBar(); toast('Laluan ' + l.huruf + ' (' + l.nama + ') selesai'); M.buka = null; R.goView('mula'); return; }
      mulakan(l.id, a.i + 1);
    }
  }

  /* ---------------- cetakan ---------------- */
  /* Versi cetak memuatkan ketiga-tiga laluan dan peta sistem secara penuh, tanpa butang. Hanya bekas ini yang dicetak. */
  function binaCetak() {
    const lama = $('#mulaCetak'); if (lama) lama.remove();
    const c = document.createElement('div'); c.id = 'mulaCetak';
    const versi = (($('#menuVersi') || {}).textContent || 'Repositori SLR').trim(); const d = new Date();
    const tarikh = d.getDate() + ' ' + ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'][d.getMonth()] + ' ' + d.getFullYear();
    let h = `<header class="mc-muka"><p class="mc-kecil">${esc(versi)}</p><h1>Panduan langkah demi langkah</h1><p>Tiga laluan kerja: persediaan dan repositori, menulis tesis, dan menulis artikel jurnal. Nama butang ditulis tebal dan sama seperti yang tertera pada skrin.</p><ol class="mc-isi">${LALUAN.map(l => `<li><b>Laluan ${l.huruf}: ${esc(l.nama)}</b><span>${l.langkah.length} langkah dalam ${l.fasa.length} fasa</span></li>`).join('')}<li><b>Peta sistem</b><span>${PETA.length} menu kerja dan ${KEPALA.length} bahagian bar atas</span></li></ol><p class="mc-kecil">Dicetak pada ${esc(tarikh)}</p></header>`;
    LALUAN.forEach(l => {
      h += `<section class="mc-laluan"><h2>Laluan ${l.huruf}: ${esc(l.nama)}</h2><p>${esc(l.untuk)}</p><p><b>Hasil akhir.</b> ${esc(l.hasil)}</p><h3>Prinsip kerja</h3><ol class="mc-prinsip">${l.prinsip.map(p => `<li><b>${esc(p.t)}.</b> ${esc(p.h)}</li>`).join('')}</ol><h3>Sebelum bermula</h3><ul>${l.perlu.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
      l.fasa.forEach((f, fi) => {
        h += `<h3 class="mc-fasa">Fasa ${fi + 1}: ${esc(f.nama)} <span>(${esc(f.nota.toLowerCase())})</span></h3>`;
        l.langkah.forEach((s, i) => { if (s.fasa !== fi) return; h += `<article class="mc-l"><h4>${l.huruf}${i + 1}. ${esc(s.tajuk)}${s.pilihan ? ' <span>(pilihan)</span>' : ''}${s.tag ? ` <span>(${esc(s.tag)})</span>` : ''}</h4><p class="mc-tempat">Tempat: ${(s.tempat || []).map(esc).join(' &rsaquo; ')}</p><p>${kaya(s.tujuan)}</p><ol>${s.buat.map(b => `<li>${kaya(b)}</li>`).join('')}</ol>${s.hasil ? `<p><b>Hasil yang dijangka.</b> ${kaya(s.hasil)}</p>` : ''}${s.awas ? `<p><b>Awas.</b> ${kaya(s.awas)}</p>` : ''}</article>`; });
      });
      h += '</section>';
    });
    h += `<section class="mc-laluan"><h2>Peta sistem</h2><table><thead><tr><th>Menu</th><th>Kerja yang dijaga</th><th>Bila dibuka</th></tr></thead><tbody>${PETA.map(p => `<tr><td><b>${esc(namaMenu(p.view))}</b></td><td>${esc(p.guna)}</td><td>${esc(p.bila)}</td></tr>`).join('')}</tbody></table><h3>Bar atas: butang yang sentiasa ada</h3><table><tbody>${KEPALA.map(k => `<tr><td><b>${esc(k.nama)}</b></td><td>${esc(k.guna)}</td></tr>`).join('')}</tbody></table></section>`;
    c.innerHTML = h; document.body.appendChild(c); return c;
  }
  /* Bekas cetak dibina sejurus sebelum pelayar mencetak, sama ada melalui butang Cetak panduan atau arahan cetak pelayar sendiri. */
  function sediaCetak() { if (M.view !== 'mula') return; binaCetak(); document.body.classList.add('mula-cetak'); }
  function lepasCetak() { document.body.classList.remove('mula-cetak'); const c = $('#mulaCetak'); if (c) c.remove(); }
  function cetak() { sediaCetak(); setTimeout(() => window.print(), 60); }

  /* ---------------- sambungan dengan app.js ---------------- */
  /* Dipanggil oleh showView setiap kali paparan bertukar: mengemas kini bar panduan dan mengingati paparan kerja terakhir. */
  function paparan(nama, dalamApp) {
    M.view = nama; M.dalamApp = !!dalamApp;
    if (dalamApp) { const v = nama === 'rekod' ? 'papan' : nama; if (PAPARAN.includes(v) && M.s.akhir !== v) { M.s.akhir = v; lsSet(LS, M.s); } if (!M.dimuat) muat(); else if (nama === 'mula') { bacaMeta().then(segar); if (Date.now() - M.tBaca > 60000) bacaAwan(); } }
    pantau(!!dalamApp);
    M.lindung = false; M.lindungEl = null; padamSerlah(); lukisBar();
  }
  /* Animasi masuk hanya dimainkan apabila halaman dibuka, bukan setiap kali halaman dilukis semula. */
  function show() { lukis(); const w = $('#mula .mula-wrap'); if (w) w.classList.add('masuk'); }
  const autoMula = () => M.s.auto !== false;
  /* Paparan kerja terakhir (bukan Halaman Mula): digunakan semasa aplikasi dimulakan apabila Halaman Mula tidak dibuka dahulu. */
  const paparanAkhir = () => M.s.akhir || 'papan';

  M.bar = document.createElement('div'); M.bar.id = 'mulaBar'; M.bar.className = 'mula-bar'; M.bar.hidden = true; M.bar.setAttribute('role', 'region'); M.bar.setAttribute('aria-label', 'Bar panduan langkah');
  document.body.appendChild(M.bar); M.bar.addEventListener('click', klikBar);
  window.addEventListener('beforeprint', sediaCetak); window.addEventListener('afterprint', lepasCetak); window.addEventListener('resize', ukurBar);
  const utama = $('#mula');
  if (utama) {
    utama.addEventListener('click', klikMula);
    utama.addEventListener('change', e => { if (e.target.matches('[data-mula-auto]')) { M.s.auto = e.target.checked; simpan(); toast(M.s.auto ? 'Halaman Mula dibuka setiap kali aplikasi dimulakan' : 'Aplikasi akan dibuka pada paparan terakhir'); } });
    utama.addEventListener('toggle', e => { const d = e.target; if (!d.matches || !d.matches('details.mula-l') || !M.buka) return; if (d.open) M.buka.add(d.dataset.ml); else M.buka.delete(d.dataset.ml); }, true);
  }

  return { show, paparan, autoMula, paparanAkhir, muat, pergi, mulakan, lihat, binaCetak, sediaCetak, lepasCetak, cetak, polos, LALUAN, state: M };
}
