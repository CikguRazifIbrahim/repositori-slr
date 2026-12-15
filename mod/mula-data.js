/* Halaman Mula (v1.57.0): kandungan laluan kerja. Data tulen, tanpa DOM.

   Peraturan penulisan fail ini:
   1. Nama butang, tab atau medan yang ditulis di antara dua pasang asterisk mesti sama dengan label sebenar dalam aplikasi.
      Skrip tools/semak_panduan.mjs memadankan setiap satunya dengan kod sumber, maka label yang berubah akan dikesan.
   2. Teks di antara dua tanda aksen (`) dipaparkan sebagai kod (contohnya penanda slot dalam draf).
   3. "tuju" dibaca oleh mula.js untuk membawa pengguna ke tempat langkah itu:
        view   : paparan yang dibuka (nilai data-view pada reben)
        kekal  : paparan lain yang juga sah bagi langkah ini; jika pengguna sudah berada di situ, paparan tidak ditukar
        mula   : tindakan mengikut urutan: { klik, kecuali, pilihan }, { buka }, { menu } atau { khas }
        sorot  : calon sasaran yang tepat; calon pertama yang kelihatan diserlahkan
        ganti  : calon pengganti { p, m, menu } apabila tiada sasaran tepat yang kelihatan; mesej m menerangkan sebabnya,
                 dan menu: 1 membuka menu tiga titik dahulu
      Pemilih ditulis sebagai rentetan CSS, atau sebagai [pemilih, teks awal] apabila butang hanya dapat dikenali melalui teksnya. */

const TAB_BINA = { klik: '#tulBab [data-draf="bina"]', kecuali: '#tulBab [data-draf="bina"].on' };
const LK = n => ({ klik: '#artLangkah [data-lk-pergi="' + n + '"]', kecuali: '#artLangkah [data-lk-pergi="' + n + '"].on' });
const G_ART = [
  { p: '#artPandu .pd-rel', m: 'Pilih folder dahulu: klik salah satu kad folder pada baris yang diserlahkan.' },
  { p: '#artPandu [data-pd="sedia"]', m: 'Folder belum disediakan. Klik Sediakan folder dahulu.' },
  { p: '#artSemak', m: 'Langkah ini masih berkunci. Tandakan semua kotak dalam senarai semak yang diserlahkan, kemudian klik Langkah seterusnya.' },
  { p: '#btnArtBaru', m: 'Belum ada artikel penerbitan. Klik Artikel baharu dahulu.' }
];
const G_BAB = m => [{ p: '#tulDraf .bn-babbar', m }];
const G_SENARAI = [{ p: '#list', m: 'Belum ada rekod dalam sub-menu ini. Muat naik PDF atau cipta rekod kosong dahulu, atau buka sub-menu Semua.' }];

export const LALUAN = [
  {
    id: 'sedia', huruf: 'A', nama: 'Persediaan dan repositori',
    ringkas: 'Sambungkan akaun, masukkan artikel dan lengkapkan rekod. Laluan ini menyediakan bahan yang dibaca oleh kedua-dua laluan penulisan.',
    hasil: 'Repositori yang boleh dipercayai: setiap artikel mempunyai PDF dalam Google Drive, rekod A hingga F yang lengkap dan label pemboleh ubah.',
    untuk: 'Mulakan di sini. Fasa 1 dibuat sekali bagi setiap peranti, manakala Fasa 2 diulang setiap kali ada artikel baharu. Tesis dan artikel jurnal ditulis daripada rekod dalam repositori, maka rekod yang tidak lengkap menghasilkan cadangan agen yang lemah dan sitasi yang sukar disahkan.',
    prinsip: [
      { t: 'Rekod dahulu, penulisan kemudian', h: 'Agen dalam Banding dan Penerbitan membaca medan A hingga F rekod, bukan PDF. Rekod yang lengkap ialah syarat kerja.' },
      { t: 'Percuma dan berbayar dipisahkan', h: 'Butang yang memanggil agen memerlukan kunci API Anthropic dan menggunakan token berbayar. Carian, tapisan, eksport dan Peta Ayat tidak menggunakan token.' },
      { t: 'Draf agen mesti disemak', h: 'Medan yang diisi agen ditanda sebagai draf. Semak dengan PDF sebelum status rekod ditukar kepada Selesai.' }
    ],
    perlu: ['Akaun log masuk pemilik repositori.', 'Akaun Google yang menyimpan fail PDF dalam Drive.', 'Kunci API Anthropic, jika butang agen hendak digunakan.'],
    fasa: [
      { nama: 'Sambungkan akaun', nota: 'Sekali bagi setiap peranti' },
      { nama: 'Isi repositori', nota: 'Ulang bagi setiap artikel' },
      { nama: 'Gunakan repositori', nota: 'Mengikut keperluan' },
      { nama: 'Jaga repositori', nota: 'Berkala' }
    ],
    langkah: [
      {
        id: 'drive', fasa: 0, tajuk: 'Sambung Google Drive', kesan: 'drive',
        tempat: ['Bar atas', 'cip Drive'],
        tujuan: 'Fail PDF disimpan dalam Google Drive Prof Dr, bukan dalam aplikasi. Tanpa sambungan ini, muat naik, pembacaan PDF dan pengisian rekod oleh agen tidak dapat berjalan.',
        buat: [
          'Lihat cip status di bar atas. Jika tertulis **Sambung Drive**, klik cip itu.',
          'Luluskan tetingkap kebenaran Google yang muncul.',
          'Pada skrin sempit seperti telefon, cip ini tidak dipaparkan. Buka menu tiga titik dan pilih **Sambung semula Google Drive**.',
          'Jika tetingkap kebenaran disekat oleh pelayar, buka menu tiga titik dan pilih **Sambung Drive (cara lencongan)**.'
        ],
        hasil: 'Cip bertukar kepada **Drive disambung**.',
        awas: 'Akses Drive luput selepas kira-kira sejam. Apabila cip kembali kepada **Sambung Drive**, klik sekali lagi; tiada data yang hilang.',
        tuju: { view: 'papan', sorot: ['#driveChip'], ganti: [{ menu: 1, p: '#moreMenu [data-x="drive"]', m: 'Cip Drive tidak muat pada skrin ini. Gunakan Sambung semula Google Drive dalam menu tiga titik.' }] }
      },
      {
        id: 'kunci', fasa: 0, tajuk: 'Tetapkan kunci API dan model', kesan: 'kunci',
        tempat: ['Menu tiga titik', 'Tetapan'],
        tujuan: 'Kunci API Anthropic menghidupkan semua butang agen: pengisian rekod, Banding, Sintesis dan Pandu Tulis. Kunci API OpenAlex bersifat pilihan dan hanya digunakan oleh carian Hari ini.',
        buat: [
          'Klik butang menu tiga titik di penjuru kanan bar atas.',
          'Pilih **Tetapan (kunci API, model, Agen Bahasa)**.',
          'Tampal kunci pada **Kunci API Anthropic**. Isi **Kunci API OpenAlex** jika ada.',
          'Pilih **Model**. Model yang lebih berkeupayaan menelan kos yang lebih tinggi bagi setiap panggilan.',
          'Semak **Profil kajian Prof Dr**; agen menggunakan profil ini semasa mengisi bahagian E dan F rekod.',
          'Klik **Simpan**.'
        ],
        hasil: 'Mesej **Tetapan disimpan** muncul di bahagian bawah skrin.',
        awas: 'Tanpa kunci ini, setiap butang agen berhenti dengan mesej bahawa kunci API Anthropic belum ditetapkan.',
        tuju: { view: 'papan', mula: [{ menu: 1 }], sorot: ['#moreMenu [data-x="tetapan"]'] }
      },
      {
        id: 'pasang', fasa: 0, tajuk: 'Pasang sebagai aplikasi', pilihan: true,
        tempat: ['Menu tiga titik'],
        tujuan: 'Pemasangan menjadikan Repositori SLR dibuka dalam tetingkapnya sendiri, tanpa bar alamat pelayar.',
        buat: [
          'Buka menu tiga titik.',
          'Jika **Pasang sebagai aplikasi** kelihatan, klik butang itu dan sahkan.'
        ],
        hasil: 'Ikon Repositori SLR muncul pada peranti dan aplikasi dibuka seperti aplikasi biasa.',
        awas: 'Butang ini hanya muncul pada pelayar yang menyokong pemasangan dan hilang selepas aplikasi dipasang.',
        tuju: { view: 'papan', mula: [{ menu: 1 }], sorot: ['#btnInstall'], ganti: [{ p: '#btnMore', m: 'Butang Pasang sebagai aplikasi tidak dipaparkan: pelayar ini tidak menyokong pemasangan, atau aplikasi sudah dipasang.' }] }
      },
      {
        id: 'pdf', fasa: 1, tajuk: 'Muat naik PDF artikel', kesan: 'rekod',
        tempat: ['Bar atas', 'Muat naik PDF'],
        tujuan: 'Setiap PDF menjadi satu rekod. Sistem mengambil tajuk, DOI dan tahun daripada fail apabila maklumat itu dapat dikesan.',
        buat: [
          'Klik **Muat naik PDF** di bar atas, atau seret fail PDF ke mana-mana bahagian halaman. Pada skrin sempit, butang ini hanya memaparkan ikon anak panah ke atas.',
          'Pilih satu atau beberapa fail. Had saiz ialah 100 MB bagi setiap fail.',
          'Ikuti log muat naik di penjuru kanan bawah sehingga setiap baris selesai.'
        ],
        hasil: 'Satu rekod baharu bagi setiap PDF, berstatus **Belum dibaca**. Rekod itu tidak dibuka secara automatik.',
        awas: 'PDF yang nama fail atau DOI-nya sama dengan rekod sedia ada dilangkau, atau dipautkan kepada rekod itu jika rekod tersebut belum mempunyai PDF. Untuk artikel tanpa PDF, klik butang **Artikel** bertanda tambah di bar atas bagi mencipta rekod kosong.',
        tuju: { view: 'papan', sorot: ['#lblUploadTop'] }
      },
      {
        id: 'label', fasa: 1, tajuk: 'Labelkan artikel mengikut pemboleh ubah',
        tempat: ['Artikel', 'Belum dilabel'],
        tujuan: 'Rekod baharu belum mempunyai Tema utama, maka rekod itu tidak muncul dalam sub-menu Kepimpinan Digital yang dibuka secara lalai. Label menentukan sub-menu tempat artikel berada.',
        buat: [
          'Klik **Artikel** pada reben, kemudian sub-menu **Belum dilabel**.',
          'Pada setiap artikel, klik cip **KD**, **PPO**, **KDG** atau **Lain**. Cadangan sistem dipaparkan di sebelah cip.',
          'Sebagai pilihan lain, buka rekod dan pilih **Tema utama**.'
        ],
        hasil: 'Artikel berpindah ke sub-menu pemboleh ubahnya dan bilangan pada **Belum dilabel** berkurang.',
        awas: 'Jika senarai memaparkan **Tiada padanan** selepas muat naik, artikel itu berada di bawah **Belum dilabel** atau **Semua**. Artikel itu tidak hilang.',
        tuju: { view: 'papan', mula: [{ klik: '#subTema [data-sub="tiada"]', kecuali: '#subTema [data-sub="tiada"].on', pilihan: 1 }], sorot: ['#subTema [data-sub="tiada"]'], ganti: [{ p: '#subTema', m: 'Tiada artikel yang belum dilabel. Sub-menu Belum dilabel hanya muncul apabila ada rekod tanpa Tema utama.' }] }
      },
      {
        id: 'rekod', fasa: 1, tajuk: 'Lengkapkan rekod A hingga F',
        tempat: ['Artikel', 'rekod artikel'],
        tujuan: 'Rekod mempunyai enam bahagian: A Identiti, B Isi kajian, C Kaedah, D Dapatan, E Penilaian dan F Kaitan. Bahagian inilah yang dibaca oleh agen dalam Banding dan Penerbitan.',
        buat: [
          'Klik baris artikel untuk membuka rekodnya.',
          'Pada setiap bahagian, klik **Mohon Prof Dr Claude isikan**. Untuk semua bahagian sekali gus, klik **Isi semua bahagian (A hingga F)**.',
          'Pada kali pertama sahaja, baca notis kos dan klik **Faham, teruskan**.',
          'Semak setiap medan draf dengan PDF: klik **Lihat PDF**, atau **Pandangan berpecah** pada skrin lebar.',
          'Tukar **Status** kepada **Sedang dibaca** atau **Selesai** apabila semakan tamat.'
        ],
        hasil: 'Medan kosong diisi sebagai draf dan ditanda sebagai draf agen. Perubahan disimpan secara automatik; rekod tidak mempunyai butang simpan.',
        awas: 'Agen hanya mengisi medan yang kosong dan tidak menimpa medan yang sudah berisi. Pengisian memerlukan PDF yang dipautkan, Drive yang disambung dan kunci API Anthropic.',
        tuju: {
          view: 'papan', kekal: ['rekod'],
          mula: [{ klik: '#subTema [data-sub="semua"]', kecuali: '#list .row[data-id]', pilihan: 1 }],
          sorot: ['#btnIsiSemua', '#rekod [data-isi]', '#list .row[data-id]'], ganti: G_SENARAI
        }
      },
      {
        id: 'piawai', fasa: 1, tajuk: 'Piawaikan bahasa rekod', pilihan: true,
        tempat: ['Artikel', 'rekod artikel'],
        tujuan: 'Istilah yang seragam merentas rekod memudahkan carian dan mengelakkan satu konstruk ditulis dengan tiga nama.',
        buat: [
          'Dalam rekod, klik **Piawaikan bahasa** pada satu bahagian, atau **Piawaikan bahasa (A hingga F)** di kepala rekod.',
          'Baca setiap cadangan pindaan istilah, kemudian klik **Terima pindaan terpilih**.',
          'Untuk semua rekod sekali gus tanpa token, buka menu tiga titik dan pilih **Semakan bahasa semua rekod (tanpa token)**.'
        ],
        hasil: 'Istilah dalam medan yang dipilih diseragamkan; pindaan yang tidak diterima kekal seperti asal.',
        tuju: { view: 'papan', kekal: ['rekod'], mula: [{ klik: '#subTema [data-sub="semua"]', kecuali: '#list .row[data-id]', pilihan: 1 }], sorot: ['#btnPiawaiSemua', '#list .row[data-id]'], ganti: G_SENARAI }
      },
      {
        id: 'harian', fasa: 2, tajuk: 'Hari ini: cadangan bacaan harian', pilihan: true,
        tempat: ['Hari ini'],
        tujuan: 'Sekali sehari, sistem mencari artikel baharu daripada OpenAlex mengikut tema kajian, supaya bacaan bertambah tanpa perlu membuka pangkalan data.',
        buat: [
          'Klik **Hari ini** pada reben.',
          'Pada setiap kad cadangan, pilih **Simpan ke Drive** atau **Baca di sini**.',
          'Klik **Tambah ke repositori** untuk menjadikan cadangan itu satu rekod, atau **Tukar** untuk cadangan lain.',
          'Klik **Sudah dibaca** apabila selesai. Butang **Cari semula** menjalankan carian sekali lagi.'
        ],
        hasil: 'Artikel yang ditambah menjadi rekod yang sudah berisi data rujukan.',
        awas: 'Carian memerlukan internet. Tanpa kunci API OpenAlex, carian boleh terhenti apabila had permintaan harian dicapai.',
        tuju: { view: 'harian', sorot: ['#btnHarianCari'] }
      },
      {
        id: 'peta', fasa: 2, tajuk: 'Peta Ayat: cari ayat bersitasi',
        tempat: ['Peta Ayat'],
        tujuan: 'Peta Ayat mencari ayat dalam semua PDF yang telah diindeks dan memberikan sitasi siap bersama nombor muka surat. Inilah cara terpantas untuk mendapatkan bukti bagi satu dakwaan.',
        buat: [
          'Klik **Peta Ayat** pada reben. Pengindeksan bermula sendiri apabila Drive disambung, dan butang indeks di bahagian atas menunjukkan kemajuannya.',
          'Taip kata kunci, tandakan **Frasa tepat** jika perlu, kemudian klik **Cari**.',
          'Pada setiap hasil, klik **Salin ayat dan sitasi**, buka muka surat berkenaan, atau buka **Rekod**.'
        ],
        hasil: 'Ayat asal bersama sitasi (Penulis, Tahun, muka surat) yang boleh ditampal ke RAM sebagai bahan mentah.',
        awas: 'Carian tidak menemukan apa-apa sebelum PDF diindeks. Sitasi hanya lengkap jika Penulis dan Tahun diisi dalam rekod. Ayat yang disalin ialah petikan asal, maka parafrasakan dahulu sebelum dipindahkan ke ASAL.',
        tuju: { view: 'peta', sorot: ['#petaQ'] }
      },
      {
        id: 'banding', fasa: 2, tajuk: 'Banding: dua artikel kepala ke kepala', pilihan: true,
        tempat: ['Banding'],
        tujuan: 'Perbandingan bahagian demi bahagian menunjukkan persamaan dan percanggahan antara dua kajian, iaitu bahan asas bagi perenggan sintesis.',
        buat: [
          'Klik **Banding** pada reben dan pilih dua artikel.',
          'Klik **Banding sekarang** untuk indeks pantas dan bahagian A hingga F secara bersebelahan. Langkah ini percuma.',
          'Sebagai pilihan berbayar, klik **Mohon Agen Banding Prof Dr Claude** untuk laporan perbandingan.',
          'Klik **Tulis ke Tulisan Tesis (Bab 2)** untuk menjadikan laporan itu satu seksyen baharu dalam Bab 2.'
        ],
        hasil: 'Laporan perbandingan yang boleh disalin, dimuat turun atau dihantar ke Bab 2.',
        awas: 'Kedua-dua rekod mesti lengkap bahagian A hingga F. Jika tidak, sistem menolak perbandingan.',
        tuju: { view: 'banding', sorot: ['#btnBanding'] }
      },
      {
        id: 'sintesis', fasa: 2, tajuk: 'Sintesis: berlatih menggabungkan sumber', pilihan: true,
        tempat: ['Sintesis'],
        tujuan: 'Tab ini melatih penukaran beberapa ayat daripada sumber yang berlainan menjadi satu perenggan sintesis, dengan tiga tahap bantuan.',
        buat: [
          'Klik **Sintesis** pada reben, kemudian **Kerja baharu**.',
          'Isi **Konteks perbincangan** dan tetapkan **Jenis sintesis**, **Tahap bantuan** dan **Sasaran tulisan**.',
          'Masukkan bahan dengan **Tambah ayat** atau **Tampal banyak ayat**. Setiap ayat memerlukan penulis dan tahun.',
          'Jalankan mengikut tahap bantuan: **Minta contoh sintesis**, **Minta rangka** atau **Semak tulisan saya**.',
          'Klik **Hantar ke RAM** untuk memindahkan hasil ke seksyen yang dipilih sebagai sasaran.'
        ],
        hasil: 'Satu perenggan sintesis, atau ulasan terhadap perenggan yang Prof Dr tulis sendiri.',
        awas: 'Sekurang-kurangnya dua ayat daripada dua sumber yang berlainan diperlukan. **Hantar ke RAM** memerlukan Sasaran tulisan, iaitu seksyen yang sudah wujud dalam Tesis atau Penerbitan.',
        tuju: { view: 'bengkel', sorot: ['#bengkel [data-bs="baru"]'] }
      },
      {
        id: 'sandar', fasa: 3, tajuk: 'Simpan sandaran repositori',
        tempat: ['Menu tiga titik', 'Eksport'],
        tujuan: 'Sandaran berkala melindungi rekod daripada kehilangan yang tidak dijangka dan membolehkan rekod dibuka dalam perisian lain.',
        buat: [
          'Buka menu tiga titik.',
          'Pilih **Eksport JSON lengkap (sandaran)** dan simpan fail itu di luar peranti.',
          'Untuk jadual dalam Excel, pilih **Eksport CSV semua artikel** atau **Eksport CSV hasil tapisan**.'
        ],
        hasil: 'Satu fail JSON yang mengandungi semua rekod artikel.',
        awas: 'Eksport ini meliputi rekod artikel sahaja. Tesis dan artikel penerbitan disandarkan melalui **Muat turun fail MS Word** dalam tab masing-masing.',
        tuju: { view: 'papan', mula: [{ menu: 1 }], sorot: ['#moreMenu [data-x="json-semua"]'] }
      }
    ]
  },
  {
    id: 'tesis', huruf: 'B', nama: 'Menulis tesis',
    ringkas: 'Tetapkan sempadan setiap subtopik dahulu, tulis dalam RAM, muktamadkan dalam ASAL, kemudian himpunkan menjadi satu fail Word.',
    hasil: 'Draf tesis Bab 1 hingga Bab 5 dalam satu fail Word: setiap seksyen berada dalam sempadan patah perkataannya dan senarai rujukan APA 7 dijana daripada sitasi dalam teks.',
    untuk: 'Laluan ini menangani punca yang paling kerap melambatkan tesis, iaitu menulis tanpa mengetahui had sesuatu subtopik. Bina Bab menetapkan fungsi, kandungan wajib, kandungan terlarang dan had patah perkataan bagi setiap subtopik sebelum ayat pertama ditulis.',
    prinsip: [
      { t: 'Sempadan dahulu, ayat kemudian', h: 'Setiap kad subtopik menyatakan apa yang masuk, apa yang tidak boleh masuk dan bila perlu berhenti.' },
      { t: 'RAM untuk bahan, ASAL untuk naskhah', h: 'RAM menampung draf berslot, petikan dan cadangan. Hanya ASAL dikira sebagai patah perkataan tesis dan dieksport ke Word.' },
      { t: 'Sistem menyediakan rangka, penulis menyediakan isi', h: 'Draf berslot bukan penulisan akhir. Setiap slot diisi dengan data kajian dan sitasi yang telah disahkan.' }
    ],
    perlu: ['Proposal atau rangka kajian, untuk menyemak Teras kajian.', 'Fail set tesis rujukan (.json), jika penanda aras tesis rujukan hendak digunakan.', 'Rekod artikel dalam repositori sebagai sumber sitasi (Laluan A).'],
    fasa: [
      { nama: 'Tetapkan sempadan', nota: 'Sekali sahaja' },
      { nama: 'Sediakan bab', nota: 'Sekali bagi setiap bab' },
      { nama: 'Tulis seksyen demi seksyen', nota: 'Ulang bagi setiap subtopik' },
      { nama: 'Himpun dan eksport', nota: 'Setiap kali draf hendak dihantar' }
    ],
    langkah: [
      {
        id: 'teras', fasa: 0, tajuk: 'Semak Teras kajian', kesan: 'teras',
        tempat: ['Tesis', 'Bina Bab', 'Teras kajian'],
        tujuan: 'Teras kajian menghimpunkan maklumat asas kajian: konteks, pemboleh ubah, teori, kaedah dan peruntukan patah perkataan. Sistem menjana peta subtopik, sempadan dan draf berslot kelima-lima bab daripada Teras ini, maka kesilapan di sini berulang dalam setiap bab.',
        buat: [
          'Klik **Tesis** pada reben, kemudian tab **Bina Bab**.',
          'Buka blok **Teras kajian**.',
          'Semak setiap bahagian mengikut urutan: Kajian dan konteks, Pemboleh ubah, Perbandingan kumpulan, Teori dan konteks Bab 2, Kaedah (Bab 3), Gaya penulisan dan Peruntukan patah perkataan.',
          'Betulkan medan yang tidak tepat. Gunakan **Tambah pemboleh ubah** atau **Tambah teori** jika senarai belum lengkap.',
          'Klik **Saya sudah semak**.'
        ],
        hasil: 'Notis bahawa Teras diisi awal oleh sistem tidak lagi dipaparkan, dan status di bahagian atas menunjukkan Teras telah disimpan.',
        awas: '**Kosongkan Teras** membuang semua isian. **Pulihkan contoh pra-isi** mengembalikan nilai asal yang disediakan sistem.',
        tuju: { view: 'tulisan', mula: [TAB_BINA, { buka: '#tulDraf details[data-bn-d="teras"]' }], sorot: ['#tulDraf details[data-bn-d="teras"]'] }
      },
      {
        id: 'rujukan', fasa: 0, tajuk: 'Import set tesis rujukan', kesan: 'rujukan',
        tempat: ['Tesis', 'Bina Bab', 'Tesis rujukan'],
        tujuan: 'Set tesis rujukan menunjukkan panjang dan pecahan seksyen yang setara dalam tesis yang telah lulus. Dengan set ini, had setiap subtopik bersandarkan penanda aras sebenar, bukan anggaran.',
        buat: [
          'Dalam tab **Bina Bab**, buka blok **Tesis rujukan**.',
          'Klik **Import set tesis rujukan (.json)** dan pilih fail set yang telah disediakan.',
          'Baca jadual bahagian bab yang dipaparkan dalam blok itu.',
          'Jika peruntukan bab hendak mengikut purata tesis rujukan, klik butang **Guna agihan bab tesis rujukan**.'
        ],
        hasil: 'Blok memaparkan butiran set, dan setiap kad subtopik kini mempunyai panel **Tesis rujukan**.',
        awas: 'Import dibuat sekali sahaja; set disimpan bersama akaun dan sampai ke peranti lain. Butang agihan menggantikan peratus bab dalam Teras, maka semak semula Peruntukan patah perkataan selepas menekannya.',
        tuju: { view: 'tulisan', mula: [TAB_BINA, { buka: '#tulDraf details[data-bn-d="rujukan"]' }], sorot: ['#tulDraf [data-bn="rjimport"]', '#tulDraf details[data-bn-d="rujukan"]'] }
      },
      {
        id: 'bab', fasa: 1, tajuk: 'Pilih bab dan cipta seksyennya',
        tempat: ['Tesis', 'Bina Bab', 'baris bab'],
        tujuan: 'Setiap bab mempunyai peta subtopik sendiri. Kad subtopik hanya dapat menghantar draf apabila seksyennya sudah wujud dalam buku nota bab itu.',
        buat: [
          'Dalam tab **Bina Bab**, klik bab yang hendak ditulis pada baris bab, daripada Bab 1 hingga Bab 5.',
          'Baca ringkasan bab: peruntukan bab, jumlah yang sudah ditulis dalam ASAL dan bilangan seksyen mengikut status.',
          'Jika butang **Cipta seksyen yang tiada** kelihatan, klik butang itu.'
        ],
        hasil: 'Setiap kad mempunyai seksyen dalam buku nota, dan butang **Hantar draf ke RAM** pada kad menjadi aktif.',
        awas: 'Butang cipta tidak menimpa seksyen yang sudah wujud. Seksyen yang tidak terdapat dalam peta dikira sebagai "Di luar peta" dalam ringkasan bab.',
        tuju: { view: 'tulisan', mula: [TAB_BINA], sorot: ['#tulDraf [data-bn="cipta"]', '#tulDraf .bn-babbar'] }
      },
      {
        id: 'bahan', fasa: 1, tajuk: 'Isi bahan khas bab', tag: 'Bab 1, 4 dan 5',
        tempat: ['Tesis', 'Bina Bab', 'blok bahan bab'],
        tujuan: 'Tiga bab memerlukan bahan sebelum drafnya bermakna. Bab 1 memerlukan kajian lepas yang dikritik dalam pernyataan masalah, manakala Bab 4 dan Bab 5 memerlukan keputusan analisis.',
        buat: [
          'Bagi Bab 1, buka blok **Bahan Pernyataan Masalah**, klik **Tambah kajian** dan isi setiap kajian berserta elemen model yang ditinggalkannya.',
          'Dalam blok yang sama, semak Matriks Ketinggalan dan Uji Kesatuan: setiap elemen model mesti dimiliki oleh sekurang-kurangnya satu kritikan.',
          'Bagi Bab 4 dan Bab 5, buka blok **Keputusan kajian** dan masukkan nilai daripada output analisis.'
        ],
        hasil: 'Draf berslot Bab 1, Bab 4 dan Bab 5 memuatkan kajian dan nilai yang dimasukkan, bukan slot kosong.',
        awas: 'Masukkan hanya kajian yang telah dibaca dan nilai yang benar-benar terdapat dalam output. Sistem tidak menyemak kesahihan sumber atau angka.',
        tuju: {
          view: 'tulisan', mula: [TAB_BINA, { buka: '#bnBorang details.bn-blok', pilihan: 1 }],
          sorot: ['#bnBorang details.bn-blok'],
          ganti: G_BAB('Blok bahan khas hanya wujud bagi Bab 1, Bab 4 dan Bab 5. Pilih salah satu bab itu pada baris bab yang diserlahkan.')
        }
      },
      {
        id: 'jajar', fasa: 1, tajuk: 'Semak Jajaran kajian',
        tempat: ['Tesis', 'Bina Bab', 'Jajaran kajian'],
        tujuan: 'Jajaran kajian memadankan setiap objektif dengan satu soalan, satu hipotesis (jika inferensi) dan satu analisis. Jadual ini menjadi tulang belakang Bab 1, Bab 3, Bab 4 dan Bab 5.',
        buat: [
          'Buka blok **Jajaran kajian** di bawah ringkasan bab.',
          'Baca setiap baris dari kiri ke kanan dan pastikan tiada objektif tanpa soalan atau analisis.',
          'Jika ada baris yang tidak sepadan, betulkan puncanya dalam **Teras kajian**.',
          'Klik **Salin jadual** jika jadual itu diperlukan dalam dokumen lain.'
        ],
        hasil: 'Objektif, soalan, hipotesis dan analisis sepadan satu dengan satu.',
        tuju: { view: 'tulisan', mula: [TAB_BINA, { buka: '#tulDraf details[data-bn-d="jajaran"]' }], sorot: ['#tulDraf details[data-bn-d="jajaran"]'], ganti: G_BAB('Blok Jajaran kajian belum kelihatan. Pilih satu bab pada baris bab yang diserlahkan.') }
      },
      {
        id: 'kad', fasa: 2, tajuk: 'Baca sempadan pada kad subtopik',
        tempat: ['Tesis', 'Bina Bab', 'kad subtopik'],
        tujuan: 'Kad ialah kontrak bagi satu subtopik. Membacanya sebelum menulis mengelakkan seksyen yang membengkak atau bertindih dengan seksyen lain.',
        buat: [
          'Klik tajuk kad untuk membukanya, atau klik **Buka semua kad**.',
          'Baca **Fungsi seksyen**, **Masuk**, **Jangan masuk** dan **Tanda berhenti**.',
          'Lihat panel **Tesis rujukan** bagi panjang dan pecahan seksyen yang setara.',
          'Jika had lalai tidak sesuai, isi **Had sendiri**, atau klik **Guna panjang tesis rujukan sebagai had seksyen ini**.'
        ],
        hasil: 'Kandungan wajib, kandungan terlarang dan titik berhenti seksyen itu sudah jelas sebelum ayat pertama ditulis.',
        awas: 'Had sendiri mengatasi had yang dikira daripada Teras. Gunakannya hanya apabila ada sebab, contohnya permintaan penyelia.',
        tuju: { view: 'tulisan', mula: [TAB_BINA, { khas: 'kadBina' }], sorot: ['#bnKeluar details.bn-kad[open]', '#bnKeluar details.bn-kad'], ganti: G_BAB('Kad subtopik belum kelihatan. Pilih satu bab pada baris bab yang diserlahkan.') }
      },
      {
        id: 'ram', fasa: 2, tajuk: 'Hantar draf berslot ke RAM',
        tempat: ['Tesis', 'Bina Bab', 'kad subtopik'],
        tujuan: 'Draf berslot ialah rangka ayat dengan ruang kosong bertanda. Draf itu dihantar ke RAM supaya ASAL kekal bersih sehingga ayat dimurnikan.',
        buat: [
          'Pada kad, klik **Hantar draf ke RAM**. Untuk seluruh bab sekali gus, klik **Hantar semua draf ke RAM**.',
          'Klik **Buka seksyen** pada kad yang sama.'
        ],
        hasil: 'Editor seksyen terbuka dengan dua kanvas: ASAL di kiri dan RAM di kanan. RAM mengandungi rangka dan draf berslot.',
        awas: 'RAM tidak dikira sebagai patah perkataan tesis dan tidak dieksport ke Word. **Salin draf** dan **Salin sempadan** hanya menyalin ke papan keratan.',
        tuju: { view: 'tulisan', mula: [TAB_BINA, { khas: 'kadBina' }], sorot: ['#bnKeluar details.bn-kad[open] [data-bn="ram"]', '#bnKeluar details.bn-kad'], ganti: G_BAB('Kad subtopik belum kelihatan. Pilih satu bab pada baris bab yang diserlahkan.') }
      },
      {
        id: 'tulis', fasa: 2, tajuk: 'Tulis dalam RAM, muktamadkan dalam ASAL',
        tempat: ['Tesis', 'bab', 'editor seksyen'],
        tujuan: 'Di sinilah penulisan sebenar berlaku. Slot dalam draf diganti dengan isi kajian, kemudian ayat yang sudah dimurnikan dipindahkan ke ASAL.',
        buat: [
          'Dalam RAM, gantikan setiap slot `[ISI: ...]` dengan isi kajian dan setiap `[RUJUKAN DIPERLUKAN: ...]` dengan sitasi yang telah disahkan.',
          'Jika cadangan sambungan ayat diperlukan, letakkan kursor di hujung perenggan dalam RAM dan klik **Ramal ayat**. Tekan Tab untuk menerima atau Esc untuk menolak; setiap ramalan menggunakan token.',
          'Pilih teks yang sudah siap, kemudian klik **← Pindah ke ASAL**. Tanpa pilihan, blok di kursor yang dipindahkan.',
          'Kemaskan teks dalam ASAL. Gunakan **Jadual** dan **Rajah** pada bar alat jika perlu.',
          'Untuk mengembalikan teks ke RAM, klik **Pindah ke RAM →**.'
        ],
        hasil: 'Teks muktamad berada dalam ASAL, dan kiraan patah perkataan seksyen pada senarai di kiri bertambah.',
        awas: 'Jangan pindahkan slot yang belum diisi ke ASAL. Ayat yang disalin daripada Peta Ayat ialah petikan asal dan perlu diparafrasa dahulu.',
        tuju: { view: 'tulisan', mula: [{ khas: 'editorTesis' }], sorot: ['#tulEditor [data-pindah="asal"]', '#tulRam'], ganti: [{ p: '#tulSenarai', m: 'Pilih satu seksyen pada senarai yang diserlahkan untuk membuka editornya.' }] }
      },
      {
        id: 'meter', fasa: 2, tajuk: 'Semak meter sempadan',
        tempat: ['Tesis', 'Bina Bab', 'ringkasan bab'],
        tujuan: 'Meter membandingkan patah perkataan dalam ASAL dengan had setiap seksyen, supaya lebihan dikesan semasa menulis dan bukan selepas bab siap.',
        buat: [
          'Kembali ke tab **Bina Bab** dan pilih bab yang sama.',
          'Baca ringkasan bab dan status setiap kad: belum ditulis, masih ada ruang, dalam sempadan atau melebihi sempadan.',
          'Bagi kad yang melebihi sempadan, buka seksyennya dan pindahkan lebihan ke RAM, atau pangkas ayat yang berulang.'
        ],
        hasil: 'Semua seksyen bab itu berstatus dalam sempadan atau masih ada ruang.',
        tuju: { view: 'tulisan', mula: [TAB_BINA], sorot: ['#bnKeluar .bn-ringkas'], ganti: G_BAB('Ringkasan bab belum kelihatan. Pilih satu bab pada baris bab yang diserlahkan.') }
      },
      {
        id: 'rujuk', fasa: 3, tajuk: 'Jana senarai rujukan',
        tempat: ['Tesis', 'Rujukan'],
        tujuan: 'Senarai rujukan APA 7 dibina daripada sitasi dalam ASAL Bab 1 hingga Bab 5 yang sepadan dengan rekod repositori. Proses ini tidak menggunakan token.',
        buat: [
          'Klik tab **Rujukan** pada baris bab.',
          'Klik **Kira semula** selepas ada sitasi baharu dalam ASAL.',
          'Bagi entri yang ditanda kerana medan Rujukan APA 7 rekodnya kosong, klik **Buka rekod** dan lengkapkan medan itu.',
          'Klik butang **Salin senarai rujukan** untuk menyalin seluruh senarai.'
        ],
        hasil: 'Senarai rujukan mengikut abjad yang sepadan dengan sitasi dalam teks; setiap entri menyatakan bab tempat sumber itu disitasi.',
        awas: 'Sitasi yang rekodnya tiada dalam repositori tidak mempunyai entri. Semakan dua hala antara teks dengan senarai kekal tanggungjawab penulis.',
        tuju: { view: 'tulisan', mula: [{ klik: '#tulBab [data-draf="ruj"]', kecuali: '#tulBab [data-draf="ruj"].on' }], sorot: [['#tulDraf button', 'Kira semula'], '#tulDraf'] }
      },
      {
        id: 'draf', fasa: 3, tajuk: 'Gabung Draf Tesis dan muat turun',
        tempat: ['Tesis', 'Draf Tesis'],
        tujuan: 'Draf Tesis menghimpunkan ASAL semua seksyen Bab 1 hingga Bab 5 menjadi satu dokumen dan merekodkan kemajuan setiap draf.',
        buat: [
          'Klik tab **Draf Tesis** pada baris bab.',
          'Klik **Gabung**. Dokumen gabungan dipaparkan pada skrin bersama nota aktiviti hari itu.',
          'Semak dokumen gabungan itu.',
          'Klik **Muat turun Word**.'
        ],
        hasil: 'Satu fail Word yang mengandungi muka depan, nombor draf dan Bab 1 hingga Bab 5. Nombor draf bertambah setiap kali **Gabung** ditekan.',
        awas: 'RAM tidak disertakan dalam gabungan. Salinan fail diarkibkan dalam Google Drive hanya jika Drive disambung.',
        tuju: { view: 'tulisan', mula: [{ klik: '#tulBab [data-draf="1"]', kecuali: '#tulBab [data-draf="1"].on' }], sorot: [['#tulDraf button', 'Gabung'], '#tulDraf'] }
      },
      {
        id: 'word', fasa: 3, tajuk: 'Sunting dalam Word dan muat naik semula', pilihan: true,
        tempat: ['Tesis', 'kepala halaman'],
        tujuan: 'Apabila penyelia memberi ulasan dalam Word, bab boleh dipinjam keluar, disunting dan dimasukkan semula tanpa menaip dua kali.',
        buat: [
          'Klik **Muat turun fail MS Word** di kepala halaman Tesis dan pilih bab. Bab itu ditanda "dipinjam ke Word".',
          'Sunting fail tersebut dalam Word.',
          'Klik **Muat naik fail MS Word** dan pilih fail yang sama.',
          'Baca pratonton gabungan (Baharu, Dikemas kini, Format sahaja, Sama) sebelum mengesahkan.'
        ],
        hasil: 'Perubahan dari Word masuk ke seksyen yang sepadan dan tanda pinjaman dibatalkan.',
        awas: 'Jika seksyen yang sama disunting dalam aplikasi selepas fail Word dimuat turun, pratonton memberi amaran; baca amaran itu sebelum mengesahkan. Versi lama setiap seksyen yang ditimpa disimpan dan boleh dipulihkan.',
        tuju: { view: 'tulisan', sorot: ['#btnTulTurun'] }
      }
    ]
  },
  {
    id: 'artikel', huruf: 'C', nama: 'Menulis artikel jurnal',
    ringkas: 'Empat Langkah menetapkan artikel, folder Pandu Tulis memandu setiap bahagian, dan Draf Akhir menyemak manuskrip sebelum dimuat turun.',
    hasil: 'Satu fail .docx Draf Akhir: semua folder dihimpunkan mengikut susunan artikel, dengan jadual, rajah, nombor dan sitasi yang telah disemak.',
    untuk: 'Laluan ini bermula daripada tajuk kerja dan berakhir dengan manuskrip yang sedia dihantar. Tab Penerbitan mempunyai dua lapis nombor yang mudah dikelirukan: empat Langkah di bahagian atas halaman, dan tab bernombor di dalam setiap folder. Laluan ini mengikut kedua-duanya mengikut urutan.',
    prinsip: [
      { t: 'Senarai semak membuka Langkah', h: 'Butang Langkah seterusnya kekal mati sehingga semua kotak dalam senarai semak ditanda. Kotak itu ialah pengakuan penulis, bukan semakan automatik.' },
      { t: 'Agen menulis ke RAM, penulis menulis ke ASAL', h: 'Contoh penulisan daripada agen tidak pernah masuk ke ASAL dengan sendirinya. Draf Akhir menghimpunkan ASAL sahaja.' },
      { t: 'Abstrak dan Rujukan paling akhir', h: 'Abstrak membaca ASAL folder lain dan Rujukan dijana daripada sitasi, maka kedua-duanya ditulis selepas isi siap.' }
    ],
    perlu: ['Artikel sumber dalam repositori dengan rekod A hingga F yang lengkap (Laluan A).', 'Kunci API Anthropic bagi butang agen; butang lain percuma.', 'Garis panduan pengarang jurnal sasaran, untuk semakan akhir di luar sistem.'],
    fasa: [
      { nama: 'Tetapkan artikel', nota: 'Langkah 1 hingga 3' },
      { nama: 'Sediakan folder', nota: 'Langkah 4, sekali sahaja' },
      { nama: 'Tulis folder demi folder', nota: 'Ulang bagi setiap folder' },
      { nama: 'Himpun, semak dan hantar', nota: 'Selepas semua folder ditulis' }
    ],
    langkah: [
      {
        id: 'cipta', fasa: 0, tajuk: 'Cipta artikel baharu', kesan: 'artikel',
        tempat: ['Penerbitan'],
        tujuan: 'Setiap manuskrip ialah satu artikel berasingan dalam tab Penerbitan, dengan Langkah, folder dan Draf Akhirnya sendiri.',
        buat: [
          'Klik **Penerbitan** pada reben.',
          'Klik **Artikel baharu**.',
          'Isi **Tajuk kerja artikel** (boleh dikosongkan) dan pilih **Jenis artikel**.',
          'Klik **Cipta**.'
        ],
        hasil: 'Satu tab artikel muncul dan Langkah 1 terbuka.',
        awas: 'Jenis artikel menentukan set folder Pandu Tulis. Jika jenis ditukar selepas folder disediakan, folder perlu diselaraskan dengan butang **Kemas kini folder**.',
        tuju: { view: 'artikel', sorot: ['#btnArtBaru'] }
      },
      {
        id: 'tajuk', fasa: 0, tajuk: 'Langkah 1: Tajuk dan jenis',
        tempat: ['Penerbitan', 'Langkah 1'],
        tujuan: 'Tajuk dan jenis artikel menetapkan janji manuskrip kepada pembaca dan struktur yang akan diikuti oleh folder.',
        buat: [
          'Semak **Jenis artikel** dan taip tajuk dalam **Tajuk artikel**.',
          'Baca meter **Semakan tajuk**; meter ini percuma.',
          'Sebagai pilihan berbayar, buka **Pembantu tajuk**, tulis pembayang tajuk, klik **Jana 3 cadangan tajuk**, kemudian **Guna tajuk ini** pada cadangan yang dipilih.',
          'Tandakan keempat-empat kotak dalam senarai semak Langkah 1.',
          'Klik **Langkah seterusnya**.'
        ],
        hasil: 'Langkah 2 terbuka dan Langkah 1 ditanda siap pada baris Langkah.',
        awas: 'Jika Langkah 2 diklik sebelum senarai semak lengkap, sistem meminta semua kotak ditanda dahulu. Inilah sebab lazim pengguna berasa tersekat.',
        tuju: { view: 'artikel', mula: [{ khas: 'artikelAktif' }, LK(1)], sorot: ['#artTajukArt', '#artKepala'], ganti: G_ART }
      },
      {
        id: 'teras', fasa: 0, tajuk: 'Langkah 2: Teras kajian',
        tempat: ['Penerbitan', 'Langkah 2'],
        tujuan: 'Pernyataan masalah, objektif dan persoalan kajian dibaca oleh agen dalam setiap panggilan. Teras yang jelas menghasilkan cadangan yang tertumpu.',
        buat: [
          'Tambah sekurang-kurangnya satu artikel melalui **Tambah artikel sumber daripada repositori**.',
          'Tulis **Pernyataan masalah**, **Objektif kajian** dan **Persoalan kajian**: klik **Sunting**, taip, kemudian **Selesai**.',
          'Sebagai pilihan berbayar, pilih **Bahasa manuskrip** dan klik **Cadangkan oleh agen**. Blok yang kosong diisi; bagi blok yang sudah berisi, klik **Guna cadangan ini** jika cadangan itu lebih baik.',
          'Tandakan senarai semak Langkah 2 dan klik **Langkah seterusnya**.'
        ],
        hasil: 'Ketiga-tiga blok teras berisi teks yang Prof Dr sendiri tetapkan.',
        awas: 'Cadangan agen ialah bahan mentah. Perubahan pada teras mengubah arahan kepada agen dalam semua folder.',
        tuju: { view: 'artikel', mula: [{ khas: 'artikelAktif' }, LK(2)], sorot: ['#artTerasWrap'], ganti: G_ART }
      },
      {
        id: 'sumber', fasa: 0, tajuk: 'Langkah 3: Sumber dan soal jawab',
        tempat: ['Penerbitan', 'Langkah 3'],
        tujuan: 'Artikel sumber ialah bukti yang dibenarkan untuk manuskrip ini. Agen menjawab dan mencadangkan berdasarkan sumber yang dipilih di sini.',
        buat: [
          'Lengkapkan senarai **Artikel sumber daripada repositori**. Setiap baris mempunyai **Buka rekod**, **Baca** dan **Buang**.',
          'Sebagai pilihan, dalam **Soal jawab semua artikel sumber**, klik satu cip **Soalan pantas** atau taip soalan sendiri, kemudian klik **Tanya agen**.',
          'Semak setiap jawapan agen dengan rekodnya.',
          'Tandakan senarai semak Langkah 3 dan klik **Langkah seterusnya**.'
        ],
        hasil: 'Senarai sumber lengkap dan Langkah 4 terbuka.',
        awas: 'Soal jawab terhad kepada 10 soalan dan agen membaca medan A hingga F rekod, bukan PDF. Semakin banyak sumber, semakin banyak token bagi setiap panggilan. Kurang daripada lima sumber mencetuskan amaran semasa folder disediakan. Selepas folder disediakan, senarai sumber tidak lagi dipaparkan di sini; sumber diurus pada kad **Bahan dan acuan**, tab **Artikel panduan**.',
        tuju: { view: 'artikel', mula: [{ khas: 'artikelAktif' }, LK(3)], sorot: ['#artSumberWrap', '#artSoalWrap'], ganti: G_ART }
      },
      {
        id: 'tetapan', fasa: 1, tajuk: 'Langkah 4: Tetapan Pandu Tulis',
        tempat: ['Penerbitan', 'Langkah 4', 'Pandu Tulis'],
        tujuan: 'Tetapan ini menentukan bahasa, sasaran panjang dan acuan struktur yang diikuti oleh semua folder.',
        buat: [
          'Tetapkan **Bahasa manuskrip**, **Jurnal sasaran** dan **Sasaran jumlah patah perkataan**.',
          'Pilih acuan artikel contoh, dan klik **Lihat acuan** untuk membaca strukturnya.',
          'Isi **Pemboleh ubah atau konstruk utama** dan klik **Tetapkan**.'
        ],
        hasil: 'Tetapan tersimpan dan kad **Sediakan folder** berada di bahagian bawah.',
        awas: 'Jurnal sasaran ialah kelas indeks (**Berindeks MyCite** atau **Berindeks Scopus atau WoS**), bukan nama jurnal. Templat jurnal tertentu diuruskan di luar sistem selepas manuskrip dimuat turun.',
        tuju: { view: 'artikel', mula: [{ khas: 'artikelAktif' }, LK(4)], sorot: ['#artPandu .pd-tetap', '#artPandu details.pd-tetapan-lipat', '#artPanduWrap'], ganti: G_ART }
      },
      {
        id: 'folder', fasa: 1, tajuk: 'Sediakan folder',
        tempat: ['Penerbitan', 'Langkah 4', 'Pandu Tulis'],
        tujuan: 'Folder ialah bahagian manuskrip. Set folder dibina daripada jenis artikel dan acuan yang dipilih.',
        buat: [
          'Klik **Sediakan folder**.',
          'Jika dialog **Semakan sebelum menyediakan folder** muncul, baca sebabnya. Klik **Kembali** untuk melengkapkan kekurangan itu, atau **Teruskan juga**.'
        ],
        hasil: 'Sebaris kad muncul: **Bahan dan acuan**, folder bernombor mengikut susunan manuskrip, Abstrak, Rujukan dan **Draf Akhir**. Tetapan dilipat menjadi satu baris yang boleh dibuka semula.',
        awas: 'Sebelum langkah ini, tiada editor yang kelihatan. Editor ASAL dan RAM berada di dalam setiap folder, pada tab **Tulis seksyen**.',
        tuju: { view: 'artikel', mula: [{ khas: 'artikelAktif' }, LK(4)], sorot: ['#artPandu [data-pd="sedia"]', '#artPandu .pd-rel'], ganti: G_ART }
      },
      {
        id: 'bahan', fasa: 1, tajuk: 'Tetapkan artikel panduan setiap folder',
        tempat: ['Penerbitan', 'Pandu Tulis', 'Bahan dan acuan'],
        tujuan: 'Artikel panduan ialah sumber yang dirujuk agen semasa menjana contoh bagi sesuatu folder. Pemilihan yang tepat menghasilkan contoh yang berpijak pada bukti.',
        buat: [
          'Klik kad **Bahan dan acuan**.',
          'Pada bar **Tetapkan bahan bagi folder:**, pilih folder yang hendak disediakan.',
          'Dalam tab **Artikel panduan**, tandakan setiap artikel sebagai **Utama** atau **Sekunder**. Tambah artikel melalui **Tambah artikel daripada repositori**.',
          'Buka tab acuan di sebelahnya untuk melihat bahagian yang sepadan dalam artikel contoh.'
        ],
        hasil: 'Setiap folder isi mempunyai artikel panduan utama dan sekunder.',
        awas: 'Artikel panduan dipilih di sini, bukan di dalam folder. Satu folder menerima paling banyak enam artikel Utama.',
        tuju: {
          view: 'artikel', mula: [{ khas: 'artikelAktif' }, LK(4), { klik: '#artPandu .pd-kad.bahan', kecuali: '#artPandu .pd-kad.bahan.on', pilihan: 1 }],
          sorot: ['#artPandu .lk-tabs-bar [data-lktab="L1"]', '#artPandu .pd-kad.bahan'], ganti: G_ART
        }
      },
      {
        id: 'contoh', fasa: 2, tajuk: 'Jana contoh penulisan ke RAM',
        tempat: ['Penerbitan', 'folder', 'Contoh penulisan daripada agen'],
        tujuan: 'Agen menulis contoh perenggan bagi folder ini berdasarkan teras kajian, acuan dan artikel panduan. Contoh itu menjadi bahan rujukan dalam RAM.',
        buat: [
          'Klik kad folder yang hendak ditulis; mulakan dengan folder pertama.',
          'Buka tab **Contoh penulisan daripada agen**.',
          'Jika perlu, isi **Arahan khusus kepada agen**.',
          'Klik **Jana contoh penulisan**, baca notis kos, kemudian klik **Hantar kepada agen**.'
        ],
        hasil: 'Contoh perenggan dipaparkan sebagai kad dan dimasukkan ke RAM seksyen folder itu.',
        awas: 'Had lalai ialah 12 panggilan agen bagi satu folder; selepas itu sistem bertanya dahulu sebelum menambah lima panggilan lagi. Contoh penulisan tidak masuk ke ASAL dengan sendirinya, dan ASAL yang kosong bermaksud Draf Akhir yang kosong.',
        tuju: {
          view: 'artikel', mula: [{ khas: 'artikelAktif' }, LK(4), { klik: '#artPandu .lk-tabs-bar [data-lktab="L2"]', kecuali: '#artPandu .lk-tabs-bar [data-lktab="L2"].on', pilihan: 1 }],
          sorot: ['#artPandu [data-pd="agen"][data-mod="cadangan"]', '#artPandu .lk-tabs-bar [data-lktab="L2"]'], ganti: G_ART
        }
      },
      {
        id: 'tulis', fasa: 2, tajuk: 'Tulis seksyen dalam ASAL',
        tempat: ['Penerbitan', 'folder', 'Tulis seksyen'],
        tujuan: 'Manuskrip yang dihantar kepada jurnal ialah kandungan ASAL. Ayat dalam ASAL ditulis oleh Prof Dr sendiri, dengan RAM sebagai rujukan.',
        buat: [
          'Buka tab **Tulis seksyen** dan pilih seksyen pada senarai di kiri.',
          'Tulis ayat sendiri dalam ASAL sambil merujuk contoh dalam RAM.',
          'Pindahkan bahagian RAM yang sudah dimurnikan dengan **← Pindah ke ASAL**.',
          'Dari tab contoh, ayat yang ditaip dalam kotak ayat saya boleh dihantar dengan **Masukkan ayat saya ke ASAL**.',
          'Semak setiap sitasi dengan rekodnya, kemudian klik **Folder seterusnya →**.'
        ],
        hasil: 'Status kad folder bertukar daripada "Belum mula" kepada "Sedang ditulis" apabila ASAL mencapai 40 patah perkataan, dan kiraan bergerak ke arah julat sasaran folder.',
        awas: 'Penanda slot dan sisa teks agen yang tertinggal dalam ASAL akan dikesan oleh Draf Akhir sebagai isu.',
        tuju: {
          view: 'artikel', mula: [{ khas: 'artikelAktif' }, LK(4), { klik: '#artPandu .lk-tabs-bar [data-lktab="LT"]', kecuali: '#artPandu .lk-tabs-bar [data-lktab="LT"].on', pilihan: 1 }],
          sorot: ['#artPandu [data-pindah="asal"]', '#artPandu .lk-tabs-bar [data-lktab="LT"]'], ganti: G_ART
        }
      },
      {
        id: 'ruang', fasa: 2, tajuk: 'Gunakan ruang khas folder', pilihan: true,
        tempat: ['Penerbitan', 'folder', 'tab tambahan'],
        tujuan: 'Sesetengah folder mempunyai tab tambahan mengikut jenis artikel, supaya jadual, rajah dan pernyataan masalah dibina daripada data sebenar.',
        buat: [
          'Dalam folder Kaedah, Dapatan dan Perbincangan artikel kuantitatif, buka **Ruang Output SPSS dan AMOS**: tampal atau muat naik output, kemudian klik **Sisip ke RAM** atau **Sisip ke ASAL**.',
          'Dalam folder Dapatan bagi ulasan sistematik, ulasan skop dan meta-analisis, buka **Ruang PRISMA 2020**: isi angka pada rajah, kemudian klik **Sisip rajah ke ASAL**.',
          'Dalam folder Pendahuluan, tab DNA jurang menyediakan Kad Model dan Matriks Ketinggalan bagi pernyataan masalah.'
        ],
        hasil: 'Jadual, rajah dan rangka pernyataan masalah berada dalam RAM atau ASAL folder yang berkenaan.',
        awas: 'Tab tambahan hanya muncul dalam folder dan jenis artikel yang berkenaan. Ketiadaannya dalam folder lain bukan satu ralat.',
        tuju: {
          view: 'artikel', mula: [{ khas: 'artikelAktif' }, LK(4)],
          sorot: ['#artPandu .lk-tabs-bar [data-lktab="output"]', '#artPandu .lk-tabs-bar [data-lktab="prisma"]', '#artPandu .lk-tabs-bar [data-lktab="LJ"]', '#artPandu .lk-tabs-bar'], ganti: G_ART
        }
      },
      {
        id: 'abstrak', fasa: 2, tajuk: 'Tulis Abstrak dan Rujukan paling akhir',
        tempat: ['Penerbitan', 'folder Abstrak dan Rujukan'],
        tujuan: 'Abstrak merumuskan apa yang benar-benar tertulis, dan senarai rujukan mengikut sitasi yang benar-benar digunakan. Kedua-duanya hanya tepat selepas folder isi siap.',
        buat: [
          'Selepas semua folder isi ditulis, klik kad Abstrak. Folder ini membaca ASAL folder lain, bukan artikel panduan.',
          'Tulis abstrak dalam ASAL mengikut julat patah perkataan pada kad.',
          'Klik kad Rujukan, kemudian butang **Masukkan senarai rujukan** ke RAM folder itu.',
          'Semak setiap entri dan pindahkan senarai itu ke ASAL.'
        ],
        hasil: 'Abstrak dan senarai rujukan berada dalam ASAL folder masing-masing.',
        awas: 'Jika Abstrak dibuka terlalu awal, sistem mengingatkan bahawa abstrak ditulis paling akhir. Folder Rujukan tidak menggunakan agen.',
        tuju: {
          view: 'artikel', mula: [{ khas: 'artikelAktif' }, LK(4)],
          sorot: ['#artPandu .pd-kad[data-k="abstrak"]', '#artPandu .pd-rel'], ganti: G_ART
        }
      },
      {
        id: 'draf', fasa: 3, tajuk: 'Buka Draf Akhir dan selesaikan isu',
        tempat: ['Penerbitan', 'Pandu Tulis', 'Draf Akhir'],
        tujuan: 'Draf Akhir menghimpunkan ASAL semua folder dan menyemaknya tanpa token: tajuk, jadual, rajah dan penomboran, sisa teks agen, slot yang belum diisi, bahasa, peraturan sitasi APA 7 dan abstrak.',
        buat: [
          'Klik kad **Draf Akhir**.',
          'Baca baris status: belum sedia untuk hantaran, hampir sedia, atau sedia untuk hantaran.',
          'Klik **Betulkan semua yang selamat dalam ASAL** bagi pembetulan yang tidak mengubah maksud.',
          'Bagi setiap isu yang tinggal, klik **Pergi** untuk ke tempatnya, atau **Betulkan**.',
          'Selepas membaiki ASAL, klik **Himpun semula**. Sebagai pilihan berbayar, klik **Semakan sitasi oleh agen**.'
        ],
        hasil: 'Baris status menyatakan manuskrip sedia untuk hantaran, tanpa perkara kritikal.',
        awas: 'Pembetulan dibuat pada ASAL folder, bukan pada salinan. Butang **Batalkan pembetulan terakhir** memulihkan keadaan sebelum pembetulan itu.',
        tuju: {
          view: 'artikel', mula: [{ khas: 'artikelAktif' }, LK(4), { klik: '#artPandu .pd-kad.df-kad', kecuali: '#artPandu .pd-kad.df-kad.on', pilihan: 1 }],
          sorot: ['#artPandu [data-pd="dfbetulsemua"]', '#artPandu .pd-kad.df-kad'], ganti: G_ART
        }
      },
      {
        id: 'muat', fasa: 3, tajuk: 'Muat turun manuskrip',
        tempat: ['Penerbitan', 'Pandu Tulis', 'Draf Akhir'],
        tujuan: 'Fail .docx daripada Draf Akhir ialah manuskrip yang dibawa ke templat jurnal.',
        buat: [
          'Dalam Draf Akhir, klik **Muat turun .docx (draf akhir)**.',
          'Jika masih ada perkara kritikal, sistem bertanya dahulu. Selesaikan isu itu, atau klik **Muat turun juga** jika isu tersebut memang disengajakan.'
        ],
        hasil: 'Satu fail .docx yang namanya bermula dengan Draf_Akhir, mengandungi manuskrip lengkap.',
        awas: 'Butang **Muat turun fail MS Word** di kepala halaman Penerbitan memuat turun fail kerja mentah untuk disunting dalam Word, bukan Draf Akhir.',
        tuju: {
          view: 'artikel', mula: [{ khas: 'artikelAktif' }, LK(4), { klik: '#artPandu .pd-kad.df-kad', kecuali: '#artPandu .pd-kad.df-kad.on', pilihan: 1 }],
          sorot: ['#artPandu [data-pd="dfword"]', '#artPandu .pd-kad.df-kad'], ganti: G_ART
        }
      },
      {
        id: 'hantar', fasa: 3, tajuk: 'Semakan akhir sebelum dihantar kepada jurnal', luar: true,
        tempat: ['Di luar sistem'],
        tujuan: 'Sistem berhenti pada fail .docx. Kesesuaian dengan jurnal sasaran disemak oleh Prof Dr sendiri berpandukan garis panduan pengarang jurnal itu.',
        buat: [
          'Pindahkan manuskrip ke templat jurnal sasaran dan tukar gaya rujukan jika jurnal itu tidak menggunakan APA 7.',
          'Padankan had patah perkataan, panjang abstrak dan bilangan kata kunci dengan garis panduan pengarang.',
          'Lengkapkan butiran yang tidak ditulis dalam sistem: nama dan afiliasi pengarang, penghargaan, kenyataan etika dan konflik kepentingan.',
          'Jalankan semakan persamaan teks mengikut dasar jurnal dan institusi.',
          'Baca sekali lagi setiap sitasi berbanding sumbernya, kemudian sediakan surat iringan.'
        ],
        hasil: 'Manuskrip yang mematuhi format jurnal sasaran dan sedia dimuat naik ke sistem penghantaran jurnal itu.',
        awas: 'Keputusan menghantar ialah keputusan penulis. Sistem tidak menyemak skop jurnal, templat jurnal atau kadar persamaan teks.'
      }
    ]
  }
];

/* Peta sistem: tujuh menu kerja pada reben (selain Mula) dan kerja yang dijaga oleh setiap satunya. */
export const PETA = [
  { view: 'papan', guna: 'Repositori semua artikel: muat naik PDF, rekod A hingga F, label pemboleh ubah, tapisan dan carian.', bila: 'Setiap kali ada artikel baharu, atau apabila mencari satu rekod.' },
  { view: 'harian', guna: 'Cadangan bacaan harian daripada OpenAlex, bersama rantaian artikel yang berkaitan.', bila: 'Rutin bacaan harian.' },
  { view: 'peta', guna: 'Carian ayat dalam semua PDF yang diindeks, lengkap dengan sitasi dan muka surat.', bila: 'Apabila satu dakwaan memerlukan bukti.' },
  { view: 'banding', guna: 'Dua artikel dibandingkan kepala ke kepala, bahagian demi bahagian.', bila: 'Semasa menulis sintesis kajian lepas.' },
  { view: 'tulisan', guna: 'Buku nota Bab 1 hingga Bab 5 dengan kanvas ASAL dan RAM, Bina Bab, Rujukan dan Draf Tesis.', bila: 'Setiap sesi penulisan tesis.' },
  { view: 'artikel', guna: 'Artikel jurnal dan persidangan: empat Langkah, folder Pandu Tulis dan Draf Akhir.', bila: 'Semasa menyediakan manuskrip untuk jurnal.' },
  { view: 'bengkel', guna: 'Latihan mensintesis ayat daripada beberapa sumber, bersama pustaka penanda wacana.', bila: 'Apabila perenggan masih berbunyi seperti laporan.' }
];

/* Butang yang sentiasa ada di bar atas, tidak kira paparan yang sedang dibuka. */
export const KEPALA = [
  { nama: 'Logo Repositori SLR', guna: 'Kembali ke Halaman Mula dari mana-mana paparan.' },
  { nama: 'Reben menu', guna: 'Lapan tab: Mula dan tujuh menu kerja. Pada skrin sempit, hanya tab yang sedang dibuka memaparkan namanya.' },
  { nama: 'Cip status', guna: 'Menunjukkan keadaan sambungan awan, sambungan Google Drive dan simpanan terakhir. Cip Drive boleh diklik untuk menyambung semula.' },
  { nama: 'Artikel (butang bertanda tambah)', guna: 'Mencipta rekod kosong dan membukanya terus. Pada skrin sempit, hanya tanda tambah yang dipaparkan.' },
  { nama: 'Muat naik PDF', guna: 'Memuat naik satu atau beberapa PDF; setiap fail menjadi satu rekod. Pada skrin sempit, hanya ikon anak panah ke atas yang dipaparkan.' },
  { nama: 'Menu tiga titik', guna: 'Eksport CSV dan JSON, sambungan Drive, fail Word tesis, semakan bahasa semua rekod, Tetapan dan Log keluar.' }
];
