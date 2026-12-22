import type { QuizQuestion } from './types';

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // BAB 1
  {
    id: 'q1-1',
    chapter: 1,
    topic: 'Takrif Bahasa Diraja',
    question: 'Bilakah sesuatu perhubungan kebahasaan dikategorikan sebagai bahasa diraja?',
    options: [
      'Apabila perbualan berlaku di dalam bangunan kerajaan sahaja',
      'Apabila sekurang-kurangnya salah satu pihak terdiri daripada keluarga diraja',
      'Apabila menggunakan perkataan bahasa Melayu klasik abad ke-15',
      'Apabila bercakap dengan golongan bangsawan atau ketua kampung',
    ],
    correctIndex: 1,
    explanation:
      'Menurut Bab 1 (1.1), bahasa diraja ialah bahasa yang digunakan dalam perhubungan kebahasaan apabila sekurang-kurangnya salah satu pihak terdiri daripada keluarga diraja.',
    audioText:
      'Soalan Bab satu. Bilakah sesuatu perhubungan kebahasaan dikategorikan sebagai bahasa diraja?',
    explainAudio:
      'Jawapan yang tepat ialah apabila sekurang-kurangnya salah satu pihak terdiri daripada keluarga diraja. Bahasa diraja turut dikenali sebagai bahasa istana.',
  },
  {
    id: 'q1-2',
    chapter: 1,
    topic: 'Bahasa Halus & Diraja',
    question: 'Manakah pernyataan yang paling tepat mengenai hubungan antara bahasa diraja dan bahasa halus?',
    options: [
      'Semua bahasa halus adalah bahasa diraja',
      'Bahasa diraja tidak semestinya bersifat halus',
      'Bahasa diraja adalah bahasa halus, tetapi tidak semua bahasa halus itu bahasa diraja',
      'Bahasa halus dan bahasa diraja adalah dua perkara yang terpisah sepenuhnya',
    ],
    correctIndex: 2,
    explanation:
      'Dalam Bab 1 (1.3, hlm. 2), ditegaskan bahawa bahasa diraja sentiasa halus (+ halus), namun bahasa halus yang dituturkan sesama rakyat biasa bukan bahasa diraja.',
    audioText:
      'Soalan Bab satu. Manakah pernyataan yang paling tepat mengenai hubungan antara bahasa diraja dan bahasa halus?',
    explainAudio:
      'Betul atau tidak, ingat prinsip utama ini: Bahasa diraja adalah bahasa yang halus, tetapi tidak semua bahasa halus itu bahasa diraja.',
  },
  {
    id: 'q1-3',
    chapter: 1,
    topic: 'Cogan Kata Bahasa Jiwa Bangsa',
    question: 'Apakah maksud asal perkataan "bangsa" dalam ungkapan lama "bahasa jiwa bangsa" menurut buku ini?',
    options: [
      'Kumpulan etnik yang tinggal di rantau Asia Tenggara',
      'Negara yang merdeka dan berdaulat',
      'Asal usul atau taraf pendidikan seseorang dari segi adab tertib dan sopan santun',
      'Kaum kerabat istana yang memerintah sesebuah negeri',
    ],
    correctIndex: 2,
    explanation:
      'Sebelum menjadi cogan kata DBP yang merujuk kepada negara (nation), perkataan "bangsa" dalam ungkapan itu menggambarkan asal usul, taraf pendidikan, dan budi bahasa seseorang (hlm. 2–3).',
    audioText:
      'Soalan Bab satu. Apakah maksud asal perkataan bangsa dalam ungkapan lama bahasa jiwa bangsa menurut buku ini?',
    explainAudio:
      'Dahulu, bangsa dalam ungkapan tersebut merujuk kepada asal usul dan taraf pendidikan seseorang dari segi adab tertib dan sopan santun, sebelum berkembang melambangkan negara.',
  },
  {
    id: 'q1-4',
    chapter: 1,
    topic: 'Diglosia Bahasa Melayu',
    question: 'Apakah rumusan Asmah Haji Omar bagi ciri Bahasa Diraja dalam sistem diglosia Bahasa Melayu?',
    options: [
      '(+ standard – halus)',
      '(– standard, kasar)',
      '(± standard + halus)',
      '(– standard + kasar)',
    ],
    correctIndex: 2,
    explanation:
      'Pada halaman 5, dirumuskan bahawa Bahasa Diraja ialah (± standard + halus) kerana ada variasi standard dan dialek istana, tetapi sentiasa bersifat halus.',
    audioText:
      'Soalan Bab satu. Apakah rumusan Asmah Haji Omar bagi ciri Bahasa Diraja dalam sistem diglosia Bahasa Melayu?',
    explainAudio:
      'Bahasa Diraja dirumuskan sebagai tambah tolak standard, tambah halus — kerana wujud variasi standard dan dialek istana, namun kesemuanya tetap halus.',
  },

  // BAB 2
  {
    id: 'q2-1',
    chapter: 2,
    topic: 'Eufemisme',
    question: 'Dalam perbendaharaan kata diraja lama, apakah makna eufemisme bagi perkataan "perlindungan"?',
    options: [
      'Tempat berlindung daripada musuh',
      'Bilik tidur diraja',
      'Tandas atau jamban',
      'Kota pertahanan istana',
    ],
    correctIndex: 2,
    explanation:
      'Pada halaman 9 (Bab 2, 2.2.2), kata perlindungan adalah kiasan halus (eufemisme) yang dalam bahasa diraja lama bermaksud jamban atau tandas.',
    audioText:
      'Soalan Bab dua. Dalam perbendaharaan kata diraja lama, apakah makna eufemisme bagi perkataan perlindungan?',
    explainAudio:
      'Dalam bahasa biasa, perlindungan bermaksud tempat berteduh. Tetapi sebagai kiasan halus bahasa diraja lama, ia bermaksud jamban atau tandas.',
  },
  {
    id: 'q2-2',
    chapter: 2,
    topic: 'Penambah per-',
    question: 'Mengapakah bahasa diraja lebih cenderung memilih "mempertinggi" dan "memperbesar" berbanding "meninggikan" dan "membesarkan"?',
    options: [
      'Kerana akhiran -kan dilarang sama sekali dalam istana',
      'Kerana awalan per- membawa gema keseriusan, kemegahan, dan keagungan',
      'Kerana awalan per- menjadikan ayat lebih pendek',
      'Kerana perkataan itu berasal daripada bahasa Arab',
    ],
    correctIndex: 1,
    explanation:
      'Menurut Bab 2 (2.3.1.1, hlm. 10–11), per- dan -kan sama-sama bermakna sebab-musabab, tetapi per- membawa gema keseriusan, kemegahan, dan keagungan.',
    audioText:
      'Soalan Bab dua. Mengapakah bahasa diraja lebih cenderung memilih mempertinggi dan memperbesar berbanding meninggikan dan membesarkan?',
    explainAudio:
      'Walaupun kedua-duanya membawa makna sebab-musabab, awalan per menghasilkan gema keseriusan, kemegahan dan keagungan yang sesuai dengan suasana diraja.',
  },
  {
    id: 'q2-3',
    chapter: 2,
    topic: 'Akhiran -nda/-anda',
    question: 'Manakah antara ciri berikut yang TIDAK WAJIB bagi penggunaan akhiran hormatan -nda/-anda?',
    options: [
      'Mesra (+ mesra)',
      'Hormat (+ hormat)',
      'Pangkat umur (+ pangkat umur)',
      'Hubungan kekeluargaan (± hubungan kekeluargaan)',
    ],
    correctIndex: 3,
    explanation:
      'Pada halaman 13, hubungan kekeluargaan ditandai (±) iaitu tidak wajib — dua orang Sultan yang tiada pertalian darah tetap boleh menggunakan kakanda, adinda, atau ayahanda.',
    audioText:
      'Soalan Bab dua. Manakah antara ciri berikut yang tidak wajib bagi penggunaan akhiran hormatan n-d-a atau a-n-d-a?',
    explainAudio:
      'Ciri yang tidak wajib ialah hubungan kekeluargaan! Yang wajib hanyalah mesra, hormat, dan mengikut pangkat umur.',
  },
  {
    id: 'q2-4',
    chapter: 2,
    topic: 'Pemulukan & Pendinaan',
    question: 'Apakah makna asal perkataan "duli" dalam ungkapan "ke bawah duli"?',
    options: ['Takhta', 'Debu', 'Mahkota', 'Payung kuning'],
    correctIndex: 1,
    explanation:
      'Menurut Bab 2 (2.5, hlm. 17), perkataan "duli" bermakna "debu", melambangkan rakyat hanya layak menyembah debu tapak kaki baginda.',
    audioText:
      'Soalan Bab dua. Apakah makna asal perkataan duli dalam ungkapan ke bawah duli?',
    explainAudio:
      'Perkataan duli asalnya bermaksud debu. Ia menggambarkan ciri pemulukan terhadap Raja dan pendinaan terhadap diri penutur pada masa yang sama.',
  },

  // BAB 3
  {
    id: 'q3-1',
    chapter: 3,
    topic: 'Gerak Rujukan',
    question: 'Berapakah jenis gerak rujukan yang wujud dalam bahasa diraja?',
    options: [
      'Satu sahaja (bawah ke atas)',
      'Dua sahaja (bawah ke atas dan atas ke bawah)',
      'Tiga (bawah ke atas, atas ke bawah, dan setara)',
      'Empat mengikut negeri masing-masing',
    ],
    correctIndex: 1,
    explanation:
      'Dalam Bab 3 (3.2, hlm. 19), ditegaskan bahawa bahasa diraja hanya ada dua gerak rujukan iaitu dari bawah ke atas dan dari atas ke bawah. Gerak rujukan setara tidak wujud.',
    audioText:
      'Soalan Bab tiga. Berapakah jenis gerak rujukan yang wujud dalam bahasa diraja?',
    explainAudio:
      'Berbeza dengan bahasa biasa yang ada tiga gerak rujukan, bahasa diraja hanya ada dua: dari bawah ke atas dan dari atas ke bawah. Gerak setara tidak berlaku.',
  },
  {
    id: 'q3-2',
    chapter: 3,
    topic: 'Penggandaan Ganti Nama',
    question: 'Manakah penggunaan penggandaan ganti nama diraja yang SALAH dan dianggap tidak tahu adat?',
    options: [
      'patik-patik sekalian',
      'Baginda-baginda semua',
      'Tuanku-tuanku sekalian',
      'Duli-duli Yang Maha Mulia',
    ],
    correctIndex: 2,
    explanation:
      'Menurut Bab 3 (hlm. 22), beta dan tuanku tidak pernah digandakan. Menyebut "tuanku-tuanku" dianggap tidak tahu adat; sebutlah satu per satu.',
    audioText:
      'Soalan Bab tiga. Manakah penggunaan penggandaan ganti nama diraja yang salah dan dianggap tidak tahu adat?',
    explainAudio:
      'Tuanku tidak pernah digandakan menjadi tuanku-tuanku, begitu juga beta. Sebaliknya, sebutlah satu per satu seperti Tuanku bersama dengan Tuanku Sultanah.',
  },
  {
    id: 'q3-3',
    chapter: 3,
    topic: 'Ganti Nama Diri Pertama',
    question: 'Apabila merujuk kepada diri sendiri dan Raja Permaisuri, bagaimanakah cara seorang Raja menyebutnya?',
    options: [
      'Beta-beta sekalian',
      'Kami berdua',
      'Beta dan Raja Permaisuri Agong / Beta dan Sultanah',
      'Patik dan Permaisuri',
    ],
    correctIndex: 2,
    explanation:
      'Beta tidak boleh digandakan (hlm. 22), maka baginda akan menyebut satu per satu seperti "Beta dan Raja Permaisuri Agong" atau "Beta dan Sultanah".',
    audioText:
      'Soalan Bab tiga. Apabila merujuk kepada diri sendiri dan Raja Permaisuri, bagaimanakah cara seorang Raja menyebutnya?',
    explainAudio:
      'Kerana beta tidak boleh digandakan, Raja akan menyebut satu per satu seperti Beta dan Raja Permaisuri Agong atau Beta dan Sultanah.',
  },
  {
    id: 'q3-4',
    chapter: 3,
    topic: 'Sebutan Lama',
    question: 'Siapakah yang dahulunya disapa oleh Raja dengan gelaran "Mamak" atau "mamanda"?',
    options: ['Panglima perang', 'Bendahara', 'Pedagang asing', 'Tukang istana'],
    correctIndex: 1,
    explanation:
      'Pada halaman 21–22, "Mamak" atau "Mamak Bendahara" digunakan Raja terhadap Bendahara kerana biasanya lebih tua dan boleh memberi nasihat kepada Raja.',
    audioText:
      'Soalan Bab tiga. Siapakah yang dahulunya disapa oleh Raja dengan gelaran Mamak atau mamanda?',
    explainAudio:
      'Gelaran Mamak atau mamanda digunakan oleh Raja kepada Bendahara, iaitu pembesar yang lazimnya lebih berusia dan berperanan menasihati Raja.',
  },

  // BAB 4
  {
    id: 'q4-1',
    chapter: 4,
    topic: 'Pelawaan',
    question: 'Bagaimanakah cara yang betul bagi seorang rakyat menjemput Raja untuk makan?',
    options: [
      'Sila santap, Tuanku.',
      'Jemput makan, Tuanku.',
      'Patik mohon Tuanku santap.',
      'Mari santap bersama patik, Tuanku.',
    ],
    correctIndex: 2,
    explanation:
      'Menurut Bab 4 (4.8, hlm. 31), hanya Raja boleh mempelawa menggunakan kata sila atau jemput. Rakyat tidak mempelawa Raja, sebaliknya memohon: "Patik mohon Tuanku santap."',
    audioText:
      'Soalan Bab empat. Bagaimanakah cara yang betul bagi seorang rakyat menjemput Raja untuk makan?',
    explainAudio:
      'Jangan pakai sila atau jemput kepada Raja! Rakyat sentiasa memohon, maka ayat yang betul ialah Patik mohon Tuanku santap.',
  },
  {
    id: 'q4-2',
    chapter: 4,
    topic: 'Penyangkalan',
    question: 'Bagaimanakah rakyat menyatakan ketidaksetujuan terhadap sesuatu perkara dalam komunikasi dengan Raja?',
    options: [
      'Tidak benar itu, Tuanku.',
      'Harap diampun, Tuanku.',
      'Patik membantah titah Tuanku.',
      'Patik kurang bersetuju dengan pendapat Tuanku.',
    ],
    correctIndex: 1,
    explanation:
      'Dalam Bab 4 (4.10, hlm. 32), secara lahir tidak ada konsep menyangkal terhadap Raja. Rakyat menggunakan permohonan ampun seperti "Harap diampun, Tuanku." atau "Mohon diampun, Tuanku."',
    audioText:
      'Soalan Bab empat. Bagaimanakah rakyat menyatakan ketidaksetujuan terhadap sesuatu perkara dalam komunikasi dengan Raja?',
    explainAudio:
      'Rakyat tidak menyangkal secara terus. Sebaliknya, gunakan permohonan ampun yang halus seperti Harap diampun, Tuanku atau Mohon diampun, Tuanku.',
  },
  {
    id: 'q4-3',
    chapter: 4,
    topic: 'berkirim sembah vs berkirim salam',
    question: 'Mengapakah ungkapan "berkirim sembah" lebih digemari dalam konteks diraja berbanding "berkirim salam"?',
    options: [
      'Kerana berkirim salam hanya untuk tulisan surat rasmi',
      'Kerana sembah berasal dari Alam Melayu dan membayangkan adanya tatatingkat',
      'Kerana perkataan salam sukar disebut dalam bahasa istana',
      'Kerana sembah membawa maksud taraf yang sama rata',
    ],
    correctIndex: 1,
    explanation:
      'Pada halaman 33, dijelaskan bahawa sembah berasal dari Alam Melayu (lebih lama bertapak) dan menggambarkan tatatingkat, sedangkan salam dari alam Arab-Islam menunjukkan taraf sama rata.',
    audioText:
      'Soalan Bab empat. Mengapakah ungkapan berkirim sembah lebih digemari dalam konteks diraja berbanding berkirim salam?',
    explainAudio:
      'Kata sembah berasal dari Alam Melayu dan membayangkan tatatingkat kehormatan, sedangkan salam berasal dari alam Arab-Islam yang menggambarkan taraf sama rata.',
  },
  {
    id: 'q4-4',
    chapter: 4,
    topic: 'Pemerian',
    question: 'Golongan kata pemerian manakah yang hampir TIDAK wujud dalam bahasa diraja?',
    options: [
      'Kata penamaan (kata nama)',
      'Kata perbuatan (kata kerja)',
      'Kata keadaan (seperti murka, gering, mangkat)',
      'Kata sifat (adjektif)',
    ],
    correctIndex: 3,
    explanation:
      'Menurut Bab 4 (4.12, hlm. 34), ungkapan pemerian diraja hanya terdiri daripada penamaan, perbuatan, dan keadaan. Ungkapan sifat hampir tiada.',
    audioText:
      'Soalan Bab empat. Golongan kata pemerian manakah yang hampir tidak wujud dalam bahasa diraja?',
    explainAudio:
      'Bahasa diraja mempunyai kata nama, kata kerja dan kata keadaan yang khusus, tetapi ungkapan sifat hampir tiada dan menggunakan bahasa biasa.',
  },

  // BAB 5
  {
    id: 'q5-1',
    chapter: 5,
    topic: 'Evolusi Kata',
    question: 'Apakah yang berlaku kepada perkataan "sabda" dalam perkembangan bahasa Melayu menurut Bab 5?',
    options: [
      'Gugur sepenuhnya dan tidak digunakan lagi',
      'Berubah tempat daripada bahasa diraja kepada bahasa keagamaan',
      'Menggantikan perkataan titah dalam semua upacara rasmi',
      'Hanya digunakan dalam dialek istana Perak',
    ],
    correctIndex: 1,
    explanation:
      'Pada halaman 37, dinyatakan bahawa perkataan sabda tidak gugur daripada perbendaharaan kata, tetapi konteks penggunaannya berubah kepada bahasa keagamaan manakala titah kekal dalam bahasa diraja.',
    audioText:
      'Soalan Bab lima. Apakah yang berlaku kepada perkataan sabda dalam perkembangan bahasa Melayu menurut Bab lima?',
    explainAudio:
      'Sabda tidak hilang, tetapi beralih konteks daripada bahasa istana kepada bahasa keagamaan. Perkataan titah pula kekal digunakan dalam bahasa diraja.',
  },
  {
    id: 'q5-2',
    chapter: 5,
    topic: 'Pengikisan Kata',
    question: 'Pasangan manakah yang gugur daripada bahasa diraja kerana wujudnya pasangan seerti yang kekal?',
    options: [
      'ulu dan jemala',
      'ayapan (→ santapan) dan pacal (→ patik)',
      'titah dan kurnia',
      'beta dan tuanku',
    ],
    correctIndex: 1,
    explanation:
      'Pada halaman 37, dijelaskan bahawa ayapan (seerti dengan santapan) dan pacal (seerti dengan patik) gugur begitu sahaja, manakala santapan dan patik terus kekal.',
    audioText:
      'Soalan Bab lima. Pasangan manakah yang gugur daripada bahasa diraja kerana wujudnya pasangan seerti yang kekal?',
    explainAudio:
      'Ayapan dan pacal gugur kerana bahasa diraja sudah mempunyai kata seerti iaitu santapan dan patik yang terus kekal sehingga hari ini.',
  },
  {
    id: 'q5-3',
    chapter: 5,
    topic: 'Zaman Pembentukan',
    question: 'Pada abad keberapakah bahasa Melayu diraja terbentuk dan terhablur menurut kesimpulan buku ini?',
    options: [
      'Abad ke-10 dan ke-11',
      'Abad ke-17 dan ke-18',
      'Abad ke-19 dan ke-20',
      'Abad ke-21',
    ],
    correctIndex: 1,
    explanation:
      'Dalam Bab 5 (hlm. 36), ditegaskan bahawa bahasa Melayu klasik seperti dalam Sejarah Melayu bertarikh sekitar abad ke-17 dan ke-18 menjadi asas pembentukan bahasa Melayu diraja.',
    audioText:
      'Soalan Bab lima. Pada abad keberapakah bahasa Melayu diraja terbentuk dan terhablur menurut kesimpulan buku ini?',
    explainAudio:
      'Bahasa Melayu diraja terbentuk dan terhablur sekitar abad ketujuh belas dan kelapan belas, iaitu zaman keagungan kesultanan Melayu.',
  },
  {
    id: 'q5-4',
    chapter: 5,
    topic: 'Gelaran Diraja',
    question: 'Apakah gelaran umum bagi Tengku Mahkota atau Raja Muda di kebanyakan negeri di Malaysia?',
    options: [
      'Duli Yang Maha Mulia',
      'Duli Yang Teramat Mulia',
      'Yang Amat Berhormat',
      'Seri Paduka Baginda',
    ],
    correctIndex: 1,
    explanation:
      'Pada halaman 38, Tengku Mahkota atau Raja Muda pada amnya dirujuk sebagai Duli Yang Teramat Mulia (dengan kelainan negeri seperti di Johor dan Perak).',
    audioText:
      'Soalan Bab lima. Apakah gelaran umum bagi Tengku Mahkota atau Raja Muda di kebanyakan negeri di Malaysia?',
    explainAudio:
      'Pada amnya, Tengku Mahkota atau Raja Muda bergelar Duli Yang Teramat Mulia. Namun terdapat kelainan mengikut adat negeri tertentu.',
  },
];
