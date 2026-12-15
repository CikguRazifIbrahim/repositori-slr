/* Bina Bab (v1.55.0; Bab 4 dan tesis rujukan sejak v1.56.0): antara muka tab "Bina Bab" dalam menu Tesis.
   Aliran kerja: (1) Prof Dr mengisi "Teras kajian" sekali sahaja; (2) bagi setiap bab, sistem memaparkan peta subtopik, sempadan
   setiap subtopik (fungsi, perkara yang masuk, perkara yang tidak masuk berserta tempatnya yang betul, dan tanda berhenti), peruntukan
   patah perkataan berbanding teks ASAL, serta rangka dan draf berslot; (3) draf dihantar ke RAM seksyen berkenaan untuk diolah.
   Prinsip: draf tidak pernah ditulis ke ASAL; sistem tidak mereka sitasi, statistik atau dapatan; tiada token digunakan.
   Simpanan: Teras disimpan sebagai satu rentetan JSON dalam meta/tulisan_bina (awan) dan rslr_tulisan_bina (peranti); salinan yang lebih
   baharu digunakan. Logik dan templat berada dalam mod/bina-data.js dan mod/bina-bab.js.
   Paparan dibahagi kepada zon borang (tidak dilukis semula ketika menaip, supaya fokus kekal) dan zon keluaran (#bnKeluar, dilukis semula
   selepas setiap perubahan). Isi kad hanya dibina apabila kad dibuka.
   Tesis rujukan (v1.56.0): set tesis rujukan ialah satu fail JSON yang diimport oleh Prof Dr. Set itu disimpan sebagai rentetan JSON dalam
   meta/tulisan_rujukan (awan) dan rslr_tulisan_rujukan (peranti) dan tidak dibundel dalam kod. Apabila set wujud, setiap kad memaparkan
   seksyen tesis rujukan yang setara, panjang penanda arasnya dan cara seksyen itu ditulis, dan had seksyen boleh mengikut panjang itu.
   Bab 4 dijana sebagai rangka pelaporan: setiap nilai keputusan ialah slot sehingga diisi dalam "Keputusan kajian". */
import { VERSI, ribu, awal, senaraiDan, K_KOSONG, PU_KOSONG, terasKosong, terasLalai, kemasTeras, PERANAN, model, jajaran, bajetBab, jumlahPeratus, STATUS_NAMA, JENIS_K, ELEMEN_K, ayatK, ujiKesatuan, JENIS_PENGANTARAAN, tipologiZhao, semakPerantara } from './bina-data.js';
import { BAB_BINA, NAMA_BAB, SETARA, susunBab, teksDraf, teksSempadan } from './bina-bab.js';
import { HAD_FAIL_SET, TARAF, kemasSet, ringkasSet, sebutTesis, msRuj, labelRuj, ukuranRuj, teksPanjang, rangkaTesis, bandingBab } from './bina-rujukan.js';
import { uraiRajah, svgRajah, svgKePng } from './pandu-blok.js';

export const TANDA_MULA = 'Draf Bina Bab:';
export const TANDA_TAMAT = 'Tamat draf Bina Bab';
const RX_SLOT_TEKS = /\[(ISI|RUJUKAN DIPERLUKAN): [^\]]*\]/g;
const UNIT = ['dimensi', 'bidang', 'komponen', 'domain', 'elemen', 'faktor'];
const KATA_MODEL = ['Model', 'Kerangka', 'Standard'];
const TAFSIR = ['rendah', 'sederhana', 'sederhana tinggi', 'tinggi', 'sangat tinggi'];

export function initBina(R, H) {
  const { $, esc, toast } = R;
  const KUNCI = 'meta/tulisan_bina', LS = 'rslr_tulisan_bina', LS_UI = 'rslr_tulisan_bina_ui';
  const KUNCI_RJ = 'meta/tulisan_rujukan', LS_RJ = 'rslr_tulisan_rujukan', HAD_SIMPAN_RJ = 900 * 1024;
  const uiLama = R.lsGet(LS_UI, null) || {};
  const B = { t: null, masa: 0, dimuat: false, bab: BAB_BINA.includes(uiLama.bab) ? uiLama.bab : 1, buka: new Set(), tAwan: null, tLukis: null, tunda: false, S: null, cari: '', pasang: false, borangKotor: false, status: '', rj: null, rjMasa: 0, rjSedia: false };
  const panel = () => $('#tulDraf');
  const ambil = (o, laluan) => laluan.split('.').reduce((x, k) => (x == null ? undefined : x[k]), o);
  function letak(o, laluan, v) { const ks = laluan.split('.'); let x = o; for (let i = 0; i < ks.length - 1; i++) { if (x[ks[i]] == null || typeof x[ks[i]] !== 'object') x[ks[i]] = {}; x = x[ks[i]]; } x[ks[ks.length - 1]] = v; }
  const hariIni = () => { try { return new Date().toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return new Date().toISOString().slice(0, 10); } };
  const tarikhFail = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

  /* ---------------- simpanan Teras ---------------- */
  function teras() {
    if (!B.t) {
      const l = R.lsGet(LS, null); let t = null; if (l && typeof l.teras === 'string') { try { t = JSON.parse(l.teras); } catch (e) { t = null; } }
      B.t = t ? kemasTeras(t) : terasLalai(); B.masa = t ? (l.masa || 0) : 0; if (!t) B.buka.add('teras');
    }
    return B.t;
  }
  async function muat() {
    teras(); rujukan(); const ambilAwan = async k => { try { return await R.db().get(k); } catch (e) { return null; } };
    const [awan, awanRj] = await Promise.all([ambilAwan(KUNCI), ambilAwan(KUNCI_RJ)]); let lukis = false;
    if (awan && typeof awan.teras === 'string' && (awan.masa || 0) > B.masa) {
      try { B.t = kemasTeras(JSON.parse(awan.teras)); B.masa = awan.masa || 0; R.lsSet(LS, { v: VERSI, teras: awan.teras, masa: B.masa }); B.buka.delete('teras'); lukis = true; }
      catch (e) { console.warn('bina: Teras dari awan tidak dapat dibaca', e); }
    }
    if (awanRj && (awanRj.masa || 0) > B.rjMasa) {
      const s = bacaSet(awanRj);
      if (s !== undefined) { B.rj = s; B.rjMasa = awanRj.masa || 0; R.lsSet(LS_RJ, { v: 1, set: awanRj.set, masa: B.rjMasa }); lukis = true; } else console.warn('bina: set tesis rujukan dari awan tidak dapat dibaca');
    }
    if (lukis && H.aktif()) render();
    B.dimuat = true; return B.t;
  }
  function setStatus(s) { B.status = s; const el = $('#bnStatus'); if (el) el.textContent = s; }
  function simpan(segera) {
    const t = teras(); B.masa = Date.now(); const rekod = { v: VERSI, teras: JSON.stringify(t), masa: B.masa }; R.lsSet(LS, rekod);
    clearTimeout(B.tAwan); setStatus('Menyimpan Teras');
    B.tAwan = setTimeout(async () => { let ok = true; try { await R.db().set(KUNCI, rekod, true); } catch (e) { ok = false; console.warn('bina: simpanan awan gagal', e); } setStatus(ok ? 'Teras disimpan ' + R.fmtTime(Date.now()) : 'Teras disimpan pada peranti ini sahaja (awan menolak)'); }, segera ? 0 : 1500);
  }

  /* ---------------- simpanan set tesis rujukan ---------------- */
  /* Set disimpan sebagai rentetan JSON bersama cap masa; salinan yang lebih baharu (awan atau peranti) digunakan. Rentetan kosong bermaksud
     set telah dibuang, supaya pembuangan itu sampai ke peranti lain. bacaSet memulangkan set, null (dibuang) atau undefined (tidak sah). */
  function bacaSet(rekod) {
    if (!rekod || typeof rekod.set !== 'string') return undefined; if (!rekod.set) return null;
    try { const r = kemasSet(JSON.parse(rekod.set)); return r.ok ? r.set : undefined; } catch (e) { return undefined; }
  }
  function rujukan() {
    if (!B.rjSedia) { B.rjSedia = true; const l = R.lsGet(LS_RJ, null); const s = bacaSet(l); if (s !== undefined) { B.rj = s; B.rjMasa = (l && l.masa) || 0; } }
    return B.rj;
  }
  async function simpanSet() {
    B.rjMasa = Date.now(); const rekod = { v: 1, set: B.rj ? JSON.stringify(B.rj) : '', masa: B.rjMasa };
    R.lsSet(LS_RJ, rekod); const peranti = ((R.lsGet(LS_RJ, null) || {}).masa || 0) === B.rjMasa;
    let awan = true; try { await R.db().set(KUNCI_RJ, rekod); } catch (e) { awan = false; console.warn('bina: set tesis rujukan tidak dapat disimpan di awan', e); }
    return { peranti, awan };
  }
  /* Import: fail dibaca pada peranti ini, bentuknya disahkan oleh kemasSet, dan hanya set yang sudah dikemas disimpan. Import kali pertama
     menghidupkan agihan had mengikut tesis rujukan; penggantian set tidak mengubah pilihan agihan yang sedia ada. */
  async function importSet(f) {
    if (!f) return false;
    if (f.size > HAD_FAIL_SET) { toast('Fail ini terlalu besar bagi set tesis rujukan (had 2 MB).', true); return false; }
    let mentah; try { mentah = JSON.parse(await f.text()); } catch (e) { toast('Fail ini tidak dapat dibaca sebagai JSON.', true); return false; }
    const r = kemasSet(mentah); if (!r.ok) { toast(r.sebab, true); return false; }
    if (new Blob([JSON.stringify(r.set)]).size > HAD_SIMPAN_RJ) { toast('Set ini terlalu besar untuk disimpan dalam akaun (had 900 KB).', true); return false; }
    const rs = ringkasSet(r.set); const baharu = !rujukan();
    if (!baharu) { const ok = await R.confirmBox('Ganti set tesis rujukan?', `Set semasa akan diganti dengan set daripada fail "${f.name || 'yang dipilih'}": ${rs.tesis} tesis dan ${rs.kunci} jenis subtopik yang dipadankan. Teras, had sendiri dan teks dalam buku nota tidak disentuh.`, 'Ganti', false); if (!ok) return false; }
    B.rj = r.set; B.rjSedia = true; const h = await simpanSet(); const t = teras(); if (baharu) t.bajet.agihan = 'rujukan'; B.buka.add('rujukan'); simpan(true); render();
    const nama = senaraiDan(Object.keys(r.set.tesis).map(id => r.set.tesis[id].sebut));
    const simpanan = h.awan ? (h.peranti ? '' : ' Storan peranti ini penuh, maka set dibaca dari awan setiap kali aplikasi dibuka.') : h.peranti ? ' Set disimpan pada peranti ini sahaja kerana awan menolak.' : ' Set tidak dapat disimpan, maka ia kekal sehingga halaman ini ditutup sahaja.';
    toast(`Set tesis rujukan diimport: ${nama}; ${rs.kunci} jenis subtopik dipadankan.${baharu ? ' Had seksyen kini mengikut panjang seksyen tesis rujukan.' : ''}${simpanan}`, !h.awan && !h.peranti);
    return true;
  }

  /* ---------------- data bab ---------------- */
  function nota(n) { const d = H.doc(n), nb = H.nombor(n); return H.senarai(n).map(id => { const s = d.seksyen[id] || {}; const k = nb[id] || {}; return { id, tajuk: s.tajuk || '', aras: k.aras || s.aras || 1, patah: s.patah || 0 }; }); }
  function susun() {
    const n = B.bab, t = teras(); const semua = nota(n); const S = susunBab(t, n, semua, rujukan()); const nb = H.nombor(n); const c = [0, 0, 0]; let prev = 0;
    S.kad.forEach(k => { if (k.id && nb[k.id]) { k.no = nb[k.id].no; return; } const a = Math.min(k.aras, prev + 1); c[a - 1]++; for (let i = a; i < 3; i++) c[i] = 0; k.no = n + '.' + c.slice(0, a).join('.'); prev = a; });
    S.tanpaTajuk = semua.filter(s => !(s.tajuk || '').trim()).length; B.S = S; return S;
  }
  const kunciKad = k => 'k:' + B.bab + ':' + (k.id || k.kunci);

  /* Calon sumber daripada repositori bagi seksyen sorotan dan perbincangan: rekod yang temanya atau kata kuncinya sepadan. */
  const kunciPu = v => String(v.kunci || '').toLowerCase().split(',').map(x => x.trim()).filter(x => x.length >= 3);
  const REL = { Tinggi: 0, 'Sederhana-Tinggi': 1, Sederhana: 2, Rendah: 3 };
  const urutRel = d => (REL[d.relevansi] != null ? REL[d.relevansi] : 4);
  const semuaRekod = () => (R.S && R.S.docs ? Array.from(R.S.docs.entries()) : []);
  const labelRekod = d => (d.penulis || 'Penulis belum diisi') + (d.tahun ? ' (' + d.tahun + ')' : '');
  function calonRekod(rk) {
    const docs = semuaRekod(); if (!rk || !docs.length) return [];
    const m = model(teras()); const pus = (rk.pu || []).map(id => m.cari(id)).filter(Boolean); if (!pus.length) return [];
    const kena = (d, v) => { if (v.tema && d.tema === v.tema) return true; const s = [d.tajuk, d.konstruk, d.objektif, d.subtopik].map(x => String(x || '')).join(' ').toLowerCase(); return kunciPu(v).some(q => s.includes(q)); };
    const lulus = d => { const bil = pus.filter(v => kena(d, v)).length; if (rk.perantara) return bil >= 2 && (!m.M || kena(d, m.M)); return rk.kedua ? bil === pus.length : bil >= 1; };
    return docs.filter(([, d]) => d && (d.penulis || d.tajuk) && lulus(d)).sort((a, b) => urutRel(a[1]) - urutRel(b[1]) || (parseInt(b[1].tahun, 10) || 0) - (parseInt(a[1].tahun, 10) || 0)).slice(0, 8).map(([id, d]) => ({ id, label: labelRekod(d), tajuk: d.tajuk || '' }));
  }

  /* ---------------- pembantu paparan ---------------- */
  const tanda = s => esc(s).replace(RX_SLOT_TEKS, (x, j) => `<mark class="bn-slot ${j === 'ISI' ? 'isi' : 'ruj'}">${x}</mark>`);
  const idMedan = laluan => 'bn_' + laluan.replace(/[^a-z0-9]/gi, '_');
  function medan(label, laluan, o) {
    o = o || {}; const v = ambil(teras(), laluan); const id = idMedan(laluan); const at = `id="${id}" data-bn-f="${esc(laluan)}"${o.lukis ? ' data-bn-lukis="1"' : ''}`; let inp;
    if (o.pilih) { const pil = o.pilih.slice(); const sv = String(v == null ? '' : v); if (!pil.some(([val]) => String(val) === sv)) pil.push([sv, sv]); inp = `<select ${at}>${pil.map(([val, lb]) => `<option value="${esc(val)}"${String(val) === sv ? ' selected' : ''}>${esc(lb)}</option>`).join('')}</select>`; }
    else if (o.senarai) inp = `<textarea ${at} data-bn-jenis="senarai" rows="${o.rows || 4}" placeholder="${esc(o.ph || '')}">${esc((Array.isArray(v) ? v : []).join('\n'))}</textarea>`;
    else inp = `<input ${at} type="${o.type || 'text'}"${o.type === 'number' ? ' data-bn-jenis="nombor"' : ''} value="${esc(v == null ? '' : v)}" placeholder="${esc(o.ph || '')}"${o.attrs ? ' ' + o.attrs : ''}${o.senaraiData ? ` list="${o.senaraiData}"` : ''}>`;
    return `<div class="field${o.lebar ? ' lebar' : ''}"><label for="${id}">${esc(label)}</label>${inp}${o.help ? `<span class="help">${esc(o.help)}</span>` : ''}</div>`;
  }
  const semak = (label, laluan, o) => `<label class="bn-semak"><input type="checkbox" data-bn-f="${esc(laluan)}" data-bn-jenis="semak"${o && o.lukis ? ' data-bn-lukis="1"' : ''}${ambil(teras(), laluan) ? ' checked' : ''}> <span>${esc(label)}</span></label>`;
  const blok = (kunci, tajuk, sub, isi) => `<details class="bn-blok" data-bn-d="${kunci}"${B.buka.has(kunci) ? ' open' : ''}><summary><b>${esc(tajuk)}</b><span>${esc(sub)}</span></summary><div class="bn-blok-isi">${isi}</div></details>`;
  function jadualHtml(j) { return `<div class="bn-jadual"><table><thead><tr>${j.kepala.map(x => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${j.baris.map(r => `<tr>${r.map(x => `<td>${tanda(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; }
  /* Meter peruntukan: isian menunjukkan teks ASAL berbanding had seksyen; trek ialah langkah lebih cerah daripada warna yang sama.
     Status sentiasa disertai label bertulis, maka warna bukan satu-satunya isyarat. */
  function meter(patah, bajet, status, besar) {
    const nisbah = bajet ? Math.min(1, patah / bajet) : 0; const peratus = bajet ? Math.round(patah / bajet * 100) : 0;
    return `<span class="bn-trek ${status}${besar ? ' besar' : ''}" role="img" aria-label="${ribu(patah)} daripada ${ribu(bajet)} patah" title="${ribu(patah)} daripada ${ribu(bajet)} patah (${peratus} peratus)"><i style="width:${(nisbah * 100).toFixed(1)}%"></i></span>`;
  }

  /* ---------------- borang Teras ---------------- */
  function htmlPu(v, i) {
    const a = 'pu.' + i + '.'; const tema = [['', 'Tiada']].concat((R.TEMA || []).map(x => [x, x]));
    return `<div class="bn-pu ${esc(v.peranan)}"><div class="bn-pu-h"><b>${esc(v.sing || 'Pemboleh ubah ' + (i + 1))}</b><span>${esc(PERANAN[v.peranan] || '')}</span><span class="spacer"></span><button class="btn btn-sm btn-danger" data-bn="pubuang" data-i="${i}">Buang</button></div>
      <div class="bn-grid">
        ${medan('Peranan dalam model', a + 'peranan', { pilih: Object.keys(PERANAN).map(k => [k, PERANAN[k]]), lukis: true })}
        ${medan('Nama penuh (huruf kecil)', a + 'nama', { ph: 'kepimpinan digital guru besar' })}
        ${medan('Nama ringkas bagi tajuk', a + 'ringkas', { ph: 'kepimpinan digital' })}
        ${medan('Singkatan', a + 'sing', { ph: 'KD' })}
        ${medan('Kerangka atau model asas pengukuran', a + 'kerangka', { ph: 'Kerangka DigCompEdu' })}
        ${medan('Sumber kerangka (pengarang, tahun)', a + 'sumber', { ph: 'Redecker, 2017' })}
        ${medan('Bilangan item', a + 'item', { ph: '37' })}
        ${medan('Siapa menilai', a + 'penilai', { ph: 'penilaian kendiri guru' })}
        ${medan('Unit pecahan konstruk', a + 'unit', { pilih: UNIT.map(x => [x, x]) })}
        ${medan('Kata tajuk dalam Bab 2', a + 'kataModel', { pilih: KATA_MODEL.map(x => [x, x]) })}
        ${medan('Tema rekod repositori', a + 'tema', { pilih: tema })}
        ${medan('Kata kunci padanan rekod (dipisah koma)', a + 'kunci', { ph: 'kompetensi digital, digital competence' })}
        ${medan('Senarai ' + (v.unit || 'dimensi') + ', satu sebaris', a + 'dimensi', { senarai: true, rows: 5, lebar: true, ph: 'Tulis label yang sama seperti dalam instrumen dan Bab 1' })}
        ${medan('Model atau kerangka yang disorot dalam Bab 2, satu sebaris', a + 'model', { senarai: true, rows: 4, lebar: true, ph: 'Contoh: Kerangka DigCompEdu (Redecker, 2017)', help: 'Dua atau lebih entri menghasilkan subtopik perbandingan. Entri yang sepadan dengan kerangka asas pengukuran dianggap kerangka pilihan.' })}
      </div></div>`;
  }
  function htmlTeori(x, i) {
    const a = 'teori.' + i + '.';
    return `<div class="bn-baris"><div class="bn-grid tiga">${medan('Nama teori', a + 'nama', { ph: 'Teori Kognitif Sosial' })}${medan('Pengasas dan tahun', a + 'sumber', { ph: 'Bandura, 1986' })}${medan('Laluan yang diterangkan teori ini', a + 'peranan', { ph: 'pengaruh kepimpinan terhadap kompetensi guru' })}</div><button class="btn btn-sm btn-danger" data-bn="teoribuang" data-i="${i}">Buang</button></div>`;
  }
  function modelHtml() {
    const t = teras(), m = model(t); if (!m.ok) return `<span class="bn-kurang">${esc(m.isu.join(' '))}</span>`;
    const r = jajaran(t); const h = r.filter(x => x.hipotesis).length; const nama = v => esc(v.sing || v.nama);
    const rantai = m.X.map(nama).join(', ') + (m.M ? ' &#8594; ' + nama(m.M) : '') + ' &#8594; ' + nama(m.Y);
    return `Model semasa: <b>${rantai}</b> · ${r.length} objektif dan soalan · ${h} hipotesis${m.isu.length ? ` · <span class="bn-kurang">${esc(m.isu.join(' '))}</span>` : ''}`;
  }
  function peratusHtml() {
    const t = teras(); const j = jumlahPeratus(t); const bab = [1, 2, 3, 4, 5].map(n => `Bab ${n}: ${ribu(bajetBab(t, n))}`).join(' · ');
    return `${bab} patah.${Math.round(j * 10) / 10 !== 100 ? ` <span class="bn-kurang">Jumlah peratus ialah ${Math.round(j * 10) / 10}, bukan 100.</span>` : ''}`;
  }
  function hadSemuaHtml() { const bil = Object.keys(teras().bajet.manual || {}).length; return bil ? `<div class="bn-acts"><button class="btn btn-sm" data-bn="hadbuang">Buang semua had sendiri (${bil})</button></div>` : ''; }
  function terasHtml() {
    const t = teras(); const kd = 'kaedah.';
    const amaranContoh = t.contoh ? `<div class="bn-amaran"><p><b>Teras ini diisi awal oleh sistem</b> daripada profil kajian dan subtopik proposal yang sedia ada dalam aplikasi. Semak setiap medan sebelum bergantung pada draf, terutamanya label perantara, sumber setiap kerangka dan angka kaedah. Medan yang dibiarkan kosong muncul sebagai slot dalam draf, bukan diteka.</p><button class="btn btn-sm" data-bn="sahcontoh">Saya sudah semak</button></div>` : '';
    const isi = `${amaranContoh}
      <p class="bn-model" id="bnModel">${modelHtml()}</p>
      <fieldset class="bn-set"><legend>Kajian dan konteks</legend><div class="bn-grid">
        ${medan('Tajuk kajian', 'tajuk', { lebar: true })}
        ${medan('Jenis institusi', 'institusi', { ph: 'sekolah rendah' })}
        ${medan('Lokasi kajian', 'negeri', { ph: 'Negeri Perak' })}
        ${medan('Responden', 'responden', { ph: 'guru' })}
        ${medan('Pemimpin institusi', 'pemimpin', { ph: 'guru besar' })}
        ${medan('Dasar utama yang berkaitan', 'dasar', { ph: 'Dasar Pendidikan Digital' })}
      </div></fieldset>
      <fieldset class="bn-set"><legend>Pemboleh ubah</legend>
        <p class="help">Model yang disokong: satu pemboleh ubah bersandar, satu atau lebih pemboleh ubah bebas dan paling banyak satu perantara. Label di sini digunakan di semua bab, maka label yang sama akan muncul dalam objektif, hipotesis, definisi operasional dan perbincangan.</p>
        ${t.pu.map(htmlPu).join('')}
        <div class="bn-acts"><button class="btn btn-sm" data-bn="putambah">Tambah pemboleh ubah</button></div>
      </fieldset>
      <fieldset class="bn-set"><legend>Perbandingan kumpulan</legend>
        ${semak('Kajian ini membandingkan dua kumpulan', 'kumpulan.ada', { lukis: true })}
        ${t.kumpulan.ada ? `<div class="bn-grid">${medan('Asas perbandingan', 'kumpulan.asas', { ph: 'lokasi sekolah' })}${medan('Kumpulan pertama', 'kumpulan.a', { ph: 'bandar' })}${medan('Kumpulan kedua', 'kumpulan.b', { ph: 'luar bandar' })}</div>${semak('Perbandingan ini diuji dengan hipotesis', 'kumpulan.hipotesis', { lukis: true })}` : ''}
      </fieldset>
      <fieldset class="bn-set"><legend>Teori dan konteks Bab 2</legend>
        ${t.teori.map(htmlTeori).join('') || '<p class="help">Belum ada teori. Tanpa teori, kerangka teoretikal dan penjelasan dapatan dalam Bab 5 dijana sebagai slot.</p>'}
        <div class="bn-acts"><button class="btn btn-sm" data-bn="teoritambah">Tambah teori</button></div>
        <div class="bn-grid">${medan('Subtopik konteks dalam Bab 2, satu sebaris', 'konteksBab2', { senarai: true, rows: 3, lebar: true, ph: 'Contoh: Transformasi Pendidikan Digital Negara' })}</div>
      </fieldset>
      <fieldset class="bn-set"><legend>Kaedah (Bab 3)</legend><div class="bn-grid">
        ${medan('Pendekatan kajian', kd + 'pendekatan', { ph: 'kuantitatif' })}
        ${medan('Reka bentuk', kd + 'reka', { ph: 'tinjauan keratan rentas' })}
        ${medan('Falsafah penyelidikan', kd + 'falsafah', { ph: 'pasca positivisme' })}
        ${medan('Bilangan populasi (N)', kd + 'N', { ph: 'bilangan guru dalam populasi' })}
        ${medan('Saiz sampel (n)', kd + 'n')}
        ${medan('Kaedah penentuan saiz sampel', kd + 'kaedahSaiz', { ph: 'jadual penentuan saiz sampel' })}
        ${medan('Teknik persampelan', kd + 'teknik', { ph: 'persampelan kelompok berstrata' })}
        ${medan('Asas strata', kd + 'strata', { ph: 'lokasi sekolah' })}
        ${medan('Skala pengukuran', kd + 'skala', { ph: 'skala kekerapan 1 hingga 10' })}
        ${medan('Bilangan pakar kesahan kandungan', kd + 'bilPakar')}
        ${medan('Nilai CVI keseluruhan', kd + 'cvi', { ph: '.92' })}
        ${medan('Bilangan responden kajian rintis', kd + 'rintisN')}
        ${medan('Nilai alpha kajian rintis', kd + 'alpha', { ph: 'antara .89 hingga .95' })}
        ${medan('Cara pentadbiran soal selidik', kd + 'tadbir', { ph: 'dalam talian' })}
        ${medan('Tempoh pengumpulan data', kd + 'tempoh', { ph: 'lapan minggu' })}
        ${medan('Pihak yang meluluskan kajian', kd + 'kelulusan')}
        ${medan('Perisian analisis', kd + 'perisian', { ph: 'IBM SPSS Amos' })}
        ${medan('Teknik pemodelan', kd + 'sem', { pilih: [['CB-SEM', 'CB-SEM (berasaskan kovarians)'], ['PLS-SEM', 'PLS-SEM (kuasa dua terkecil separa)'], ['', 'Lain atau belum ditetapkan']] })}
        ${medan('Bilangan sampel bootstrapping', kd + 'bootstrap', { ph: '5,000' })}
        ${medan('Selang keyakinan (peratus)', kd + 'ci', { ph: '95' })}
        ${medan('Tipologi pengantaraan', kd + 'tipologi', { ph: 'Zhao, Lynch dan Chen (2010)' })}
        ${medan('Kaedah perbandingan kumpulan', kd + 'analisisKumpulan', { ph: 'analisis pelbagai kumpulan' })}
        ${medan('Aras signifikan', kd + 'aras', { ph: '.05' })}
      </div><p class="help">Sumber kaedah dan nilai ambang tidak diisi di sini dengan sengaja: semuanya muncul sebagai slot rujukan supaya Prof Dr memetik sumber yang benar-benar dibaca.</p></fieldset>
      <fieldset class="bn-set"><legend>Gaya penulisan</legend><div class="bn-grid">
        ${medan('Rujukan diri', 'gaya.diri', { pilih: [['pengkaji', 'pengkaji'], ['penyelidik', 'penyelidik']] })}
        ${medan('Kata hubungan dalam objektif dan hipotesis', 'gaya.hubung', { pilih: [['pengaruh', 'pengaruh A terhadap B'], ['hubungan', 'hubungan antara A dengan B'], ['kesan', 'kesan A terhadap B']] })}
        ${medan('Bentuk hipotesis', 'gaya.hipotesis', { pilih: [['alternatif', 'Hipotesis alternatif (H1, H2)'], ['nol', 'Hipotesis nol (Ho1, Ho2)']] })}
      </div>
        ${semak('Soalan dan hipotesis ditulis dalam satu seksyen', 'gaya.gabungSoalan')}
        ${semak('Sertakan objektif deskriptif tentang tahap setiap pemboleh ubah', 'gaya.tahap', { lukis: true })}
      </fieldset>
      <fieldset class="bn-set"><legend>Peruntukan patah perkataan</legend><div class="bn-grid enam">
        ${medan('Jumlah tesis (patah)', 'bajet.jumlah', { type: 'number', attrs: 'min="1000" step="1000"' })}
        ${[1, 2, 3, 4, 5].map(n => medan('Bab ' + n + ' (peratus)', 'bajet.bab.' + n, { type: 'number', attrs: 'min="0" max="100" step="1"' })).join('')}
      </div>
        <p class="help" id="bnPeratus">${peratusHtml()}</p>
        <p class="help">Angka ini andaian kerja untuk memberikan sempadan panjang, bukan peraturan rasmi universiti. Ubah mengikut had tesis dan nasihat penyelia. Peruntukan bab diagihkan kepada seksyen mengikut wajaran am setiap seksyen atau, jika set tesis rujukan sudah diimport, mengikut panjang seksyen yang setara dalam tesis rujukan (pilihan itu berada dalam blok "Tesis rujukan"). Had sesuatu seksyen boleh ditetapkan sendiri di dalam kadnya.</p>
        <div id="bnHadSemua">${hadSemuaHtml()}</div>
      </fieldset>
      <div class="bn-acts hujung"><button class="btn btn-sm" data-bn="contoh" title="Gantikan Teras dengan contoh pra-isi kajian Prof Dr">Pulihkan contoh pra-isi</button><button class="btn btn-sm btn-danger" data-bn="kosong">Kosongkan Teras</button></div>`;
    return blok('teras', 'Teras kajian', 'Diisi sekali dan digunakan oleh semua bab: konteks, pemboleh ubah, teori, kaedah, gaya dan peruntukan patah perkataan.', isi);
  }

  /* ---------------- borang khusus bab ---------------- */
  function ujiHtml(u) {
    if (!u) return '';
    const baris = u.perlu.map(e => `<li><b>${esc(ELEMEN_K[e])}</b>: ${u.milik[e].length ? esc(u.milik[e].join('; ')) : '<span class="bn-kurang">belum dimiliki mana-mana kritikan</span>'}</li>`).join('');
    return `<div class="bn-uji ${u.lulus ? 'lulus' : 'belum'}"><div class="bn-uji-h"><b>Uji Kesatuan</b><span class="tag ${u.lulus ? 's-selesai' : 's-sedang'}"><span>${u.lulus ? 'lulus' : 'belum lulus'}</span></span><span class="help">${u.bil} kajian dalam matriks: ${u.empirikal} empirikal, ${u.ulasan} ulasan. Setiap elemen model mesti dimiliki sekurang-kurangnya satu kritikan.</span></div>${u.bil ? `<ul class="bn-milik">${baris}</ul>` : ''}${u.isu.length ? `<ul class="bn-isu">${u.isu.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>`;
  }
  function htmlK(r, i) {
    const a = 'jurang.k.' + i + '.'; const m = model(teras()); const el = Object.keys(ELEMEN_K).filter(e => e !== 'm' || m.M);
    return `<div class="bn-k"><div class="bn-grid">
        ${medan('Pengarang (bentuk sitasi naratif)', a + 'pengarang', { ph: 'Luthra et al.' })}
        ${medan('Tahun', a + 'tahun', { ph: '2025' })}
        ${medan('Jenis kritikan', a + 'jenis', { pilih: Object.keys(JENIS_K).map(k => [k, JENIS_K[k]]), lukis: true })}
        ${r.jenis === 'ULASAN' ? medan('Bilangan kajian yang diulas', a + 'n', { ph: '121' }) : ''}
        ${medan('Apa yang dikaji', a + 'dikaji', { lebar: true, ph: 'pengaruh budaya digital terhadap prestasi pensyarah' })}
        ${medan('Latar dan sampel', a + 'latar', { ph: 'institusi pengajian tinggi di India' })}
        ${r.jenis === 'ULASAN' ? '' : medan('Perkara yang ditinggalkan (pilihan)', a + 'tinggal', { ph: 'lalai mengikut jenis kritikan' })}
      </div>
      <div class="bn-elemen"><span>Elemen model yang ditinggalkan kajian ini:</span>${el.map(e => `<label class="bn-semak"><input type="checkbox" data-bn-elemen="${i}|${e}"${(r.elemen || []).includes(e) ? ' checked' : ''}> <span>${esc(ELEMEN_K[e])}</span></label>`).join('')}</div>
      <p class="bn-ayatk" data-bn-ayatk="${i}">${tanda(ayatK(teras(), r))}</p>
      <div class="bn-acts">${r.rid ? `<button class="btn btn-sm" data-bukarekod="${esc(r.rid)}">Buka rekod</button>` : ''}<button class="btn btn-sm btn-danger" data-bn="kbuang" data-i="${i}">Buang kajian ini</button></div></div>`;
  }
  function borangJurang() {
    const t = teras(); const j = 'jurang.';
    const isi = `<p class="help">Frasa di bawah mengisi ayat wilayah dalam draf Pernyataan Masalah. Setiap ayat wilayah masih memerlukan dua sumber, yang ditanda sebagai slot rujukan dalam draf.</p>
      <div class="bn-grid">
        ${medan('Frasa pembuka wilayah (W1)', j + 'pembuka', { ph: 'Dalam persekitaran yang semakin digital' })}
        ${medan('Fungsi yang disokong (W1)', j + 'fungsi', { ph: 'pengajaran dan pembelajaran' })}
        ${medan('Hasil pertama (W2)', j + 'hasil1')}
        ${medan('Hasil kedua (W2)', j + 'hasil2')}
        ${medan('Mekanisme pertama (W3)', j + 'mek1')}
        ${medan('Mekanisme kedua (W3)', j + 'mek2')}
        ${medan('Mekanisme ketiga (W3)', j + 'mek3')}
        ${medan('Keluarga hasil (W4)', j + 'keluarga', { ph: 'hasil kerja warga organisasi' })}
        ${medan('Fenomena yang hendak difahami (T2)', j + 'fenomena', { lebar: true })}
      </div>
      <h4>Matriks Ketinggalan</h4>
      <p class="help">Setiap kajian yang dikritik berkongsi sekurang-kurangnya satu elemen dengan model kajian ini dan meninggalkan sekurang-kurangnya satu. Minimum: empat kajian empirikal dan satu ulasan. Sahkan perkara yang ditinggalkan daripada abstrak atau kaedah kajian itu, bukan daripada tajuknya. Sistem hanya menyusun ayat; isinya datang daripada bacaan Prof Dr.</p>
      ${(t.jurang.k || []).map(htmlK).join('') || '<p class="help">Belum ada kajian dalam matriks. Draf Pernyataan Masalah memaparkan contoh formula bagi setiap jenis kritikan sehingga matriks diisi.</p>'}
      <div class="bn-acts"><button class="btn btn-sm" data-bn="ktambah">Tambah kajian</button><input id="bnCariRekod" class="bn-cari" type="search" placeholder="Atau cari rekod repositori: pengarang, tahun atau tajuk" autocomplete="off" value="${esc(B.cari)}"></div>
      <div id="bnCariHasil" class="bn-cari-hasil"></div>
      <div id="bnUji">${ujiHtml(ujiKesatuan(t))}</div>`;
    return blok('jurang', 'Bahan Pernyataan Masalah', 'Frasa ayat wilayah dan Matriks Ketinggalan, iaitu kajian yang dikritik kerana meninggalkan satu elemen model.', isi);
  }
  function zhaoTeks(xId) {
    const dp = ((teras().dapatan || {}).perantara || {})[xId] || {}; const z = tipologiZhao(dp);
    const baris = jajaran(teras()).find(r => r.jenis === 'perantara' && r.dari.id === xId); const amaran = semakPerantara(teras(), baris).map(x => ' ' + x).join('');
    if (!z.lengkap) return 'Jenis pengantaraan belum dapat ditentukan. Isi selang keyakinan kesan tidak langsung (atau kesignifikanannya) dan kesignifikanan kesan langsung.' + amaran;
    return 'Jenis pengantaraan mengikut logik Zhao, Lynch dan Chen (2010): ' + JENIS_PENGANTARAAN[z.jenis] + '.' + (z.tandaTidakPasti ? ' Arah salah satu kesan belum diisi, maka sistem menganggap kedua-duanya searah.' : '') + amaran;
  }
  function borangDapatan() {
    const t = teras(), m = model(t); if (!m.ok) return '';
    const rows = jajaran(t); const lg = rows.filter(r => r.jenis === 'langsung'), pr = rows.filter(r => r.jenis === 'perantara'); const ya = [['', 'Belum diisi'], ['ya', 'Ya, signifikan'], ['tidak', 'Tidak signifikan']];
    /* nilai yang disimpan kekal 'disokong' atau 'tidak' (relatif kepada laluan yang signifikan); hanya labelnya mengikut bentuk hipotesis */
    const nolH = (t.gaya || {}).hipotesis === 'nol';
    const kepH = [['', 'Belum diisi'], ['disokong', nolH ? 'Signifikan (hipotesis nol ditolak)' : 'Disokong'], ['tidak', nolH ? 'Tidak signifikan (hipotesis nol gagal ditolak)' : 'Tidak disokong']];
    const tahap = (t.gaya || {}).tahap !== false ? `<h4>Tahap pemboleh ubah</h4>${m.X.concat([m.M, m.Y]).filter(Boolean).map(v => `<div class="bn-baris"><b class="bn-baris-l">${esc(v.sing || v.nama)}</b><div class="bn-grid tiga">${medan('Min', 'dapatan.tahap.' + v.id + '.min', { ph: '7.84' })}${medan('Sisihan piawai', 'dapatan.tahap.' + v.id + '.sp', { ph: '1.12' })}${medan('Tafsiran tahap', 'dapatan.tahap.' + v.id + '.tafsir', { ph: 'tinggi', senaraiData: 'bnTafsir' })}</div></div>`).join('')}<datalist id="bnTafsir">${TAFSIR.map(x => `<option value="${x}"></option>`).join('')}</datalist>` : '';
    const laluan = lg.length ? `<h4>Hipotesis laluan langsung</h4>${lg.map(r => `<div class="bn-baris"><b class="bn-baris-l">${esc(r.label)}: ${esc((r.dari.sing || r.dari.nama) + ' ke ' + (r.ke.sing || r.ke.nama))}</b><div class="bn-grid tiga">${medan('Keputusan', 'dapatan.laluan.' + r.k + '.status', { pilih: kepH })}${medan('Pekali laluan piawai', 'dapatan.laluan.' + r.k + '.beta', { ph: '.45' })}${medan('Nilai p', 'dapatan.laluan.' + r.k + '.p', { ph: '< .001' })}</div></div>`).join('')}` : '';
    const antara = pr.length ? `<h4>Hipotesis pengantaraan</h4>${pr.map(r => { const a = 'dapatan.perantara.' + r.dari.id + '.'; const kH1 = r.dari.id + '>' + r.ke.id; const h1 = lg.find(x => x.k === kH1);
      return `<div class="bn-baris"><b class="bn-baris-l">${esc(r.label)}: ${esc((r.dari.sing || r.dari.nama) + ' ke ' + (r.ke.sing || r.ke.nama) + ' melalui ' + (r.melalui.sing || r.melalui.nama))}</b><div class="bn-grid tiga">${medan('Kesan tidak langsung', a + 'ind', { ph: '.31' })}${medan('Had bawah selang keyakinan', a + 'll', { ph: '.25' })}${medan('Had atas selang keyakinan', a + 'ul', { ph: '.44' })}${medan('Kesan tidak langsung signifikan? (jika selang tidak diisi)', a + 'indSig', { pilih: ya })}${medan('Kesan langsung signifikan?', a + 'langsungSig', { pilih: ya })}${medan('Pekali kesan langsung', a + 'langsungBeta', { ph: '.18' })}</div><p class="bn-zhao" data-bn-zhao="${esc(r.dari.id)}">${esc(zhaoTeks(r.dari.id))}</p>${h1 ? `<div class="bn-acts"><button class="btn btn-sm" data-bn="salinh1" data-x="${esc(r.dari.id)}" data-k="${esc(kH1)}" title="Sesuai apabila ${esc(h1.label)} dianggar dalam model yang sama dengan perantara">Guna keputusan ${esc(h1.label)} sebagai kesan langsung</button></div>` : ''}</div>`; }).join('')}` : '';
    const kump = (t.kumpulan || {}).ada ? `<h4>Perbandingan kumpulan</h4><div class="bn-grid tiga">${medan('Perbezaan berdasarkan ' + (t.kumpulan.asas || 'kumpulan'), 'dapatan.kumpulan.status', { pilih: [['', 'Belum diisi'], ['ada', 'Ada perbezaan yang signifikan'], ['tiada', 'Tiada perbezaan yang signifikan']] })}</div>` : '';
    const isi = `<p class="help">Isi keputusan sebenar daripada output analisis. Keputusan ini diisi sekali dan digunakan oleh dua bab: rangka pelaporan Bab 4 memetik angkanya, manakala draf perbincangan Bab 5 menyesuaikan ayatnya dengan keputusan itu, iaitu keputusan setiap hipotesis, arah pekali dan jenis pengantaraan. Medan yang kosong kekal sebagai slot; sistem tidak meneka dapatan.</p>${tahap}${laluan}${antara}${kump}`;
    return blok('dapatan', 'Keputusan kajian', 'Keputusan analisis yang diisi sekali, digunakan oleh rangka pelaporan Bab 4 dan draf perbincangan Bab 5.', isi);
  }
  const borangBab = () => (B.bab === 1 ? borangJurang() : B.bab === 4 || B.bab === 5 ? borangDapatan() : '');

  /* ---------------- tesis rujukan ---------------- */
  const pc1 = v => (Math.round(v * 10) / 10).toFixed(1);
  const namaTaraf = tf => TARAF[tf].nama.toLowerCase();
  const rujHtml = (T, r) => { const ms = msRuj(r), uk = ukuranRuj(r); return `<li><b>${esc(labelRuj(T, r))}</b>${ms ? `<span>${esc(ms)}</span>` : ''}${uk ? `<span>${esc(uk)}</span>` : ''}${r.nota ? `<span>${esc(r.nota)}</span>` : ''}</li>`; };
  const butirSenarai = a => `<ul class="bn-rj-senarai">${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  /* Blok "Tesis rujukan": tesis dan peranannya, bandingan bahagian bab, arah rujukan dan liputan bab semasa, pilihan agihan had, rangka
     setiap tesis bagi bab semasa, dan had ukuran. Dilukis bersama zon keluaran kerana liputan bergantung pada peta bab semasa. */
  function rujukanHtml(S) {
    const set = rujukan(), t = teras(), n = B.bab;
    if (!set) return blok('rujukan', 'Tesis rujukan', 'Belum diimport. Tesis rujukan menjadi penanda aras panjang, susunan dan cara penulisan setiap subtopik.',
      `<p class="help">Tesis rujukan ialah tesis yang Prof Dr tetapkan sebagai penanda aras penulisan. Apabila set tesis rujukan diimport, setiap subtopik dalam Bina Bab dipadankan dengan seksyen yang setara dalam tesis itu: muka surat, panjang, bilangan perenggan, jadual dan sitasinya, serta cara seksyen itu ditulis. Dengan itu, sempadan setiap subtopik bersandar pada tesis yang sudah siap ditulis, bukan pada wajaran am sahaja.</p><p class="help">Set itu ialah satu fail JSON yang disimpan dalam akaun Prof Dr sahaja. Fail itu tidak menjadi sebahagian daripada kod aplikasi kerana tesis rujukan ialah karya pihak ketiga.</p><div class="bn-acts"><button class="btn btn-sm btn-primary" data-bn="rjimport">Import set tesis rujukan (.json)</button></div>`);
    const T = set.tesis, ids = Object.keys(T), rs = ringkasSet(set); const rujMod = t.bajet.agihan === 'rujukan'; const lima = [1, 2, 3, 4, 5];
    const senarai = ids.map(id => { const x = T[id]; const butir = [['Peranan', x.peranan], ['Model kajian', x.model], ['Sampel', x.sampel], ['Prosa lima bab', x.jumlah ? 'kira-kira ' + ribu(x.jumlah) + ' patah perkataan' : ''], ['Fail', x.fail]].filter(([, v]) => v);
      return `<div class="bn-rj-tesis"><div class="bn-rj-tesis-h"><b>${esc(x.sebut)}</b><span>${esc([x.pengarang, x.peringkat, x.institusi].filter(Boolean).join(' · '))}</span></div>${x.tajuk ? `<p class="bn-rj-tajuk">${esc(x.tajuk)}</p>` : ''}<dl>${butir.map(([l, v]) => `<dt>${l}</dt><dd>${esc(v)}</dd>`).join('')}</dl></div>`; }).join('');
    const bb = bandingBab(set, t.bajet); const syor = set.peratusBab; const sama = !!syor && bb.every(r => r.teras === r.syor);
    const selTesis = c => (c.pc ? `<b>${pc1(c.pc)}</b><span>${ribu(c.p)} patah · m.s. ${c.ms} hingga ${c.mt}</span>` : '<span>tiada</span>');
    const selTeras = r => { const bz = r.purata ? Math.round((r.teras - r.purata) * 10) / 10 : 0; return `<b>${pc1(r.teras)}</b><span>${ribu(r.terasPatah)} patah</span>${Math.abs(bz) >= 3 ? `<em>${bz > 0 ? 'lebih' : 'kurang'} ${pc1(Math.abs(bz))} mata peratus berbanding purata</em>` : ''}`; };
    const jadualBab = `<h4>Bahagian setiap bab daripada prosa tesis</h4><p class="help">Angka tebal ialah peratus prosa lima bab. Teks dalam jadual, kapsyen, senarai rujukan dan lampiran tidak dikira. Baris yang ditandakan ialah bab yang sedang dibuka.</p><div class="bn-jadual"><table class="bn-rj-jadual"><thead><tr><th>Bab</th>${ids.map(id => `<th>${esc(T[id].sebut)}</th>`).join('')}<th>Purata</th><th>Teras semasa</th></tr></thead><tbody>${bb.map(r => `<tr${r.n === n ? ' class="kini"' : ''}><th scope="row">Bab ${r.n}${r.n === n ? '<span>sedang dibuka</span>' : ''}</th>${r.sel.map(c => `<td>${selTesis(c)}</td>`).join('')}<td>${r.purata ? `<b>${pc1(r.purata)}</b><span>julat ${pc1(r.min)} hingga ${pc1(r.maks)}</span>` : '<span>tiada</span>'}</td><td>${selTeras(r)}</td></tr>`).join('')}</tbody></table></div>`;
    const syorTeks = syor ? lima.map(x => syor[x]).join(', ') : '';
    const petaBtn = !syor ? '' : sama ? `<p class="help">Peratus bab dalam Teras sudah sama dengan purata tesis rujukan (${syorTeks}).</p>` : `<div class="bn-acts"><button class="btn btn-sm" data-bn="rjpeta">Guna agihan bab tesis rujukan (${syorTeks})</button><span class="help">Menggantikan peratus bab dalam Teras dengan purata tesis rujukan yang dibundarkan. Langkah ini tidak dibuat secara automatik.</span></div>`;
    const ar = set.arah[n]; const arah = ar ? `<h4>Arah rujukan Bab ${n}: ${esc(namaTaraf(ar.taraf))}${ar.tesis.length ? ', ' + esc(senaraiDan(ar.tesis.map(id => sebutTesis(T, id)))) : ''}</h4>${ar.nota.length ? butirSenarai(ar.nota) : ''}` : '';
    let liput = '';
    if (S && S.ring.rj) {
      const rr = S.ring.rj, l = rr.liputan; const nis = rr.aktif && rr.skala > 0 ? rr.skala : rr.jumlah ? S.ring.bajet / rr.jumlah : 0;
      const bhg = [[l.utama, 'berpandukan rujukan utama'], [l.bandingan, 'berpandukan bandingan'], [l.analog, 'berpandukan analog struktur'], [l.tiada, 'tiada penanda aras'], [l.tanpa, 'tiada padanan dalam set']].filter(([b]) => b).map(([b, nm]) => b + ' ' + nm);
      const cara = !rr.aktif ? 'Had setiap seksyen kini mengikut wajaran am. Panjang penanda aras dipaparkan dalam setiap kad sebagai bandingan.' : rr.skala > 0 ? `Had setiap seksyen ialah panjang penanda arasnya yang didarab ${rr.skala.toFixed(2)} dan dibundarkan kepada sepuluh patah yang terdekat, supaya jumlah had sepadan dengan peruntukan bab. Seksyen tanpa penanda aras mengekalkan wajaran amnya.` : 'Had seksyen mengikut panjang tesis rujukan, tetapi semua seksyen yang berpenanda aras dalam bab ini sedang memakai had sendiri.';
      const jauh = nis >= 1.25 ? `Peruntukan Bab ${n} dalam Teras jauh melebihi panjang bab ini dalam tesis rujukan, maka had seksyen lebih longgar daripada tesis rujukan.` : nis > 0 && nis <= 0.8 ? `Peruntukan Bab ${n} dalam Teras lebih kecil daripada panjang bab ini dalam tesis rujukan, maka had seksyen lebih ketat daripada tesis rujukan.` : '';
      liput = `<h4>Liputan Bab ${n}</h4><p class="bn-rj-liput">Daripada ${S.kad.length} seksyen Bab ${n}, ${esc(senaraiDan(bhg))}. Sebanyak ${l.berangka} seksyen mempunyai panjang penanda aras, berjumlah kira-kira ${ribu(rr.jumlah)} patah perkataan; peruntukan Bab ${n} dalam Teras ialah ${ribu(S.ring.bajet)} patah.</p><p class="bn-rj-liput">${cara}</p>${jauh ? `<p class="bn-rj-liput bn-rj-amaran">${jauh} Semak peratus Bab ${n} dalam jadual di atas.</p>` : ''}`;
    }
    const agih = `<h4>Agihan had seksyen</h4><div class="bn-rj-agih">${medan('Had setiap seksyen ditetapkan', 'bajet.agihan', { pilih: [['rujukan', 'mengikut panjang seksyen tesis rujukan'], ['wajaran', 'mengikut wajaran am setiap seksyen']], lukis: true, help: 'Dalam kedua-dua pilihan, jumlah had seksyen sepadan dengan peruntukan bab dalam Teras, dan had sendiri pada mana-mana kad tetap diutamakan.' })}</div>`;
    const rangka = ids.map(id => { const sk = rangkaTesis(set, id, n); if (!sk.length) return ''; const b = (T[id].bab || {})[n] || {}; const kunci = 'rj:' + id + ':' + n;
      return `<details class="bn-rj-rangka" data-bn-d="${esc(kunci)}"${B.buka.has(kunci) ? ' open' : ''}><summary><b>${esc(T[id].sebut)}</b><span>${sk.length} seksyen · kira-kira ${ribu(b.p || 0)} patah perkataan${b.ms ? ' · m.s. ' + b.ms + ' hingga ' + b.mt : ''}${T[id].msAnggar ? ' (muka surat akhir setiap seksyen ialah anggaran)' : ''}</span></summary><div class="bn-jadual"><table><thead><tr><th>Seksyen</th><th>Tajuk</th><th>Muka surat</th><th>Patah perkataan</th><th>Perenggan</th><th>Jadual</th><th>Rajah</th><th>Kelompok sitasi</th></tr></thead><tbody>${sk.map(q => `<tr><td>${esc(q.no)}</td><td class="t${q.a}">${esc(q.t)}</td><td>${q.ms ? q.ms + (q.mt && q.mt !== q.ms ? ' hingga ' + q.mt : '') : ''}</td><td>${ribu(q.p)}${q.ps != null ? `<span class="bn-rj-kecil">pembuka ${ribu(q.ps)}</span>` : ''}${q.x ? '<span class="bn-rj-kecil">anggaran</span>' : ''}</td><td>${q.g}</td><td>${q.j || ''}</td><td>${q.r || ''}</td><td>${q.s || ''}</td></tr>`).join('')}</tbody></table></div></details>`; }).join('');
    const catatan = set.catatan.length ? `<details class="bn-rj-rangka" data-bn-d="rj:catatan"${B.buka.has('rj:catatan') ? ' open' : ''}><summary><b>Had ukuran</b><span>${set.catatan.length} catatan tentang cara angka dalam set ini diperoleh</span></summary><div class="bn-rj-catatan">${butirSenarai(set.catatan)}</div></details>` : '';
    const isi = `<p class="help">Setiap kad subtopik di bawah memaparkan panel "Tesis rujukan": seksyen yang setara, muka suratnya, ukurannya dan cara seksyen itu ditulis. Tesis rujukan memberikan panjang, susunan dan pola; gaya ayat tetap mengikut peraturan penulisan Prof Dr.</p>
      ${senarai}${jadualBab}${petaBtn}${arah}${liput}${agih}
      ${rangka ? `<h4>Rangka Bab ${n} dalam tesis rujukan</h4><p class="help">Senarai seksyen bab ini dalam setiap tesis rujukan, mengikut urutan asal. Angka patah perkataan bagi seksyen induk merangkumi subseksyennya.</p>${rangka}` : ''}${catatan}
      <div class="bn-acts hujung"><button class="btn btn-sm" data-bn="rjimport">Ganti set (import fail baharu)</button><button class="btn btn-sm btn-danger" data-bn="rjbuang">Buang set tesis rujukan</button></div>`;
    return blok('rujukan', 'Tesis rujukan', `${rs.tesis} tesis: ${senaraiDan(ids.map(id => T[id].sebut))}. ${rs.kunci} jenis subtopik dipadankan. Had seksyen ${rujMod ? 'mengikut panjang seksyen tesis rujukan' : 'mengikut wajaran am'}.`, isi);
  }
  /* Panel "Tesis rujukan" di dalam kad: taraf padanan (sentiasa berlabel), seksyen yang setara dan ukurannya, panjang penanda aras
     berbanding had seksyen, pola dan sempadan tesis rujukan, serta perbezaan daripada sempadan am. */
  function panelRujukan(k, i) {
    if (!rujukan()) return '';
    const kepala = (tf, label, hurai) => `<div class="bn-rj-h"><h4>Tesis rujukan</h4><span class="tag bn-rj-t ${tf}"><span>${esc(label)}</span></span><span class="help">${esc(hurai)}</span></div>`;
    const rj = k.rj; if (!rj) return `<div class="bn-rj tiada">${kepala('tiada', 'tiada padanan', k.luar ? 'Seksyen ini berada di luar peta bab, maka tiada seksyen tesis rujukan yang dipadankan dengannya.' : 'Set tesis rujukan tidak mempunyai padanan bagi seksyen ini.')}</div>`;
    const pd = rj.pd, T = rj.tesis, tf = TARAF[pd.taraf]; const t = teras(); const rujMod = t.bajet.agihan === 'rujukan'; const manual = (t.bajet.manual || {})[k.kunciBajet];
    let h = `<div class="bn-rj ${pd.taraf}">${kepala(pd.taraf, tf.nama.toLowerCase(), tf.hurai)}`;
    if (pd.ruj.length) h += `<ul class="bn-rj-ruj">${pd.ruj.map(r => rujHtml(T, r)).join('')}</ul>`;
    if (rj.panjang) {
      const had = k.bajetManual ? 'had sendiri' : rujMod ? 'panjang penanda aras yang diskalakan kepada peruntukan bab' : 'mengikut wajaran am';
      const asal = k.patah > 0 ? ` Teks ASAL kini ${ribu(k.patah)} patah, iaitu ${Math.round(k.patah / rj.panjang * 100)} peratus daripada panjang penanda aras.` : '';
      h += `<p class="bn-rj-pj"><b>Panjang penanda aras</b>${esc(awal(teksPanjang(rj)))}.${pd.panjangNota ? ' ' + esc(pd.panjangNota) : ''} Had seksyen ini ialah ${ribu(k.bajet)} patah (${had}).${asal}</p>`;
    }
    if (pd.pola.length) h += `<div class="bn-rj-bhg"><h5>Cara tesis rujukan menulis seksyen ini</h5>${butirSenarai(pd.pola)}</div>`;
    if (pd.sempadan.length) h += `<div class="bn-rj-bhg"><h5>Sempadan yang dipatuhi tesis rujukan</h5>${butirSenarai(pd.sempadan)}</div>`;
    if (pd.beza) h += `<p class="bn-rj-beza"><b>Berbeza daripada sempadan am</b>${esc(pd.beza)}</p>`;
    if (pd.nota) h += `<p class="bn-rj-nota"><b>Catatan rujukan</b>${esc(pd.nota)}</p>`;
    if (pd.banding.length) h += `<div class="bn-rj-bhg"><h5>Bandingan</h5><ul class="bn-rj-ruj">${pd.banding.map(r => rujHtml(T, r)).join('')}</ul></div>`;
    if (rj.panjang) h += `<div class="bn-acts">${manual === rj.panjang ? '<span class="help">Had sendiri seksyen ini sudah sama dengan panjang penanda aras.</span>' : `<button class="btn btn-sm" data-bn="rjhad" data-i="${i}" title="Menetapkan had sendiri seksyen ini kepada ${ribu(rj.panjang)} patah, tanpa diskalakan">Guna panjang tesis rujukan sebagai had seksyen ini</button>`}</div>`;
    return h + '</div>';
  }

  /* ---------------- zon keluaran ---------------- */
  function jajaranHtml(t) {
    const rows = jajaran(t); if (!rows.length) return ''; const catatan = rows.filter(r => r.nota).map(r => r.nota);
    const isi = `<div class="bn-jadual"><table><thead><tr><th>Bil.</th><th>Objektif</th><th>Soalan kajian</th><th>Hipotesis</th><th>Analisis</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r.no}</td><td>${tanda(r.objektif)}</td><td>${tanda(r.soalan)}</td><td>${r.hipotesis ? `<b>${esc(r.label)}</b> ${tanda(r.hipotesis)}` : '<span class="help">Tiada (deskriptif)</span>'}</td><td>${tanda(r.analisis)}</td></tr>`).join('')}</tbody></table></div>${catatan.map(x => `<p class="bn-catatan">${esc(x)}</p>`).join('')}<div class="bn-acts"><button class="btn btn-sm" data-bn="salinjajaran">Salin jadual</button></div>`;
    return blok('jajaran', 'Jajaran kajian', `${rows.length} baris: setiap objektif mempunyai satu soalan, satu hipotesis (jika inferensi) dan satu analisis. Jadual ini menjadi tulang belakang Bab 1, Bab 3, Bab 4 dan Bab 5.`, isi);
  }
  function ringkasanHtml(S) {
    const r = S.ring, n = S.n, t = teras(); const pct = (t.bajet.bab || {})[n]; const stBab = r.status;
    const tile = (label, nilai, kecil, extra) => `<div class="bn-tile"><span class="l">${label}</span><b class="v">${nilai}</b>${extra || ''}${kecil ? `<span class="k">${kecil}</span>` : ''}</div>`;
    const mesej = [];
    if (!r.dariNota) mesej.push(`<li>Bab ${n} belum mempunyai seksyen bertajuk dalam buku nota. Peta di bawah dijana daripada Teras; cipta seksyennya supaya draf boleh dihantar ke RAM dan peruntukan boleh dibandingkan dengan teks ASAL. <button class="btn btn-sm btn-primary" data-bn="cipta">Cipta ${S.kanon.length} seksyen</button></li>`);
    if (S.tiada.length) mesej.push(`<li>Subtopik yang dijangka oleh peta bab tetapi belum ada dalam buku nota (${S.tiada.length}): ${S.tiada.map(e => `<span class="bn-tiada${e.wajib ? '' : ' pilihan'}">${esc(e.tajuk)}${e.wajib ? '' : ' (disyorkan)'}</span>`).join('')} <button class="btn btn-sm" data-bn="cipta">Cipta seksyen yang tiada</button></li>`);
    if (r.luar) mesej.push(`<li>${r.luar} seksyen berada di luar peta bab. Bagi setiap satunya, tentukan soalan kajian atau pemboleh ubah yang dilayaninya; jika tiada, gabungkan ke dalam seksyen induk atau gugurkan.</li>`);
    (S.label || []).forEach(x => mesej.push(`<li>Label konstruk tidak seragam: "${esc(x.penuh)}" digunakan dalam ${x.bilPenuh} tajuk, manakala "${esc(x.ringkas)}" digunakan dalam ${x.bilRingkas} tajuk (contoh: ${esc(x.contoh.join('; '))}). Pilih satu label dan gunakannya di semua bab.</li>`));
    if (S.tanpaTajuk) mesej.push(`<li>${S.tanpaTajuk} seksyen tanpa tajuk tidak dikelaskan. Beri tajuk supaya sempadannya dapat ditetapkan.</li>`);
    const bolehRam = S.kad.some(k => k.id && k.p.gerakan.length);
    const rr = r.rj; const rjBaris = rr ? `<p class="bn-rj-ring"><b>Tesis rujukan:</b> ${rr.liputan.berangka} daripada ${S.kad.length} seksyen mempunyai panjang penanda aras, berjumlah kira-kira ${ribu(rr.jumlah)} patah perkataan. ${!rr.aktif ? 'Had seksyen mengikut wajaran am.' : rr.skala > 0 ? `Had seksyen ialah panjang itu yang didarab ${rr.skala.toFixed(2)} supaya sepadan dengan peruntukan bab.` : 'Had seksyen mengikut panjang tesis rujukan.'} Butirannya berada dalam blok "Tesis rujukan" di atas dan dalam setiap kad.</p>` : '';
    return `<section class="bn-ringkas"><div class="bn-ringkas-h"><h3>Bab ${n}: ${esc(NAMA_BAB[n])}</h3><span class="help">${r.dariNota ? 'Kad di bawah mengikut seksyen sebenar dalam buku nota bab ini.' : 'Kad di bawah mengikut peta yang dijana daripada Teras.'}</span></div>
      <div class="bn-tiles">
        ${tile('Peruntukan bab', ribu(r.bajet) + ' patah', `${pct} peratus daripada ${ribu(t.bajet.jumlah)} patah`)}
        ${tile('Sudah ditulis dalam ASAL', ribu(r.patah) + ' patah', STATUS_NAMA[stBab], meter(r.patah, r.bajet, stBab, true))}
        ${tile('Seksyen', String(r.seksyen), `${r.dalam} dalam sempadan · ${r.bawah} masih ada ruang · ${r.lebih} melebihi sempadan · ${r.kosong} belum ditulis`)}
        ${tile('Di luar peta', String(r.luar), 'seksyen yang tidak dikenali oleh peta bab')}
        ${tile('Slot dalam draf', String(r.slot), 'perkara yang perlu diisi atau disahkan')}
      </div>
      ${rjBaris}${mesej.length ? `<ul class="bn-mesej">${mesej.join('')}</ul>` : ''}
      <div class="bn-acts"><button class="btn btn-primary btn-sm" data-bn="ramsemua"${bolehRam ? '' : ' disabled'} title="Tambah draf setiap seksyen ke RAM seksyen itu. ASAL tidak disentuh.">Hantar semua draf ke RAM</button><button class="btn btn-sm" data-bn="turun">Muat turun panduan bab (.txt)</button><button class="btn btn-sm" data-bn="salinpeta">Salin peta bab</button><span class="spacer"></span><button class="btn btn-sm" data-bn="bukasemua">Buka semua kad</button><button class="btn btn-sm" data-bn="tutupsemua">Tutup semua kad</button></div>
    </section>`;
  }
  function htmlDraf(k) {
    const p = k.p;
    return p.gerakan.map((g, i) => { const bil = k.bahagi && !g.senarai && !g.jadual && !p.tetap ? k.bahagi[i] : 0;
      return `<div class="bn-gerak"><div class="bn-gerak-h"><b>${esc(g.label)}</b>${bil ? `<span>lebih kurang ${bil} perenggan</span>` : ''}</div>${g.ayat.length ? `<p>${g.ayat.map(tanda).join(' ')}</p>` : ''}${g.senarai && g.senarai.length ? `<ul class="bn-senarai">${g.senarai.map(x => `<li>${tanda(x)}</li>`).join('')}</ul>` : ''}${g.jadual ? jadualHtml(g.jadual) : ''}</div>`; }).join('');
  }
  function rajahHtml(p) {
    let svg = ''; try { const spec = uraiRajah(p.rajah); if (spec.nod.length >= 2 && spec.tepi.length) svg = svgRajah(spec); } catch (e) { svg = ''; } if (!svg) return '';
    return `<div class="bn-rajah"><h4>Lakaran kerangka konseptual</h4><div class="pd-rajah-agen">${svg}</div>${p.rajahNota ? `<p class="help">${esc(p.rajahNota)}</p>` : ''}<p class="help">Lakaran ini dijana daripada Teras untuk menyemak bahawa setiap anak panah mempunyai hipotesis. Rajah akhir tesis dilukis semula mengikut format universiti.</p><div class="bn-acts"><button class="btn btn-sm" data-bn="rajahpng">Muat turun lakaran (PNG)</button></div></div>`;
  }
  function isiKad(k, i) {
    const p = k.p; const catatan = (k.nota || []).concat(p.nota || []); let h = '';
    if (catatan.length) h += `<ul class="bn-nota">${catatan.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
    h += `<div class="bn-sempadan"><p class="bn-fungsi"><b>Fungsi seksyen</b>${esc(p.fungsi)}</p>`;
    if (p.masuk.length || p.jangan.length) h += `<div class="bn-dua"><div class="bn-masuk"><h4>Masuk</h4><ul>${p.masuk.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div><div class="bn-jangan"><h4>Jangan masuk</h4><ul>${p.jangan.map(([a, ke]) => `<li>${esc(a)}<span class="bn-ke">Tempatnya: ${esc(ke)}</span></li>`).join('')}</ul></div></div>`;
    if (p.henti) h += `<p class="bn-henti"><b>Tanda berhenti</b>${esc(p.henti)}</p>`;
    h += '</div>';
    h += panelRujukan(k, i);
    if (p.semak) h += ujiHtml(p.semak) + '<p class="help">Isi Matriks Ketinggalan dalam "Bahan Pernyataan Masalah" di atas untuk meluluskan ujian ini.</p>';
    if (p.rajah && p.rajah.length) h += rajahHtml(p);
    if (p.gerakan.length) h += `<div class="bn-draf-h"><h4>Rangka dan draf berslot</h4><span class="help">${p.tetap ? k.perenggan + ' perenggan tetap' : 'lebih kurang ' + k.perenggan + ' perenggan'} · had ${ribu(k.bajet)} patah${k.bajetManual ? ' (had sendiri)' : ''} · ${k.slot} slot</span></div><div class="bn-draf">${htmlDraf(k)}</div>`;
    if (p.rekod) { const calon = calonRekod(p.rekod);
      h += `<div class="bn-calon"><h4>Calon sumber daripada repositori</h4>${calon.length ? `<p class="help">Rekod yang temanya atau kata kuncinya sepadan dengan seksyen ini. Senarai ini cadangan bacaan, bukan sitasi siap: baca dan sahkan dahulu sebelum memetik.</p><div class="bn-chips">${calon.map(c => `<button class="chip bn-chip" data-bukarekod="${esc(c.id)}" title="${esc(c.tajuk)}">${esc(c.label)}</button>`).join('')}</div>` : '<p class="help">Tiada rekod repositori yang sepadan dengan seksyen ini buat masa ini.</p>'}</div>`; }
    const manual = (teras().bajet.manual || {})[k.kunciBajet];
    h += `<div class="bn-acts kad">${p.gerakan.length ? `<button class="btn btn-sm btn-primary" data-bn="ram" data-i="${i}"${k.id ? '' : ' disabled title="Cipta seksyen ini dalam buku nota dahulu"'}>Hantar draf ke RAM</button><button class="btn btn-sm" data-bn="salin" data-i="${i}">Salin draf</button>` : ''}<button class="btn btn-sm" data-bn="salinsempadan" data-i="${i}">Salin sempadan</button>${k.id ? `<button class="btn btn-sm" data-buka="${B.bab}|${esc(k.id)}">Buka seksyen</button>` : ''}<span class="spacer"></span><label class="bn-had">Had sendiri <input type="number" min="0" step="10" data-bn-had="${esc(k.kunciBajet)}" value="${manual ? esc(manual) : ''}" placeholder="auto"> patah</label></div>`;
    return h;
  }
  function kadHtml(k, i) {
    const kunci = kunciKad(k); const buka = B.buka.has(kunci); const st = k.status; const peta = k.sumber === 'peta'; const lebih = k.patah - k.bajet;
    const stLabel = peta ? 'belum dicipta' : STATUS_NAMA[st] + (st === 'lebih' && lebih > 0 ? ' (+' + ribu(lebih) + ')' : '');
    const rjT = !k.rj ? '' : k.rj.panjang ? ` · penanda aras ${ribu(k.rj.panjang)} patah (${namaTaraf(k.rj.pd.taraf)})` : ' · ' + namaTaraf(k.rj.pd.taraf);
    return `<details class="bn-kad a${k.aras} st-${st}${k.luar ? ' luar' : ''}" data-bn-d="${esc(kunci)}" data-bn-i="${i}"${buka ? ' open' : ''}><summary><span class="bn-no">${esc(k.no)}</span><span class="bn-tj"><b>${esc(k.tajuk)}</b><em>${esc(k.p.label)}${k.luar ? '' : ' · ' + k.slot + ' slot'}${esc(rjT)}</em></span><span class="bn-meter">${meter(k.patah, k.bajet, st)}<span class="bn-angka">${ribu(k.patah)} / ${ribu(k.bajet)} patah</span></span><span class="tag bn-st ${k.luar ? 'luar' : st}"><span>${k.luar ? 'di luar peta' : esc(stLabel)}</span></span></summary><div class="bn-isi">${buka ? isiKad(k, i) : ''}</div></details>`;
  }
  /* Kawasan kecil di dalam zon borang yang dikemas kini ketika menaip tanpa melukis semula borang. */
  function hidup() {
    const t = teras(); let el = $('#bnModel'); if (el) el.innerHTML = modelHtml();
    el = $('#bnPeratus'); if (el) el.innerHTML = peratusHtml();
    el = $('#bnHadSemua'); if (el) el.innerHTML = hadSemuaHtml();
    el = $('#bnUji'); if (el) el.innerHTML = ujiHtml(ujiKesatuan(t));
    const p = panel(); if (!p) return;
    p.querySelectorAll('[data-bn-ayatk]').forEach(x => { const r = (t.jurang.k || [])[+x.dataset.bnAyatk]; if (r) x.innerHTML = tanda(ayatK(t, r)); });
    p.querySelectorAll('[data-bn-zhao]').forEach(x => { x.textContent = zhaoTeks(x.dataset.bnZhao); });
  }
  function lukisRujukan(S) { const el = $('#bnRujukan'); if (!el) return; const h = rujukanHtml(S); if (el.__h !== h) { el.innerHTML = h; el.__h = h; } }
  function lukisKeluar() {
    clearTimeout(B.tLukis); B.tunda = false; const el = $('#bnKeluar'); if (!el) return; const t = teras(); const m = model(t);
    if (B.borangKotor) { const bg = $('#bnBorang'); if (bg && !bg.contains(document.activeElement)) { bg.innerHTML = borangBab(); B.borangKotor = false; lukisCari(); } }
    hidup();
    if (!m.ok) { B.S = null; lukisRujukan(null); el.innerHTML = `<div class="empty"><h3>Lengkapkan Teras kajian dahulu</h3><p>${esc(m.isu.join(' ') || 'Model kajian belum lengkap.')} Peta subtopik, sempadan dan draf dijana sebaik sahaja model mempunyai sekurang-kurangnya satu pemboleh ubah bebas dan satu pemboleh ubah bersandar yang bernama.</p></div>`; return; }
    const S = susun(); lukisRujukan(S); el.innerHTML = ringkasanHtml(S) + jajaranHtml(t) + `<div class="bn-kads">${S.kad.map(kadHtml).join('')}</div>`;
  }
  const jadualLukis = () => { clearTimeout(B.tLukis); B.tunda = true; B.tLukis = setTimeout(lukisKeluar, 350); };
  function lukisCari() {
    const el = $('#bnCariHasil'); if (!el) return; const q = B.cari.trim().toLowerCase(); if (q.length < 2) { el.innerHTML = ''; return; }
    const hits = semuaRekod().filter(([, d]) => d && [d.penulis, d.tahun, d.tajuk].map(x => String(x || '')).join(' ').toLowerCase().includes(q)).slice(0, 8);
    el.innerHTML = hits.length ? hits.map(([id, d]) => `<button class="tul-link" data-bn="krekod" data-id="${esc(id)}"><b>${esc(labelRekod(d))}</b> <span>${esc(d.tajuk || '')}</span></button>`).join('') : '<p class="help">Tiada rekod repositori yang sepadan dengan carian ini.</p>';
  }

  /* ---------------- paparan penuh ---------------- */
  function tabHtml(on) {
    return `<button class="tul-tab gb-tab${on ? ' on' : ''}" data-draf="bina" title="Subtopik, sempadan setiap subtopik, peruntukan patah perkataan dan draf berslot bagi Bab 1 hingga Bab 5, berpandukan tesis rujukan"><span class="b">Bina Bab</span><span class="t">Sempadan dan draf berslot</span><span class="m">Bab 1 hingga Bab 5</span></button>`;
  }
  function pasang() {
    const p = panel(); if (!p || B.pasang) return; B.pasang = true;
    p.addEventListener('input', padaInput); p.addEventListener('change', padaInput); p.addEventListener('toggle', padaToggle, true);
  }
  function render() {
    const el = panel(); if (!el) return; pasang(); teras();
    el.innerHTML = `<div class="rj-kepala bn-kepala"><div><h2>Bina Bab</h2><div class="sub">Isi Teras kajian sekali sahaja. Bagi setiap bab, sistem menyenaraikan subtopik, menetapkan sempadan setiap subtopik, memperuntukkan patah perkataan dan menyediakan draf berslot. Jika set tesis rujukan diimport, setiap subtopik turut dipadankan dengan seksyen yang setara dalam tesis rujukan. Draf ialah panduan, bukan teks akhir: sistem tidak mereka sitasi, statistik atau dapatan, dan tidak menggunakan token.</div></div><span class="spacer"></span><span id="bnStatus" class="help">${esc(B.status)}</span></div>
      <div class="bn-babbar">${BAB_BINA.map(n => `<button class="bn-bab${n === B.bab ? ' on' : ''}" data-bn="bab" data-n="${n}"><b>Bab ${n}</b><span>${esc(NAMA_BAB[n])}</span></button>`).join('')}</div>
      ${terasHtml()}
      <div id="bnRujukan"></div><input type="file" id="bnRjFail" accept=".json,application/json" hidden>
      <div id="bnBorang">${borangBab()}</div>
      <div id="bnKeluar"></div>`;
    B.borangKotor = false; lukisCari(); lukisKeluar();
  }

  /* ---------------- peristiwa borang ---------------- */
  function padaInput(e) {
    const el = e.target; if (!el || !el.dataset) return; const t = teras();
    if (el.id === 'bnRjFail') { if (e.type === 'change' && el.files && el.files[0]) importSet(el.files[0]); return; }
    if (el.dataset.bnF) {
      const j = el.dataset.bnJenis; let v;
      if (j === 'semak') v = !!el.checked; else if (j === 'senarai') v = el.value.split('\n').map(x => x.trim()).filter(Boolean); else if (j === 'nombor') { v = parseFloat(el.value); if (!Number.isFinite(v)) v = 0; } else v = el.value;
      /* medan teks sudah diurus oleh peristiwa input; peristiwa change (ketika fokus beralih) tidak perlu menyimpan semula */
      if (e.type === 'change' && !el.dataset.bnLukis && (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && el.type !== 'checkbox'))) return;
      letak(t, el.dataset.bnF, v); simpan();
      if (el.closest('[data-bn-d="teras"]')) B.borangKotor = true;
      if (el.dataset.bnLukis) { if (e.type === 'change') render(); return; }
      jadualLukis(); return;
    }
    if (el.dataset.bnElemen) {
      const [i, k] = el.dataset.bnElemen.split('|'); const r = (t.jurang.k || [])[+i]; if (!r) return; const set = new Set(r.elemen || []); if (el.checked) set.add(k); else set.delete(k); r.elemen = Array.from(set); simpan(); jadualLukis(); return;
    }
    if (el.dataset.bnHad != null && e.type === 'change') {
      const v = Math.round(parseFloat(el.value)); t.bajet.manual = t.bajet.manual || {}; if (Number.isFinite(v) && v > 0) t.bajet.manual[el.dataset.bnHad] = v; else delete t.bajet.manual[el.dataset.bnHad]; simpan(); jadualLukis(); return;
    }
    /* hanya peristiwa input: peristiwa change tercetus apabila hasil carian ditekan, dan melukis semula senarai ketika itu membatalkan klik */
    if (el.id === 'bnCariRekod' && e.type === 'input') { B.cari = el.value; lukisCari(); }
  }
  function padaToggle(e) {
    const d = e.target; if (!d || d.tagName !== 'DETAILS' || !d.dataset || !d.dataset.bnD) return; const k = d.dataset.bnD;
    if (!d.open) { B.buka.delete(k); return; }
    B.buka.add(k);
    if (d.dataset.bnI != null && B.S) { const isi = d.querySelector('.bn-isi'); const kad = B.S.kad[+d.dataset.bnI]; if (isi && kad && !isi.innerHTML) isi.innerHTML = isiKad(kad, +d.dataset.bnI); }
  }

  /* ---------------- draf ke RAM ---------------- */
  /* Blok draf dalam RAM: perenggan penanda (ungu), sempadan dan label gerakan (kelabu), slot (merah) dan perenggan penutup (ungu).
     Warna menggunakan kelas w-<warna> editor sedia ada, maka blok kekal selepas disaring dan disimpan. */
  function htmlRam(k) {
    const p = k.p; const warna = (w, s) => `<span class="w-${w}">${s}</span>`; const slot = s => esc(s).replace(RX_SLOT_TEKS, x => warna('merah', x)); const out = [];
    out.push(`<p>${warna('ungu', esc(`${TANDA_MULA} ${k.no} ${k.tajuk} (dijana ${hariIni()}). Draf ini panduan, bukan teks akhir. Isi setiap slot [ISI] dan sahkan setiap [RUJUKAN DIPERLUKAN] sebelum memindahkan ayat ke ASAL.`))}</p>`);
    teksSempadan(k).split('\n').filter(Boolean).forEach(b => out.push(`<p>${warna('kelabu', esc(b))}</p>`));
    out.push(`<p>${warna('kelabu', esc(`Had panjang: ${ribu(k.bajet)} patah, ${p.tetap ? k.perenggan + ' perenggan' : 'lebih kurang ' + k.perenggan + ' perenggan'}.`))}</p>`);
    p.gerakan.forEach((g, i) => {
      const bil = k.bahagi && !g.senarai && !g.jadual && !p.tetap ? k.bahagi[i] : 0;
      out.push(`<p>${warna('kelabu', esc('[' + g.label + (bil ? ': lebih kurang ' + bil + ' perenggan' : '') + ']'))}</p>`);
      if (g.ayat.length) out.push(`<p>${slot(g.ayat.join(' '))}</p>`);
      (g.senarai || []).forEach(x => out.push(`<p>${slot(x)}</p>`));
      if (g.jadual) out.push(`<table><tbody><tr>${g.jadual.kepala.map(x => `<th>${esc(x)}</th>`).join('')}</tr>${g.jadual.baris.map(r => `<tr>${r.map(x => `<td>${slot(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`);
    });
    out.push(`<p>${warna('ungu', esc(TANDA_TAMAT + '.'))}</p>`);
    return out.join('');
  }
  const adaBlok = ram => String(ram || '').includes(TANDA_MULA);
  /* Buang blok draf lama (dari penanda mula hingga penanda tamat). Jika penanda tamat sudah tiada, blok itu tidak dibuang kerana
     sempadannya tidak lagi pasti; bahan lain dalam RAM tidak pernah disentuh. Jika `ganti` diberi, draf baharu diletakkan di tempat
     blok lama yang pertama, supaya susunan bahan Prof Dr dalam RAM tidak berubah. */
  function buangBlok(ram, ganti) {
    const div = document.createElement('div'); div.innerHTML = ram || ''; const anak = Array.from(div.children); let mula = -1, buang = 0, letak = false;
    for (let i = 0; i < anak.length; i++) {
      const tx = (anak[i].textContent || '').trim();
      if (tx.startsWith(TANDA_MULA)) mula = i;
      else if (mula >= 0 && tx.startsWith(TANDA_TAMAT)) { if (ganti && !letak) { anak[mula].insertAdjacentHTML('beforebegin', ganti); letak = true; } for (let j = mula; j <= i; j++) anak[j].remove(); buang++; mula = -1; }
    }
    return { html: div.innerHTML, buang, tergantung: mula >= 0, letak };
  }
  /* RAM baharu bagi satu seksyen: ganti blok lama di tempatnya, atau tambah draf di hujung RAM jika tiada blok lama yang lengkap. */
  function ramBaharu(ram, k) { const blokK = blokBaharu(k); if (!adaBlok(ram)) return { html: (ram || '') + blokK, ganti: false, tergantung: false }; const r = buangBlok(ram, blokK); return { html: r.letak ? r.html : r.html + blokK, ganti: r.letak, tergantung: !r.letak }; }
  const blokBaharu = k => (H.bersihHtml ? H.bersihHtml(htmlRam(k)) : htmlRam(k));
  function laporRam(r, bil, tergantung) {
    if (!r || !r.ok) { toast(r && r.sebab === 'saiz' ? 'Draf tidak dihantar: dokumen bab ini menghampiri had saiz simpanan awan. Hantar draf bagi seksyen yang sedang ditulis sahaja, atau kosongkan RAM seksyen yang sudah siap.' : 'Draf tidak dapat dihantar ke RAM.', true); return; }
    toast(`${bil} draf dihantar ke RAM Bab ${B.bab}${r.awan ? '' : ' (disimpan pada peranti ini sahaja; awan menolak)'}. ASAL tidak disentuh.${tergantung ? ` Dalam ${tergantung} seksyen, draf lama tidak lagi mempunyai penanda tamat, maka draf itu dikekalkan dan draf baharu ditambah di hujung RAM.` : ''}`);
  }
  async function hantarRam(i) {
    const k = B.S && B.S.kad[i]; if (!k) return; const n = B.bab;
    if (!k.id) { toast('Seksyen ini belum ada dalam buku nota. Cipta seksyennya dahulu.', true); return; }
    H.flush(); const s = H.doc(n).seksyen[k.id]; if (!s) return; let ram = s.ram || '';
    if (adaBlok(ram)) {
      const ok = await R.confirmBox('Ganti draf dalam RAM?', `RAM seksyen "${k.tajuk}" sudah mengandungi draf Bina Bab. Draf lama, termasuk slot yang sudah diisi di dalamnya, akan diganti dengan draf baharu. Bahan lain dalam RAM dan teks ASAL tidak disentuh.`, 'Ganti', false); if (!ok) return;
    }
    const rb = ramBaharu(ram, k); const r = await H.tulisRam(n, { [k.id]: rb.html }); laporRam(r, 1, rb.tergantung ? 1 : 0);
  }
  async function hantarSemua() {
    const S = B.S; if (!S) return; const n = B.bab; H.flush(); const d = H.doc(n);
    const layak = S.kad.filter(k => k.id && k.p.gerakan.length && d.seksyen[k.id]); if (!layak.length) { toast('Tiada seksyen dalam buku nota yang boleh menerima draf. Cipta seksyen dahulu.', true); return; }
    const sudah = layak.filter(k => adaBlok(d.seksyen[k.id].ram)).length; const baharu = layak.length - sudah;
    const ok = await R.richModal('Hantar semua draf ke RAM', `<p>Draf berslot bagi <b>${baharu}</b> seksyen Bab ${n} akan ditambah ke hujung RAM seksyen masing-masing. Teks ASAL tidak disentuh, dan RAM tidak dieksport ke Word.</p>${sudah ? `<p><label><input type="checkbox" id="bnGanti"> Ganti juga draf Bina Bab yang sudah ada dalam RAM (${sudah} seksyen). Slot yang sudah diisi di dalam draf lama akan hilang.</label></p>` : ''}<p class="help">Setiap draf bermula dengan perenggan penanda berwarna ungu dan memuatkan sempadan seksyen, supaya sempadan itu kelihatan di sebelah ASAL ketika menulis.</p>`, 'Hantar', 'Batal');
    if (!ok) return; const ganti = !!(R.richModal.values || {}).bnGanti; const peta = {}; let bil = 0, tergantung = 0;
    layak.forEach(k => { const ram = d.seksyen[k.id].ram || ''; if (adaBlok(ram) && !ganti) return; const rb = ramBaharu(ram, k); if (rb.tergantung) tergantung++; peta[k.id] = rb.html; bil++; });
    if (!bil) { toast('Semua seksyen sudah mempunyai draf dalam RAM; tiada yang dihantar.'); return; }
    const r = await H.tulisRam(n, peta); laporRam(r, bil, tergantung);
  }

  /* ---------------- cipta seksyen yang tiada ---------------- */
  /* Setiap subtopik yang tiada disisipkan selepas subtopik peta yang terdekat sebelumnya yang wujud dalam buku nota (termasuk bentuk setara,
     seperti Soalan Kajian dan Hipotesis Kajian bagi Soalan dan Hipotesis Kajian), tanpa memecahkan blok subseksyen sedia ada. */
  function rancangCipta(S) {
    if (!S.ring.dariNota) return { susun: S.kanon.map(e => ({ tajuk: e.tajuk, aras: e.aras })), bil: S.kanon.length };
    const senarai = S.kad.map(k => ({ id: k.id, kunci: k.kunci, aras: k.aras })); const ix = new Map(S.kanon.map((e, i) => [e.kunci, i]));
    const setara = kunci => [kunci].concat(...(SETARA[kunci] || []));
    S.tiada.forEach(e => {
      const ie = ix.get(e.kunci); let a = -1;
      for (let j = ie - 1; j >= 0 && a < 0; j--) { const calon = setara(S.kanon[j].kunci); for (let p = senarai.length - 1; p >= 0; p--) if (calon.includes(senarai[p].kunci)) { a = p; break; } }
      let pos = 0; if (a >= 0) { pos = a + 1; if (e.aras <= senarai[a].aras) while (pos < senarai.length && senarai[pos].aras > e.aras) pos++; }
      senarai.splice(pos, 0, { id: null, kunci: e.kunci, aras: e.aras, tajuk: e.tajuk });
    });
    return { susun: senarai.map(x => (x.id ? x.id : { tajuk: x.tajuk, aras: x.aras })), bil: S.tiada.length };
  }
  async function cipta() {
    const S = B.S; if (!S) return; const n = B.bab; const rc = rancangCipta(S); if (!rc.bil) { toast('Semua subtopik peta sudah ada dalam buku nota.'); return; }
    const ok = await R.confirmBox('Cipta seksyen?', `${rc.bil} seksyen kosong akan ditambah ke Bab ${n} pada kedudukan yang sepadan dengan peta bab. Seksyen sedia ada dan teksnya tidak disentuh; tajuk dan susunan boleh diubah selepas itu.`, 'Cipta', false); if (!ok) return;
    H.flush(); const baru = H.sisipSeksyen(n, rc.susun); H.segar(); lukisKeluar(); toast(`${baru.length} seksyen ditambah ke Bab ${n}`);
  }

  /* ---------------- salin dan muat turun ---------------- */
  async function salin(teks) {
    try { await navigator.clipboard.writeText(teks); return true; }
    catch (e) { try { const ta = document.createElement('textarea'); ta.value = teks; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return !!ok; } catch (e2) { return false; } }
  }
  const lapSalin = (ok, apa) => toast(ok ? apa + ' disalin ke papan keratan' : 'Papan keratan tidak tersedia', !ok);
  function teksJajaran() { return jajaran(teras()).map(r => [`${r.no}. Objektif: ${r.objektif}`, `   Soalan: ${r.soalan}`, r.hipotesis ? `   Hipotesis ${r.label}: ${r.hipotesis}` : '   Hipotesis: tiada (deskriptif)', `   Analisis: ${r.analisis}`].join('\n')).join('\n\n'); }
  const teksPeta = S => S.kad.map(k => `${'  '.repeat(k.aras - 1)}${k.no} ${k.tajuk} (had ${ribu(k.bajet)} patah${k.luar ? '; di luar peta' : ''})`).join('\n');
  function teksPanduan(S) {
    const n = S.n, r = S.ring; const set = rujukan();
    const rjBaris = set ? [`Tesis rujukan: ${senaraiDan(Object.keys(set.tesis).map(id => set.tesis[id].sebut))}. Had seksyen ${r.rj && r.rj.aktif ? 'mengikut panjang seksyen tesis rujukan yang diskalakan kepada peruntukan bab' : 'mengikut wajaran am'}. Tesis rujukan memberikan panjang, susunan dan pola; gaya ayat tetap mengikut peraturan penulisan Prof Dr.`] : [];
    const b = [`PANDUAN BINA BAB: BAB ${n} ${String(NAMA_BAB[n]).toUpperCase()}`, `Dijana pada ${hariIni()} daripada Teras kajian. Peruntukan bab: ${ribu(r.bajet)} patah. Sudah ditulis dalam ASAL: ${ribu(r.patah)} patah.`, 'Draf di bawah ialah panduan, bukan teks akhir. Setiap [ISI: ...] mesti diisi dan setiap [RUJUKAN DIPERLUKAN: ...] mesti disahkan daripada sumber yang dibaca.'].concat(rjBaris, ['', 'JAJARAN KAJIAN', teksJajaran(), '', 'PETA BAB', teksPeta(S), '']);
    S.kad.forEach(k => { b.push('='.repeat(72), `${k.no} ${k.tajuk}`, `${k.p.label}. Had: ${ribu(k.bajet)} patah, ${k.p.tetap ? k.perenggan + ' perenggan' : 'lebih kurang ' + k.perenggan + ' perenggan'}. Ditulis: ${ribu(k.patah)} patah (${k.sumber === 'peta' ? 'belum dicipta' : STATUS_NAMA[k.status]}).`, teksSempadan(k)); (k.nota || []).concat(k.p.nota || []).forEach(x => b.push('Catatan: ' + x)); const d = teksDraf(k); if (d) b.push('', 'Draf berslot:', d); b.push(''); });
    return b.join('\n');
  }

  /* ---------------- tindakan butang ---------------- */
  function idPuBaharu(t) { const guna = new Set(t.pu.map(v => v.id)); let i = t.pu.length + 1; while (guna.has('p' + i)) i++; return 'p' + i; }
  function klik(e) {
    const b = e.target.closest('[data-bn]'); if (!b || !panel() || !panel().contains(b)) return false; const a = b.dataset.bn; const t = teras(); const i = b.dataset.i != null ? +b.dataset.i : -1;
    const ubah = () => { simpan(true); render(); };
    /* Jika zon keluaran belum dilukis semula selepas perubahan terakhir, kira semula susunan supaya tindakan memakai nilai semasa. */
    if (B.tunda && B.S && model(t).ok) susun();
    if (a === 'bab') { const n = +b.dataset.n; if (BAB_BINA.includes(n) && n !== B.bab) { B.bab = n; R.lsSet(LS_UI, { bab: n }); render(); } return true; }
    if (a === 'sahcontoh') { t.contoh = false; ubah(); return true; }
    if (a === 'putambah') { t.pu.push(Object.assign(PU_KOSONG(), { id: idPuBaharu(t), peranan: 'bebas' })); ubah(); return true; }
    if (a === 'pubuang') { const v = t.pu[i]; if (!v) return true; R.confirmBox('Buang pemboleh ubah?', `"${v.nama || v.sing || 'Pemboleh ubah ' + (i + 1)}" akan dibuang daripada Teras. Objektif, hipotesis dan subtopik yang bergantung padanya turut hilang daripada peta semua bab. Seksyen dalam buku nota tidak disentuh.`, 'Buang').then(ok => { if (ok) { t.pu.splice(i, 1); ubah(); } }); return true; }
    if (a === 'teoritambah') { t.teori.push({ nama: '', sumber: '', peranan: '' }); ubah(); return true; }
    if (a === 'teoribuang') { t.teori.splice(i, 1); ubah(); return true; }
    if (a === 'ktambah') { t.jurang.k.push(K_KOSONG()); B.buka.add('jurang'); ubah(); return true; }
    if (a === 'kbuang') { t.jurang.k.splice(i, 1); ubah(); return true; }
    if (a === 'krekod') { const d = R.S && R.S.docs ? R.S.docs.get(b.dataset.id) : null; if (!d) return true; t.jurang.k.push(Object.assign(K_KOSONG(), { pengarang: d.penulis || '', tahun: String(d.tahun || ''), jenis: /ulasan|meta/i.test(d.jenis || '') ? 'ULASAN' : 'HASIL', rid: b.dataset.id })); B.cari = ''; B.buka.add('jurang'); ubah(); toast('Kajian ditambah ke Matriks Ketinggalan. Lengkapkan perkara yang dikaji, latar dan elemen yang ditinggalkan daripada bacaan sendiri.'); return true; }
    if (a === 'salinh1') { const dl = ((t.dapatan || {}).laluan || {})[b.dataset.k] || {}; if (!dl.status) { toast('Isi keputusan hipotesis laluan langsung itu dahulu.', true); return true; } const p = t.dapatan.perantara[b.dataset.x] = t.dapatan.perantara[b.dataset.x] || {}; p.langsungSig = dl.status === 'disokong' ? 'ya' : 'tidak'; if (dl.beta) p.langsungBeta = dl.beta; ubah(); return true; }
    if (a === 'hadbuang') { t.bajet.manual = {}; ubah(); return true; }
    if (a === 'contoh') { R.confirmBox('Pulihkan contoh pra-isi?', 'Teras semasa akan diganti dengan contoh pra-isi kajian Prof Dr. Bahan Pernyataan Masalah dan Keputusan kajian yang sudah diisi turut dikosongkan.', 'Pulihkan').then(ok => { if (ok) { B.t = terasLalai(); ubah(); } }); return true; }
    if (a === 'kosong') { R.confirmBox('Kosongkan Teras?', 'Semua medan Teras, Bahan Pernyataan Masalah dan Keputusan kajian akan dikosongkan. Seksyen dan teks dalam buku nota tidak disentuh.', 'Kosongkan').then(ok => { if (ok) { B.t = terasKosong(); B.buka.add('teras'); ubah(); } }); return true; }
    if (a === 'rjimport') { const f = $('#bnRjFail'); if (f) { f.value = ''; f.click(); } return true; }
    if (a === 'rjbuang') { R.confirmBox('Buang set tesis rujukan?', 'Set tesis rujukan akan dibuang daripada akaun ini pada semua peranti. Panel tesis rujukan dalam setiap kad hilang dan had seksyen kembali mengikut wajaran am. Teras, had sendiri dan teks dalam buku nota tidak disentuh, dan set boleh diimport semula daripada failnya.', 'Buang').then(async ok => { if (!ok) return; B.rj = null; B.rjSedia = true; t.bajet.agihan = 'wajaran'; const h = await simpanSet(); ubah(); toast(h.awan ? 'Set tesis rujukan dibuang.' : 'Set tesis rujukan dibuang pada peranti ini sahaja kerana awan menolak.', !h.awan); }); return true; }
    if (a === 'rjpeta') { const set = rujukan(); if (!set || !set.peratusBab) return true; const lima = [1, 2, 3, 4, 5]; const lama = lima.map(n => (t.bajet.bab || {})[n]).join(', '), baharu = lima.map(n => set.peratusBab[n]).join(', ');
      R.confirmBox('Guna agihan bab tesis rujukan?', `Peratus bab dalam Teras (${lama}) akan diganti dengan purata tesis rujukan (${baharu}). Jumlah patah perkataan tesis tidak berubah, dan peratus ini boleh diubah semula dalam Teras pada bila-bila masa.`, 'Guna', false).then(ok => { if (ok) { lima.forEach(n => { t.bajet.bab[n] = set.peratusBab[n]; }); ubah(); toast(`Peratus bab dalam Teras kini ${baharu}. Peratus sebelumnya ialah ${lama}.`); } }); return true; }
    if (a === 'cipta') { cipta(); return true; }
    if (a === 'ramsemua') { hantarSemua(); return true; }
    if (a === 'ram') { hantarRam(i); return true; }
    if (a === 'bukasemua' || a === 'tutupsemua') { if (B.S) B.S.kad.forEach(k => { if (a === 'bukasemua') B.buka.add(kunciKad(k)); else B.buka.delete(kunciKad(k)); }); lukisKeluar(); return true; }
    if (a === 'salinjajaran') { salin(teksJajaran()).then(ok => lapSalin(ok, 'Jajaran kajian')); return true; }
    if (!B.S) return true;
    const k = B.S.kad[i];
    if (a === 'rjhad' && k) { const pj = k.rj && k.rj.panjang; if (!pj) return true; t.bajet.manual = t.bajet.manual || {}; t.bajet.manual[k.kunciBajet] = pj; simpan(true); lukisKeluar(); toast(`Had seksyen "${k.tajuk}" ditetapkan kepada ${ribu(pj)} patah, iaitu panjang penanda aras tesis rujukan.`); return true; }
    if (a === 'salin' && k) { salin(`${k.no} ${k.tajuk}\n\n${teksDraf(k)}`).then(ok => lapSalin(ok, 'Draf')); return true; }
    if (a === 'salinsempadan' && k) { salin(`${k.no} ${k.tajuk}\n${teksSempadan(k)}\nHad panjang: ${ribu(k.bajet)} patah.`).then(ok => lapSalin(ok, 'Sempadan')); return true; }
    if (a === 'salinpeta') { salin(`Bab ${B.S.n}: ${NAMA_BAB[B.S.n]}\n${teksPeta(B.S)}`).then(ok => lapSalin(ok, 'Peta bab')); return true; }
    if (a === 'turun') { R.saveFile(`Bina_Bab_${B.S.n}_${tarikhFail()}.txt`, teksPanduan(B.S), 'text/plain;charset=utf-8'); toast('Panduan bab dimuat turun'); return true; }
    if (a === 'rajahpng') { const kk = B.S.kad.find(x => x.p.rajah && x.p.rajah.length); if (kk) svgKePng(svgRajah(uraiRajah(kk.p.rajah)), 2).then(blob => R.saveFile(`Lakaran_kerangka_konseptual_${tarikhFail()}.png`, blob, 'image/png')).catch(() => toast('Lakaran tidak dapat dijana', true)); return true; }
    return true;
  }

  return { render, tabHtml, klik, muat, teras, simpan, lukisKeluar, htmlRam, buangBlok, adaBlok, rancangCipta, susun, rujukan, importSet, simpanSet, state: B };
}
