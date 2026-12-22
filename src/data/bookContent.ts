import type { ChapterData } from './types';

export const BOOK_METADATA = {
  title: 'Bahasa Diraja',
  edition: 'Edisi Baharu',
  author: "Prof. Emeritus Dato' Dr. Hajah Asmah Haji Omar",
  publisher: 'Dewan Bahasa dan Pustaka, Kuala Lumpur',
  history: 'Cetakan Pertama 1985 · Edisi Baharu 2004 · Cetakan Kedua 2016',
  isbn: '978-983-62-8095-2',
  forewordQuote:
    'Bahasa Diraja merupakan salah satu ciri komunikasi di kalangan keturunan raja dan kerabatnya sama ada dalam situasi rasmi atau tidak rasmi. Ia merupakan warisan kebudayaan Melayu yang mencerminkan kehalusan, sopan santun dan adab tertib yang tinggi dalam komunikasi keluarga diraja.',
  forewordAuthor: "Dato' Haji A. Aziz Deraman",
  forewordRole: 'Ketua Pengarah, Dewan Bahasa dan Pustaka (2003)',
  prefaceQuote:
    'Pemahaman akan bahasa diraja berguna bagi sesiapa juga di Malaysia ini, kerana pada ketika-ketika tertentu kita akan berada dalam konteks yang memerlukan kemahiran dalam penggunaan kod-kod itu.',
  prefaceAuthor: 'Asmah Haji Omar',
  prefaceRole: 'Profesor Linguistik Melayu, Universiti Malaya',
  welcomeAudio:
    'Selamat datang ke laman pembelajaran interaktif Bahasa Diraja, berdasarkan karya Prof. Emeritus Dato Doktor Hajah Asmah Haji Omar, terbitan Dewan Bahasa dan Pustaka. Di sini, anda boleh mempelajari Bab satu hingga Bab lima, meneliti Lampiran satu, mendengar penerangan suara Bahasa Melayu pada setiap petak, menjawab kuiz, serta bertanya terus di Ruang Bertanya. Jika anda berkata buka bab dua, laman ini akan terus membukakan Bab dua untuk anda.',
};

export const CHAPTERS: ChapterData[] = [
  {
    id: 'bab-1',
    number: 1,
    shortTitle: 'Pengenalan',
    title: 'Pengenalan Bahasa Diraja',
    pages: 'hlm. 1–5',
    subtitle:
      'Memahami takrif bahasa diraja, perbezaannya dengan bahasa biasa dan bahasa halus, konteks rasmi, serta konsep diglosia dalam bahasa Melayu.',
    introAudio:
      'Bab satu membincangkan Pengenalan Bahasa Diraja. Anda akan mengenali apa itu bahasa istana, bagaimana ia berbeza daripada bahasa biasa dan bahasa halus, di mana ia digunakan, serta bagaimana variasi bahasa diraja membentuk diglosia bahasa Melayu.',
    cards: [
      {
        id: 'bab-1-1.1',
        code: '1.1',
        title: 'Takrif Bahasa Diraja',
        pages: 'hlm. 1',
        summary:
          'Bahasa diraja ialah bahasa yang digunakan dalam perhubungan kebahasaan apabila sekurang-kurangnya salah satu pihak terdiri daripada keluarga diraja. Istilah lain yang lazim digunakan ialah bahasa istana.',
        points: [
          'Berlaku apabila Raja, Permaisuri, atau kerabat diraja terlibat sebagai penutur, pendengar, atau pihak yang diperkatakan.',
          'Mempunyai ciri-ciri khusus yang membezakannya dengan bahasa bukan diraja.',
          'Juga dikenali sebagai bahasa istana.',
        ],
        readText:
          'Satu perpuluhan satu. Takrif Bahasa Diraja. Yang dimaksudkan dengan bahasa diraja ialah bahasa yang digunakan dalam perhubungan kebahasaan di mana sekurang-kurangnya salah satu pihak itu terdiri daripada keluarga diraja. Istilah lain untuk bahasa diraja ini ialah bahasa istana.',
        explainText:
          'Secara mudah, bila kita bercakap atau menulis melibatkan keluarga diraja — sama ada dengan Sultan, Permaisuri, atau kerabat baginda — kita perlu memakai bahasa diraja. Bahasa ini tidak dipakai sewenang-wenangnya sesama orang biasa, kerana ia ada ciri khusus yang menandakan rasa hormat kepada institusi diraja.',
      },
      {
        id: 'bab-1-1.2',
        code: '1.2',
        title: 'Bahasa Diraja dan Bahasa Bukan Diraja',
        pages: 'hlm. 1–2',
        summary:
          'Bahasa bukan diraja ialah bahasa yang tidak terikat kepada sekatan-sekatan diraja. Bahasa ini biasanya dikenali sebagai bahasa biasa atau bahasa orang kebanyakan.',
        points: [
          'Kedua-dua ragam ini berkongsi sebahagian besar ciri bersama (common core) dari segi perbendaharaan kata dan peraturan nahu.',
          'Perbezaan utamanya terletak pada perbendaharaan kata dan ungkapan khusus yang hanya terdapat dalam bahasa diraja.',
        ],
        readText:
          'Satu perpuluhan dua. Bahasa Diraja dan Bahasa Bukan Diraja. Bahasa bukan diraja ialah bahasa yang digunakan dalam perhubungan yang tidak dihadapkan kepada sekatan-sekatan diraja. Bahasa diraja dan bahasa bukan diraja memiliki teras bersama dari segi kosa kata dan peraturan nahu. Perbezaannya terletak pada kata dan ungkapan khusus.',
        explainText:
          'Jangan risau, bahasa diraja bukanlah bahasa asing yang baru sama sekali! Tatabahasa dan kebanyakan perkataannya sama sahaja dengan bahasa Melayu yang kita tuturkan setiap hari. Bezanya cuma ada segelintir kata dan ungkapan tertentu — contohnya santap untuk makan, beradu untuk tidur, dan patik sebagai ganti nama diri pertama.',
      },
      {
        id: 'bab-1-1.3',
        code: '1.3',
        title: 'Bahasa Halus dan Bahasa Diraja',
        pages: 'hlm. 2–3',
        summary:
          'Bahasa diraja adalah bahasa yang halus, tetapi tidak semua bahasa halus itu bahasa diraja. Dalam pandangan orang Melayu, bahasa mencerminkan adab tertib dan pendidikan seseorang.',
        points: [
          'Bahasa halus memilih kata-kata yang sopan santun walau dalam keadaan apa sekalipun.',
          'Simpulan "tak tahu bahasa" merujuk kepada seseorang yang tidak tahu adab kesopanan Melayu, bukan tidak pandai bercakap.',
          'Cogan kata "Bahasa Jiwa Bangsa" asalnya menggambarkan taraf pendidikan dan adab tertib ("bangsa" = asal usul/pendidikan), dan kini melambangkan negara yang berdaulat.',
          'Ungkapan lain yang membawa pengertian serupa ialah "Bahasa Menunjukkan Bangsa".',
        ],
        callout: {
          label: 'Prinsip Utama',
          text: 'Bahasa diraja pasti bahasa halus, tetapi bahasa halus yang digunakan sesama orang kebanyakan bukan bahasa diraja.',
        },
        readText:
          'Satu perpuluhan tiga. Bahasa Halus dan Bahasa Diraja. Bahasa diraja adalah bahasa yang halus, tetapi tidak semua bahasa halus itu bahasa diraja. Bahasa halus digunakan dengan penuh sopan santun dan adab tertib. Dalam budaya Melayu, ungkapan tak tahu bahasa bermaksud tidak tahu bercakap dan berkelakuan menurut adat kesopanan.',
        explainText:
          'Bayangkan anda bercakap dengan datuk atau guru dengan lembut dan sopan — itu ialah bahasa halus, tetapi bukan bahasa diraja. Bahasa diraja adalah subset khas kepada bahasa halus. Satu lagi perkara menarik dalam buku ini ialah makna asal "Bahasa Jiwa Bangsa": dahulu, "bangsa" bermaksud adab dan pendidikan seseorang, sebelum berkembang menjadi lambang negara Malaysia.',
      },
      {
        id: 'bab-1-1.4',
        code: '1.4',
        title: 'Konteks Penggunaan Bahasa Diraja',
        pages: 'hlm. 3',
        summary:
          'Bahasa diraja digunakan dalam komunikasi tak bersahaja (formal), sama ada dalam upacara rasmi mahupun dalam hubungan sosial.',
        points: [
          'Upacara rasmi — Komunikasi sehala: ucapan mengalu-alukan atau menyanjungi Raja (Yang di-Pertuan Agong, Sultan, Raja, Permaisuri), serta titah ucapan daripada pihak Raja.',
          'Hubungan sosial — Komunikasi dua hala: perbualan sesama keluarga diraja, antara Raja dengan rakyat, serta dalam mesyuarat terbatas seperti Majlis Raja-raja.',
        ],
        table: {
          caption: 'Jenis Komunikasi Bahasa Diraja',
          headers: ['Situasi', 'Bentuk Komunikasi', 'Contoh'],
          rows: [
            ['Upacara rasmi', 'Sehala & Dua hala', 'Ucapan persembahan, titah rasmi baginda'],
            ['Hubungan sosial', 'Dua hala', 'Perbualan keluarga diraja, Raja dengan rakyat'],
            ['Konteks terbatas', 'Dua hala', 'Mesyuarat Majlis Raja-raja'],
          ],
        },
        readText:
          'Satu perpuluhan empat. Konteks Penggunaan Bahasa Diraja. Bahasa diraja digunakan dalam komunikasi formal, baik dalam upacara rasmi mahupun hubungan sosial. Dalam upacara rasmi wujud komunikasi sehala dan dua hala. Dalam konteks terbatas, ia turut digunakan dalam mesyuarat Majlis Raja-raja.',
        explainText:
          'Bahasa diraja tidak terhad kepada majlis istiadat di balairung seri sahaja. Apabila Raja berbual dengan ahli keluarga baginda sendiri, atau apabila Sultan dari negeri berbeza bersidang dalam Majlis Raja-raja, bahasa diraja tetap digunakan. Perbezaannya ialah sama ada komunikasi itu sehala seperti ucapan, ataupun dua hala seperti perbualan.',
      },
      {
        id: 'bab-1-1.5',
        code: '1.5',
        title: 'Variasi Bahasa Diraja dan Diglosia Bahasa Melayu',
        pages: 'hlm. 3–5',
        summary:
          'Setiap negeri di Semenanjung Malaysia yang beraja mempunyai kelainan dialek istana tersendiri seperti Kedah, Kelantan, Terengganu, dan Perak, namun perbezaannya terhad pada penyebutan kerana kosa kata diraja terhad jumlahnya.',
        points: [
          'Bahasa diraja standard digunakan dalam tulisan, upacara rasmi, dan apabila Raja daripada negeri berlainan berkomunikasi sesama baginda.',
          'Diglosia bermaksud pemisahan kedudukan variasi bahasa yang menunjukkan pertentangan halus-kasar dan standard-bukan standard.',
          'Penyimpulan Asmah Haji Omar: Bahasa Diraja bersifat (± standard + halus), manakala Bahasa Bukan Diraja boleh bersifat (– standard, halus) atau kasar.',
        ],
        table: {
          caption: 'Rumusan Diglosia Bahasa Melayu (hlm. 5)',
          headers: ['Ragam Bahasa', 'Ciri Standard', 'Ciri Kehalusan'],
          rows: [
            ['Bahasa Diraja', '± standard (ada standard & dialek istana)', '+ halus (sentiasa halus)'],
            ['Bahasa Bukan Diraja', '– standard (ada standard & dialek daerah)', 'halus atau kasar'],
          ],
        },
        readText:
          'Satu perpuluhan lima. Variasi-variasi Bahasa Diraja dan Diglosia Bahasa Melayu. Bahasa diraja mempunyai kelainan dialek seperti dialek Kedah, Kelantan, Terengganu dan Perak. Kelainan standard digunakan dalam tulisan dan upacara rasmi. Diglosia merujuk kepada pemisahan variasi bahasa halus dan kasar serta standard dan bukan standard.',
        explainText:
          'Tahukah anda, istana Kedah dan istana Kelantan mempunyai sedikit kelainan sebutan bahasa diraja? Namun kerana kosa kata diraja itu terhad, mereka tetap berkongsi asas yang sama. Apabila Sultan-sultan dari negeri berbeza bertemu dalam majlis rasmi, baginda menggunakan bahasa diraja standard. Konsep pembahagian tahap bahasa seperti ini dipanggil diglosia.',
      },
    ],
  },
  {
    id: 'bab-2',
    number: 2,
    shortTitle: 'Ciri-ciri Khusus',
    title: 'Ciri-ciri Khusus',
    pages: 'hlm. 6–17',
    subtitle:
      'Meneliti rutin bahasa, makna denotasi dan konotasi, eufemisme, penambah per- dan akhiran -nda/-anda, ciri pengulangan, serta pemulukan dan pendinaan.',
    introAudio:
      'Selamat datang ke Bab dua, Ciri-ciri Khusus Bahasa Diraja. Dalam bab yang penting ini, kita akan mempelajari rutin bahasa, kata leksis dan kiasan halus, kehebatan imbuhan per dan akhiran n-d-a seperti anakanda dan adinda, ciri pengulangan dalam teks klasik, serta konsep pemulukan dan pendinaan.',
    cards: [
      {
        id: 'bab-2-2.1',
        code: '2.1',
        title: 'Gambaran Ciri-ciri Khusus Bahasa Diraja',
        pages: 'hlm. 6',
        summary:
          'Bahasa Melayu diraja mematuhi peraturan nahu dan bunyi bahasa Melayu am, tetapi dibezakan oleh ungkapan, perbendaharaan kata, kecenderungan nahu, ciri pengulangan, serta pemulukan dan pendinaan.',
        readText:
          'Dua perpuluhan satu. Ciri-ciri Khusus Bahasa Diraja. Bahasa Melayu diraja mempunyai peraturan nahu dan bunyi bahasa Melayu. Yang membezakannya daripada bahasa biasa ialah ungkapan dan perbendaharaan kata tertentu, kecenderungan kepada bentuk nahu tertentu, ciri pengulangan, serta pemulukan dan pendinaan.',
        explainText:
          'Ada empat penanda besar yang menjadikan sesuatu ayat itu berbunyi seperti bahasa diraja: pertama, rutin dan kata leksisnya; kedua, imbuhan tertentu seperti per- dan akhiran -nda; ketiga, pengulangan kata yang sengaja diterima; dan keempat, sifat memuliakan Raja sambil merendahkan diri sendiri.',
      },
      {
        id: 'bab-2-2.2.1',
        code: '2.2.1',
        title: 'Rutin Bahasa (Linguistic Routines)',
        pages: 'hlm. 6–7',
        summary:
          'Rutin bahasa ialah ungkapan yang sudah jumud (tidak berubah bentuknya) dan digunakan dalam konteks tertentu seperti memberi penghormatan, memulakan sembah, atau mengucapkan terima kasih.',
        examples: [
          { phrase: 'Daulat Tuanku!', meaning: 'Pengisytiharan dan ucapan junjung taat setia', direction: 'B → A' },
          { phrase: 'Ampun Tuanku!', meaning: 'Pembuka bicara atau penggerak sembah', direction: 'B → A' },
          {
            phrase: 'Ampun Tuanku beribu-ribu ampun, sembah patik mohon diampun.',
            meaning: 'Memulakan sembah dalam majlis rasmi',
            direction: 'B → A',
          },
          { phrase: 'Menjunjung Duli Tuanku!', meaning: 'Menyatakan penghormatan tertinggi', direction: 'B → A' },
          { phrase: 'Junjung kasih, Tuanku!', meaning: 'Mengucapkan terima kasih kepada Raja', direction: 'B → A' },
          {
            phrase: 'Ampun Tuanku, mana titah patik junjung!',
            meaning: 'Menyatakan persetujuan mematuhi perintah',
            direction: 'B → A',
          },
          {
            phrase: 'Patik mohon limpah perkenan Duli Tuanku.',
            meaning: 'Memohon keizinan Raja',
            direction: 'B → A',
          },
        ],
        readText:
          'Dua perpuluhan dua perpuluhan satu. Rutin Bahasa. Contoh rutin bahasa diraja ialah: Daulat Tuanku! Ampun Tuanku! Ampun Tuanku beribu-ribu ampun, sembah patik mohon diampun. Menjunjung Duli Tuanku! Junjung kasih, Tuanku! Ampun Tuanku, mana titah patik junjung! Dan Patik mohon limpah perkenan Duli Tuanku.',
        explainText:
          'Rutin bahasa ini ibarat skrip tetap yang tidak boleh ditukar sesuka hati. Bila anda hendak ucap terima kasih kepada Sultan, kita tidak kata terima kasih Tuanku, sebaliknya kita ucapkan Junjung kasih, Tuanku! Bila hendak mulakan bicara, kita ucap Ampun Tuanku! Setiap rutin hadir bersama intonasi penuh yang tertib.',
      },
      {
        id: 'bab-2-2.2.2',
        code: '2.2.2',
        title: 'Perbendaharaan Kata Leksis, Polifungsi & Eufemisme',
        pages: 'hlm. 7–9',
        summary:
          'Kata leksis mempunyai makna denotasi (makna kamus) dan konotasi (makna mengikut konteks). Kosa kata diraja terhad jumlahnya, kebanyakannya berasal dari bahasa klasik abad ke-17 dan ke-18 seperti Sejarah Melayu dan Hikayat Hang Tuah.',
        points: [
          'Polifungsi (satu kata, pelbagai makna): bersemayam (1. duduk di atas takhta; 2. tinggal di istana), bertitah (1. berkata/berucap; 2. menurunkan perintah).',
          'Eufemisme (kiasan halus) memberi wajah baik kepada makna yang buruk: buang (bunuh), sudah hilang (meninggal dunia), perlindungan (tandas/jamban).',
          'Ungkapan jumud yang lazim ditemui: datanglah peredaran dunia, derma kurnia, limpah perkenan, mencemar duli, berkirim sembah.',
        ],
        examples: [
          { phrase: 'datanglah peredaran dunia', meaning: 'Meninggal dunia', direction: 'Klasik' },
          { phrase: 'derma kurnia', meaning: 'Pemberian, jasa bakti', direction: 'A → B' },
          { phrase: 'limpah perkenan', meaning: 'Izin atau persetujuan Raja', direction: 'A → B' },
          { phrase: 'mencemar duli', meaning: 'Datang atau berkunjung (oleh Raja)', direction: 'A → B' },
          { phrase: 'berkirim sembah', meaning: 'Berkirim salam antara kerabat/Raja', direction: 'Klasik' },
        ],
        readText:
          'Dua perpuluhan dua perpuluhan dua. Perbendaharaan Kata Leksis. Contoh perkataan yang mempunyai pelbagai makna ialah bersemayam yang bermaksud duduk atau tinggal, serta bertitah yang bermaksud berkata atau menurunkan perintah. Bahasa diraja juga menggunakan eufemisme seperti buang yang bermaksud bunuh, sudah hilang yang bermaksud meninggal dunia, dan perlindungan yang bermaksud tandas.',
        explainText:
          'Kerana jumlah kata istana ini sedikit, satu perkataan sering membawa dua maksud. Contohnya bersemayam boleh jadi duduk di takhta atau tinggal di istana. Selain itu, orang Melayu sangat menjaga perasaan; sebab itu wujud eufemisme atau kiasan halus. Dalam hikayat lama, kemangkatan kadangkala disebut sudah hilang atau datanglah peredaran dunia supaya kedengaran lebih lembut.',
      },
      {
        id: 'bab-2-2.3.1',
        code: '2.3.1.1',
        title: 'Penambah per- dan per-...-kan',
        pages: 'hlm. 10–12',
        summary:
          'Penambah per- pada kata kerja membawa makna "sebab-musabab" sama seperti akhiran -kan, namun per- mewujudkan gema keseriusan, kemegahan, dan keagungan yang lebih tinggi.',
        table: {
          caption: 'Perbandingan Penambah per- dengan -kan',
          headers: ['Dengan per- (Gema Keagungan)', 'Dengan -kan (Makna Biasa/Neutral)'],
          rows: [
            ['memperbesar', 'membesarkan'],
            ['mempertinggi', 'meninggikan'],
            ['mempersatu', 'menyatukan'],
            ['memperjamukan / diperjamukan', 'menjamu (biasa)'],
            ['mempermuliakan / dipermuliakan', 'memuliakan'],
            ['mempersembahkan / dipersembahkan', 'memberikan / menyampaikan'],
            ['memperbuatkan / diperbuatkan', 'membuatkan'],
            ['mempersilakan / dipersilakan', 'menyilakan'],
          ],
        },
        callout: {
          label: 'Pengecualian Penting',
          text: 'Kata dasar yang maknanya sudah pun membawa gema keagungan tidak memakai per-, contohnya kurniakan, anugerahkan, dan titahkan. Begitu juga kata yang tidak ingin diberi gema agung seperti aibkan dan cucikan (khatankan).',
        },
        readText:
          'Dua perpuluhan tiga perpuluhan satu. Penambah per-. Awalan per membawa gema keseriusan, kemegahan dan keagungan. Contohnya memperbesar berbanding membesarkan, mempertinggi berbanding meninggikan. Apabila digabungkan dengan akhiran kan, gema keagungan itu semakin kuat seperti mempersembahkan dan mempermuliakan. Namun kata seperti kurniakan, anugerahkan dan titahkan tidak memerlukan awalan per.',
        explainText:
          'Kenapa bahasa diraja suka perkataan mempersembahkan dan mempermuliakan? Walaupun maknanya sama dengan akhiran kan, awalan per memberi rasa gah, serius, dan mulia! Tetapi ingat, kalau kata dasar itu sendiri sudah terasa mulia seperti titah, kurnia, atau anugerah, kita terus kata titahkan, kurniakan, anugerahkan — tidak perlu tambah per lagi.',
      },
      {
        id: 'bab-2-2.3.2',
        code: '2.3.1.2',
        title: 'Akhiran -nda dan -anda (Akhiran Hormatan)',
        pages: 'hlm. 12–14',
        summary:
          'Akhiran -nda dan -anda dilekatkan kepada kata pangkat kekeluargaan bagi menimbulkan suasana mesra dan saling menghormati dalam kalangan keluarga diraja — termasuk semasa berkomunikasi secara rasmi antara Raja negeri berbeza.',
        examples: [
          { phrase: 'anakanda', meaning: 'Anak (putera / puteri)', context: 'Bentuk penuh -anda' },
          { phrase: 'ayahanda', meaning: 'Ayah', context: 'Bentuk penuh -anda' },
          { phrase: 'ibunda / bonda', meaning: 'Ibu / emak', context: 'Bentuk ringkas bonda' },
          { phrase: 'kakanda / kanda', meaning: 'Abang, kakak, atau suami', context: 'Bentuk ringkas kanda' },
          { phrase: 'adinda / dinda', meaning: 'Adik atau isteri', context: 'Bentuk ringkas dinda' },
          { phrase: 'nenenda / nenda', meaning: 'Nenek atau datuk', context: 'Bentuk ringkas nenda' },
          { phrase: 'sanda / setunda', meaning: 'Sayanda (saya+-nda) & seteru+-nda dalam Syair Dandan Setia', direction: 'Klasik' },
        ],
        table: {
          caption: 'Ciri Wajib & Tidak Wajib Akhiran -nda/-anda (hlm. 13)',
          headers: ['Ciri', 'Status', 'Huraian'],
          rows: [
            ['Mesra', '+ (Wajib)', 'Mewujudkan suasana ramah dan akrab'],
            ['Hormat', '+ (Wajib)', 'Menghormati kedudukan antara penutur & pendengar'],
            ['Pangkat umur', '+ (Wajib)', 'Mengikut susunan lebih tua atau lebih muda'],
            ['Hubungan kekeluargaan', '± (Tidak wajib)', 'Digunakan juga sesama Sultan yang bukan sedarah'],
          ],
        },
        readText:
          'Dua perpuluhan tiga perpuluhan dua. Akhiran n-d-a dan a-n-d-a. Akhiran ini mewujudkan rasa mesra dan hormat. Contohnya anakanda, ayahanda, ibunda atau bonda, kakanda atau kanda, adinda atau dinda, serta nenenda atau nenda. Dalam bahasa klasik Syair Dandan Setia terdapat juga sanda dan setunda. Hubungan kekeluargaan tidak wajib, asalkan ada ciri mesra, hormat dan pangkat umur.',
        explainText:
          'Menarik sekali tentang akhiran -nda dan -anda ini. Ramai orang sangka ia hanya untuk adik-beradik atau ayah dan anak. Sebenarnya tidak! Dalam surat rasmi atau pertemuan diraja, seorang Sultan dari satu negeri boleh menyapa Sultan negeri lain sebagai kakanda, adinda atau ayahanda mengikut usia. Yang wajib hanyalah tiga perkara: mesra, hormat, dan mengikut pangkat umur!',
      },
      {
        id: 'bab-2-2.4',
        code: '2.4',
        title: 'Ciri Pengulangan',
        pages: 'hlm. 15–16',
        summary:
          'Walaupun pengulangan kata sering dielakkan dalam gaya penulisan bahasa biasa moden, dalam bahasa diraja pengulangan bentuk dan kod khusus diterima sepenuhnya kerana bilangan kod diraja yang terbatas.',
        quote: {
          text: '“Ampun Tuanku beribu-ribu ampun, Sembah patik mohon diampun. Patik memohon ampun kurnia Duli Tuanku mempersembahkan hasrat Senat Universiti Malaya mempersembahkan darjat akademik kepada …”',
          source: 'Bahasa Diraja, Contoh (26), hlm. 15',
        },
        points: [
          'Pengulangan kata akar junjung: menjunjung duli, menjunjung kasih, menjunjung kurnia, menjunjung perintah, berjunjung di bawah Duli Tuanku.',
          'Pengulangan kata akar sembah: berdatang sembah, mengangkat sembah, berkirim sembah, mempersembahkan.',
        ],
        readText:
          'Dua perpuluhan empat. Ciri Pengulangan. Dalam bahasa diraja, pengulangan perkataan yang sama diterima kerana bilangan kod khusus adalah terbatas. Contohnya kata junjung digunakan dalam menjunjung duli, menjunjung kasih, menjunjung kurnia, dan menjunjung perintah. Kata sembah pula digunakan dalam berdatang sembah, mengangkat sembah, berkirim sembah, dan mempersembahkan.',
        explainText:
          'Jika dalam karangan sekolah biasa cikgu akan tegur supaya jangan ulang perkataan yang sama terlalu kerap, dalam bahasa diraja ia langsung tidak menjadi masalah! Sebab kosa kata diraja terhad jumlahnya, perkataan ampun, patik, junjung, dan sembah memang sengaja diulang-ulang dalam satu perenggan yang sama untuk mengekalkan kehalusan dan adat istana.',
      },
      {
        id: 'bab-2-2.5',
        code: '2.5',
        title: 'Ciri Pemulukan dan Pendinaan',
        pages: 'hlm. 16–17',
        summary:
          'Pemulukan ialah perbuatan memuliakan atau menyanjung Raja, manakala pendinaan (asal kata "dina" dalam hina-dina) ialah perendahan diri penutur. Kedua-duanya sentiasa hadir serentak dalam bahasa diraja.',
        points: [
          'Contoh pemulukan kepada Raja: Duli Yang Dipertuan, Duli Yang Maha Mulia, ke bawah duli.',
          'Perkataan "duli" bermakna debu — melambangkan rakyat hanya layak menyembah debu tapak kaki baginda.',
          'Contoh pendinaan dalam bahasa lama: patik yang hina-dina, pacal yang hina, patik yang bebal tiada berbudi.',
          'Ungkapan lama yang telah terhakis: ke bawah cerpu Duli Tuanku, ke bawah telapakan Duli Tuanku.',
        ],
        readText:
          'Dua perpuluhan lima. Ciri Pemulukan dan Pendinaan. Pemulukan bermaksud menyanjung Raja, manakala pendinaan bermaksud merendahkan diri penutur. Perkataan duli bermakna debu. Contoh pemulukan ialah Duli Yang Maha Mulia dan Duli Yang Dipertuan. Contoh pendinaan lama ialah patik yang hina-dina dan pacal yang hina.',
        explainText:
          'Ini satu lagi konsep emas dalam buku Prof. Asmah! Setiap kali kita mengangkat darjat Raja — itu dipanggil pemulukan. Pada saat yang sama, kita secara automatik merendahkan diri kita — itu dipanggil pendinaan. Contoh paling jelas ialah perkataan duli yang asalnya bermaksud debu. Apabila kita kata "ke bawah duli", ia bererti kita amat rendah di hadapan kebesaran Raja.',
      },
    ],
  },
  {
    id: 'bab-3',
    number: 3,
    shortTitle: 'Sebutan Diri',
    title: 'Sebutan Diri',
    pages: 'hlm. 18–24',
    subtitle:
      'Mempelajari konteks, dua arah gerak rujukan bahasa diraja, Jadual I ganti nama diri lengkap, serta pantang larang penggandaan beta dan tuanku.',
    introAudio:
      'Bab tiga menghuraikan Sebutan Diri dalam bahasa diraja. Kita akan memahami mengapa bahasa diraja hanya ada dua gerak rujukan, meneliti jadual penuh penggunaan beta, patik, tuanku dan baginda, serta mengetahui mengapa perkataan tuanku tidak boleh digandakan menjadi tuanku-tuanku.',
    cards: [
      {
        id: 'bab-3-3.1',
        code: '3.1',
        title: 'Takrif dan Pembahagian Sebutan Diri',
        pages: 'hlm. 18–19',
        summary:
          'Sebutan diri ialah perkataan yang merujuk kepada diri pertama (penutur), diri kedua (orang yang diajak bercakap), dan diri ketiga (orang yang diperkatakan). Dalam bahasa diraja, ia terbahagi kepada ganti nama diri dan kata kekeluargaan.',
        readText:
          'Tiga perpuluhan satu. Takrif Sebutan Diri. Sebutan diri merujuk kepada diri pertama iaitu diri sendiri, diri kedua iaitu orang yang diajak bercakap, dan diri ketiga iaitu orang yang diperkatakan. Dalam bahasa diraja, ia terbahagi kepada dua kategori iaitu ganti nama diri dan kata kekeluargaan.',
        explainText:
          'Pemilihan kata ganti nama sangat penting dalam bahasa diraja. Tersalah pilih boleh menimbulkan salah faham atau dianggap kurang beradab. Sebab itu kita perlu kenal pasti siapa yang sedang bercakap, dengan siapa dia bercakap, dan siapa pula yang sedang diperkatakan.',
      },
      {
        id: 'bab-3-3.2',
        code: '3.2',
        title: 'Konteks dan Gerak Rujukan',
        pages: 'hlm. 18–19',
        summary:
          'Bahasa biasa mempunyai tiga gerak rujukan (bawah ke atas, atas ke bawah, dan setara). Sebaliknya, bahasa diraja HANYA mempunyai dua gerak rujukan: bawah ke atas dan atas ke bawah.',
        points: [
          'Bawah ke atas (B → A): Rakyat atau pihak berpangkat lebih rendah bercakap kepada Raja.',
          'Atas ke bawah (A → B): Raja bercakap kepada rakyat atau pihak yang lebih rendah kedudukannya.',
          'Tiada gerak rujukan setara: Walaupun dua orang Sultan berbual bersama, seorang daripada baginda tetap merendahkan diri sebagai adinda atau anakanda.',
        ],
        table: {
          caption: 'Perbandingan Gerak Rujukan Bahasa Biasa vs Bahasa Diraja',
          headers: ['Arah Gerak Rujukan', 'Bahasa Biasa', 'Bahasa Diraja'],
          rows: [
            ['Bawah ke atas (B → A)', 'Ada (cth: pekerja → majikan)', 'Ada (cth: patik → Tuanku)'],
            ['Atas ke bawah (A → B)', 'Ada (cth: guru → murid)', 'Ada (cth: Beta → rakyat)'],
            ['Setara', 'Ada (cth: rakan sebaya)', 'TIADA (tetap direndahkan/dinaikkan)'],
          ],
        },
        readText:
          'Tiga perpuluhan dua. Konteks dan Gerak Rujukan. Dalam bahasa biasa terdapat tiga gerak rujukan iaitu dari bawah ke atas, dari atas ke bawah, dan setara. Namun dalam bahasa diraja, hanya ada dua gerak rujukan iaitu dari bawah ke atas dan dari atas ke bawah. Gerak rujukan setara tidak berlaku walaupun antara dua orang Sultan.',
        explainText:
          'Ingat fakta penting ini untuk kuiz! Bahasa diraja tidak pernah ada gerak rujukan setara. Walaupun dua orang Sultan sebaya duduk semeja berbual, salah seorang akan tetap menggunakan sapaan merendahkan diri seperti adinda atau anakanda, supaya tetap ada susunan hormat atas dan bawah.',
      },
      {
        id: 'bab-3-3.3-jadual',
        code: '3.3',
        title: 'Jadual I: Ganti Nama Diri Bahasa Diraja',
        pages: 'hlm. 20–21',
        summary:
          'Berikut ialah ringkasan lengkap ganti nama diri bahasa diraja berdasarkan pemeran yang menggunakan, lawan bercakap, dan pihak yang diperkatakan (Jadual I, hlm. 20–21).',
        table: {
          caption: 'Jadual I — Ganti Nama Diri Diraja (hlm. 20–21)',
          headers: ['Diri', 'Kata', 'Pemeran Pengguna', 'Lawan Bercakap', 'Yang Diperkatakan'],
          rows: [
            ['Diri Pertama', 'Beta', 'Raja', 'Rakyat', '—'],
            ['Diri Pertama', 'Patik', 'Rakyat & keluarga diraja', 'Raja', '—'],
            ['Diri Kedua', 'Tuanku', 'Rakyat & keluarga diraja', 'Raja', '—'],
            ['Diri Ketiga', 'Patik (itu)', 'Rakyat & keluarga diraja', 'Raja', 'Rakyat & keluarga diraja'],
            ['Diri Ketiga', 'Tuanku', 'Rakyat & keluarga diraja', 'Siapa sahaja', 'Raja'],
            ['Diri Ketiga', 'Baginda', 'Rakyat & keluarga diraja', 'Siapa sahaja', 'Raja'],
            ['Diri Ketiga', 'Duli Tuanku / DYMM', 'Rakyat & keluarga diraja', 'Siapa sahaja', 'Raja'],
          ],
        },
        points: [
          'Apabila Raja (diri pertama) bercakap kepada rakyat (diri kedua), baginda bebas menggunakan apa sahaja ganti nama atau gelaran seperti Tan Sri, Datuk, Yang Berhormat.',
          'Dalam bahasa lama, Raja menyapa Bendahara sebagai Mamak atau Mamak Bendahara, dan dengan akhiran -nda menjadi mamanda (masih wujud secara terhad dalam titah pertabalan atau hari keputeraan).',
        ],
        readText:
          'Tiga perpuluhan tiga. Jadual satu ganti nama diri bahasa diraja. Bagi diri pertama, beta digunakan oleh Raja kepada rakyat, manakala patik digunakan oleh rakyat kepada Raja. Bagi diri kedua, tuanku digunakan kepada Raja. Bagi diri ketiga, patik itu merujuk kepada rakyat, manakala tuanku, baginda, dan Duli Yang Maha Mulia merujuk kepada Raja.',
        explainText:
          'Cara paling mudah menghafal jadual ini: Beta hanya untuk Raja bercakap tentang diri sendiri. Patik untuk rakyat atau kerabat apabila bercakap kepada Raja. Tuanku boleh dipakai sebagai diri kedua bila berhadapan dengan Raja, atau diri ketiga bila menceritakan tentang Raja. Manakala Baginda khusus sebagai diri ketiga untuk Raja.',
      },
      {
        id: 'bab-3-3.3-ganda',
        code: '3.3.1',
        title: 'Peraturan Penggandaan & Kata Zaman Lama',
        pages: 'hlm. 22–24',
        summary:
          'Tidak semua ganti nama diri diraja boleh digandakan untuk menunjukkan jamak. Menggandakan perkataan yang dilarang dianggap sebagai tidak tahu adat.',
        table: {
          caption: 'Panduan Penggandaan Ganti Nama Diraja',
          headers: ['Kata', 'Boleh Digandakan?', 'Contoh Yang Betul'],
          rows: [
            ['patik', 'Ya', 'patik-patik sekalian (kami), patik-patik itu (mereka)'],
            ['baginda', 'Ya', 'Baginda-baginda semua / Baginda berdua (Raja + Permaisuri)'],
            ['duli', 'Ya', 'Duli-duli Yang Maha Mulia'],
            ['beta', 'TIDAK PERNAH', 'Beta dan Raja Permaisuri Agong / Beta dan Sultanah'],
            ['tuanku', 'TIDAK PERNAH', 'Tuanku bersama dengan Tuanku Raja Permaisuri Agong'],
          ],
        },
        points: [
          'Ganti nama diri pertama zaman lama: pacal, hamba, yang diperhamba, patik hamba yang hina, patik pacal yang bebal tidak berbudi.',
          'Pemulukan zaman lama kepada Raja: Tuanku Syah Alam, Tuanku Raja yang bestari, Tuanku Payung Mahkota.',
        ],
        callout: {
          label: 'Amaran Adab',
          text: 'Seseorang yang menggandakan tuanku menjadi "tuanku-tuanku" dianggap sebagai tidak tahu adat. Sebutlah gelaran satu per satu.',
        },
        readText:
          'Peraturan penggandaan ganti nama diraja. Patik boleh digandakan menjadi patik-patik sekalian. Baginda boleh digandakan menjadi Baginda-baginda semua atau Baginda berdua. Namun beta dan tuanku tidak pernah digandakan. Menggandakan tuanku menjadi tuanku-tuanku dianggap tidak tahu adat. Sebaliknya sebut satu per satu seperti Tuanku bersama dengan Tuanku Sultanah.',
        explainText:
          'Ramai orang tersilap menyebut "tuanku-tuanku sekalian" dalam majlis! Buku Prof. Asmah menegaskan dengan jelas: beta dan tuanku sama sekali tidak boleh digandakan. Jika mahu merujuk Raja dan Permaisuri, sebut satu per satu: Tuanku bersama dengan Tuanku Sultanah. Untuk rakyat pula, patik boleh digandakan menjadi patik-patik sekalian.',
      },
    ],
  },
  {
    id: 'bab-4',
    number: 4,
    shortTitle: 'Fungsi Komunikasi',
    title: 'Fungsi Komunikasi Bahasa Diraja',
    pages: 'hlm. 25–35',
    subtitle:
      'Menguasai sebelas fungsi komunikasi khusus istana daripada perisytiharan, penggerak komunikasi, penghargaan, permohonan, pelawaan, penyangkalan hingga pemerian.',
    introAudio:
      'Bab empat menyenaraikan Fungsi Komunikasi Bahasa Diraja. Dari ucapan Daulat Tuanku ketika pertabalan, hinggalah cara halus menolak titah tanpa berkata tidak, semua sebelas fungsi komunikasi dihuraikan dengan jelas beserta contoh ayat yang boleh anda dengar satu persatu.',
    cards: [
      {
        id: 'bab-4-4.2',
        code: '4.1–4.2',
        title: 'Takrif & Perisytiharan',
        pages: 'hlm. 25–26',
        summary:
          'Fungsi komunikasi ialah peranan bahasa dalam mewujudkan perhubungan bertutur atau menulis. Fungsi perisytiharan wujud apabila Raja dimasyhurkan, ditabalkan, atau menyambut hari ulang tahun keputeraan.',
        examples: [
          { phrase: 'Daulat, Tuanku!', meaning: 'Ungkapan utama perisytiharan Raja', direction: 'B → A' },
          { phrase: 'Dirgahayu, Tuanku!', meaning: 'Semoga panjang usia / hidup sejahtera (kurang kerap)', direction: 'B → A' },
          {
            phrase: 'Daulat Tuanku, bertambah dirgahayu!',
            meaning: 'Gabungan yang digunakan ketika pertabalan & keputeraan',
            direction: 'B → A',
          },
        ],
        readText:
          'Empat perpuluhan dua. Perisytiharan. Fungsi perisytiharan diwujudkan apabila Raja dimasyhurkan atau ditabalkan. Ungkapan yang digunakan ialah Daulat, Tuanku! Dirgahayu, Tuanku! Dan gabungannya Daulat Tuanku, bertambah dirgahayu!',
        explainText:
          'Bila kita menyaksikan istiadat pertabalan Yang di-Pertuan Agong atau Sultan di televisyen, laungan "Daulat Tuanku!" yang bergema tiga kali itu ialah contoh terbaik fungsi perisytiharan. Dirgahayu pula membawa maksud doa agar baginda sentiasa panjang umur dan sejahtera.',
      },
      {
        id: 'bab-4-4.3',
        code: '4.3',
        title: 'Penggerak Komunikasi (Phatic Communion)',
        pages: 'hlm. 26–28',
        summary:
          'Penggerak komunikasi ialah cara memulakan perbualan sebelum masuk ke pokok bicara utama. Dalam bahasa biasa kita menyebut "Apa khabar?", "Selamat pagi!" atau "Assalamualaikum!". Dalam bahasa diraja, ia khusus dari bawah ke atas dalam bentuk kata sembah.',
        examples: [
          { phrase: 'Ampun Tuanku!', meaning: 'Pembuka bicara ringkas', direction: 'B → A' },
          {
            phrase: 'Ampun Tuanku beribu-ribu ampun, sembah patik mohon diampun.',
            meaning: 'Penggerak komunikasi rasmi yang lengkap',
            direction: 'B → A',
          },
          {
            phrase: 'Ampun Tuanku, patik mohon ampun kurnia Duli Tuanku.',
            meaning: 'Penggerak komunikasi menghormati baginda',
            direction: 'B → A',
          },
        ],
        readText:
          'Empat perpuluhan tiga. Penggerak Komunikasi. Dalam bahasa biasa kita memulakan perbualan dengan Selamat pagi, Apa khabar, atau Assalamualaikum. Dalam bahasa diraja, rakyat tidak boleh terus masuk ke pokok bicara tanpa mengangkat sembah, iaitu Ampun Tuanku, atau Ampun Tuanku beribu-ribu ampun, sembah patik mohon diampun.',
        explainText:
          'Jangan fahami "Ampun Tuanku" secara literal seolah-olah penutur ada buat dosa! Ia bukan pengakuan salah, sebaliknya hanyalah salam pembuka adab dalam bahasa istana — sama seperti kita bertanya khabar sebelum memulakan perbualan dengan kawan. Gerak dari Raja ke rakyat tetap memakai bahasa biasa.',
      },
      {
        id: 'bab-4-4.4',
        code: '4.4',
        title: 'Penghargaan',
        pages: 'hlm. 28',
        summary:
          'Ungkapan penghargaan dalam bahasa diraja hanya bergerak dari bawah ke atas (rakyat menghargai pemberian atau anugerah Raja). Penghargaan dari Raja kepada rakyat menggunakan bahasa biasa.',
        examples: [
          { phrase: 'Junjung kasih, Tuanku.', meaning: 'Setara dengan "Terima kasih"', direction: 'B → A' },
          {
            phrase: 'Patik menjunjung kurnia Duli Tuanku kepada patik.',
            meaning: 'Ungkapan penghargaan dalam pembahasan lebih rumit',
            direction: 'B → A',
          },
        ],
        readText:
          'Empat perpuluhan empat. Penghargaan. Apabila rakyat menghargai pemberian atau anugerah Raja, dia menjunjungnya. Ungkapannya ialah Junjung kasih, Tuanku. Dalam bentuk lebih lengkap, Patik menjunjung kurnia Duli Tuanku kepada patik.',
        explainText:
          'Dalam budaya istana, pemberian Raja bukan sekadar "diterima", tetapi "dijunjung" setinggi penghormatan. Jadi apabila menerima kurnia atau hadiah daripada baginda, rakyat mengucapkan Junjung kasih, Tuanku!',
      },
      {
        id: 'bab-4-4.5',
        code: '4.5–4.6',
        title: 'Pemakluman dan Perintah',
        pages: 'hlm. 28–30',
        summary:
          'Pemakluman ialah pernyataan atau pemberitahuan tentang sesuatu yang sudah, sedang, atau akan berlaku. Perintah pula hanya bergerak satu arah dari atas ke bawah (Raja kepada rakyat).',
        table: {
          caption: 'Kata Utama Pemakluman & Perintah',
          headers: ['Fungsi', 'Arah Gerak', 'Kata Utama', 'Contoh'],
          rows: [
            ['Pemakluman (Raja)', 'Atas ke bawah (A → B)', 'bertitah', 'DYMM bertitah di hadapan rakyat jelata.'],
            ['Pemakluman (Rakyat)', 'Bawah ke atas (B → A)', 'mempersembahkan', 'Patik ingin mempersembahkan hasrat universiti...'],
            ['Perintah (Raja)', 'Atas ke bawah (A → B)', 'titah / perintah', 'Baginda menitahkan supaya rakyat bersatu padu.'],
          ],
        },
        readText:
          'Empat perpuluhan lima dan enam. Pemakluman dan Perintah. Pemakluman daripada Raja menggunakan perkataan bertitah, manakala daripada rakyat menggunakan mempersembahkan. Fungsi perintah hanya bergerak dari atas ke bawah menggunakan kata titah, menitahkan, dititahkan, dan perintah.',
        explainText:
          'Perhatikan beza halus kata titah: bila berbentuk "bertitah", ia bererti memaklumkan atau berucap. Bila berbentuk "menitahkan" atau "dititahkan", ia jelas membawa maksud perintah atau suruhan Raja. Rakyat pula bila menyampaikan maklumat kepada Raja tidak berkata "memberitahu", tetapi "mempersembahkan"!',
      },
      {
        id: 'bab-4-4.7',
        code: '4.7',
        title: 'Permohonan',
        pages: 'hlm. 30–31',
        summary:
          'Semua jenis permohonan dalam bahasa diraja didukung oleh kata utama mohon. Dalam gaya bahasa performatif (bercakap terus kepada Raja), permohonan ampun wajib mendahului permohonan lain.',
        points: [
          'Gaya performatif: "Patik mohon ampun dan kurnia Ke Bawah Duli Tuanku. Patik bermohon diri hendak berundur dahulu."',
          'Gaya naratif (penceritaan): tidak perlu didahului permohonan ampun, cth: "Temenggung bermohon kembali ke rumahnya..."',
          'Pengandaian kepada budi bicara Raja ditandai kata kiranya: "Kiranya ada kurnia Tuanku kepada patik..."',
          'Permohonan izin memakai kata perkenan: "Patik mohon limpah perkenan Duli Tuanku."',
        ],
        readText:
          'Empat perpuluhan tujuh. Permohonan. Semua jenis permohonan didukung oleh perkataan mohon. Dalam perbualan langsung, permohonan ampun selalu mendahului permohonan lain kerana terus memohon dianggap kasar. Permohonan izin menggunakan perkataan perkenan, seperti Patik mohon limpah perkenan Duli Tuanku.',
        explainText:
          'Kalau mahu meminta sesuatu atau mengundur diri daripada majlis Raja, mulakan dahulu dengan mohon ampun sebelum menyebut hajat kita. Kalau dalam ayat cerita biasa seperti dalam hikayat, ia tidak wajib. Dan ingat dua kata kunci: kiranya untuk pengandaian sopan, dan perkenan untuk maksud izin!',
      },
      {
        id: 'bab-4-4.8',
        code: '4.8–4.9',
        title: 'Pelawaan dan Persetujuan',
        pages: 'hlm. 31–32',
        summary:
          'Hanya Raja boleh mempelawa menggunakan kata biasa seperti sila atau jemput. Rakyat tidak mempelawa Raja, sebaliknya memohon. Bagi persetujuan, Raja memakai ya atau setuju, manakala rakyat menyatakan kesanggupan menjunjung perintah.',
        examples: [
          { phrase: 'Patik mohon Tuanku santap.', meaning: 'Rakyat memohon (bukan mempelawa) Raja makan', direction: 'B → A' },
          { phrase: 'Patik mohon Tuanku menandatangani surat ini.', meaning: 'Permintaan sopan kepada Raja', direction: 'B → A' },
          { phrase: 'Ampun Tuanku, mana titah patik junjung.', meaning: 'Persetujuan rakyat menjunjung titah', direction: 'B → A' },
          { phrase: 'Patik junjunglah barang titah Tuanku.', meaning: 'Kesanggupan melaksanakan perintah Raja', direction: 'B → A' },
        ],
        readText:
          'Empat perpuluhan lapan dan sembilan. Pelawaan dan Persetujuan. Hanya Raja yang dapat mempelawa dengan kata sila atau jemput. Rakyat tidak mempelawa Raja, tetapi memohon, contohnya Patik mohon Tuanku santap. Bagi persetujuan rakyat, ungkapannya ialah Patik junjunglah barang titah Tuanku.',
        explainText:
          'Ini kesilapan yang sangat kerap berlaku! Jangan sebut "Sila santap, Tuanku" kerana "sila" hanya boleh datang dari pihak atas ke bawah. Rakyat yang menjemput Raja makan mesti berkata "Patik mohon Tuanku santap." Begitu juga apabila bersetuju, rakyat tidak kata "Baiklah Tuanku", tetapi "Mana titah patik junjung."',
      },
      {
        id: 'bab-4-4.10',
        code: '4.10',
        title: 'Penyangkalan',
        pages: 'hlm. 32',
        summary:
          'Raja boleh menyangkal secara bebas dengan bahasa biasa. Bagi rakyat pula, secara lahir tidak ada konsep menyangkal terhadap Raja — sebaliknya rakyat memohon ampun untuk menyatakan sesuatu yang berbeza daripada titah.',
        examples: [
          { phrase: 'Harap diampun, Tuanku.', meaning: 'Menyatakan ketidaksetujuan secara halus', direction: 'B → A' },
          { phrase: 'Mohon diampun, Tuanku.', meaning: 'Memohon maaf apabila pandangan berbeza dengan titah', direction: 'B → A' },
        ],
        readText:
          'Empat perpuluhan sepuluh. Penyangkalan. Bagi rakyat, dalam konteks bahasa diraja secara lahir tidak ada konsep menyangkal. Jika rakyat hendak menyatakan sesuatu yang tidak sesuai dengan titah Raja, dia memohon ampun dengan berkata Harap diampun, Tuanku, atau Mohon diampun, Tuanku.',
        explainText:
          'Bukan bermakna rakyat tidak boleh berbeza pandangan! Rakyat tetap boleh menyangkal atau membetulkan fakta, cuma caranya sangat beradab — tidak sekali-kali berkata "Tidak betul, Tuanku", tetapi memulakan dengan "Harap diampun, Tuanku" sebelum menyampaikan penjelasan yang sebenar.',
      },
      {
        id: 'bab-4-4.11',
        code: '4.11',
        title: 'Persembahan (berkirim sembah vs berkirim salam)',
        pages: 'hlm. 32–33',
        summary:
          'Fungsi persembahan menyampaikan rasa taat setia, silaturahim, atau makluman kepada Raja menggunakan ungkapan seperti menjunjung duli, merafak sembah, menghadap ke bawah duli, dan mempersembah maklum.',
        table: {
          caption: 'Perbezaan berkirim sembah dengan berkirim salam (hlm. 33)',
          headers: ['Aspek', 'berkirim sembah', 'berkirim salam'],
          rows: [
            ['Asal-usul budaya', 'Alam Melayu (lebih lama bertapak)', 'Alam Arab-Islam'],
            ['Gambaran tatatingkat', 'Membayangkan tatatingkat masyarakat', 'Menunjukkan taraf sama rata'],
            ['Penggunaan diraja', 'Digemari dalam konteks diraja', 'Biasa digunakan sesama rakyat'],
          ],
        },
        examples: [
          { phrase: 'Patik-patik sekalian merafak sembah dan menjunjung kasih kepada Duli Tuanku.', direction: 'B → A' },
          { phrase: 'Patik mohon izin menyampaikan sembah taat setia kepada Tuanku.', direction: 'B → A' },
          { phrase: 'menyembah maklum / mempersembah maklum', meaning: 'Menyampaikan pemberitahuan kepada Raja', direction: 'B → A' },
        ],
        readText:
          'Empat perpuluhan sebelas. Persembahan. Ungkapan khusus termasuk menjunjung duli, merafak sembah, menghadap ke bawah duli, dan mempersembah maklum. Antara berkirim sembah dan berkirim salam, sembah berasal dari Alam Melayu dan membayangkan tatatingkat, sedangkan salam berasal dari alam Arab-Islam dan menunjukkan taraf sama rata.',
        explainText:
          'Mengapa antara Raja dengan Raja digunakan istilah berkirim sembah dan bukannya berkirim salam? Menurut Prof. Asmah, ada dua sebab: pertama, kata sembah sudah lebih lama bertapak di Alam Melayu; kedua, sembah mencerminkan adanya tatatingkat kehormatan, sedangkan salam menggambarkan kedudukan yang sama rata.',
      },
      {
        id: 'bab-4-4.12',
        code: '4.12',
        title: 'Pemerian (Penamaan, Perbuatan & Keadaan)',
        pages: 'hlm. 33–35',
        summary:
          'Pemerian bermaksud penghuraian atau penceritaan tentang perbuatan, sifat, keadaan, dan pengalaman subjek. Ungkapan pemerian diraja sangat terhad dan hampir tidak mempunyai ungkapan sifat.',
        table: {
          caption: 'Penggolongan Kata Pemerian Diraja (hlm. 34–35)',
          headers: ['Golongan', 'Contoh Kata Diraja'],
          rows: [
            ['Penamaan (Kata Nama)', 'putera, puteri, balairung, nobat, santapan, persantapan, sembah, persembahan, kurnia, aib'],
            ['Perbuatan (Kata Kerja)', 'santap/bersantap, beradu, perkenan, menyembah, tabal/ditabalkan, dinobatkan'],
            ['Keadaan', 'murka, gering, mangkat'],
            ['Sifat (Adjektif)', 'Hampir tiada dalam bahasa diraja (memakai bahasa biasa)'],
          ],
        },
        readText:
          'Empat perpuluhan dua belas. Pemerian. Kata pemerian diraja terhad kepada tiga golongan utama: penamaan seperti putera, puteri, balairung, nobat, santapan dan kurnia; perbuatan seperti santap, beradu, perkenan dan tabal; serta keadaan seperti murka, gering dan mangkat. Ungkapan sifat hampir tidak wujud dalam bahasa diraja.',
        explainText:
          'Cuba perhatikan: kita ada perkataan diraja untuk makan iaitu santap, tidur iaitu beradu, marah iaitu murka, sakit iaitu gering, dan meninggal dunia iaitu mangkat. Tetapi bagaimana pula untuk kata sifat seperti tinggi, cantik, atau bijak? Bahasa diraja tiada kata sifat khusus — ia meminjam terus daripada bahasa Melayu biasa!',
      },
    ],
  },
  {
    id: 'bab-5',
    number: 5,
    shortTitle: 'Kesimpulan',
    title: 'Kesimpulan',
    pages: 'hlm. 36–38',
    subtitle:
      'Merumuskan warisan klasik abad ke-17 dan ke-18, proses pengikisan kata lama, pertindihan fungsi komunikasi, serta gelaran rasmi diraja di Malaysia.',
    introAudio:
      'Bab lima merupakan Kesimpulan buku Bahasa Diraja. Kita akan meneliti bagaimana kata-kata klasik mengalami pengikisan mengikut peredaran masa, mengapa sabda beralih ke konteks keagamaan, serta mempelajari susunan rasmi gelaran diraja di Malaysia.',
    cards: [
      {
        id: 'bab-5-klasik',
        code: '5.1',
        title: 'Warisan Bahasa Klasik & Pengikisan Unsur Lama',
        pages: 'hlm. 36–37',
        summary:
          'Bahasa Melayu diraja terbentuk dan terhablur pada zaman keagungan kesultanan Melayu (abad ke-17 dan ke-18). Seperti semua bahasa lain, perbendaharaan kata diraja mengalami pengikisan lebih pesat berbanding nahu.',
        table: {
          caption: 'Tiga Corak Perubahan Kosa Kata Diraja (hlm. 37)',
          headers: ['Corak Perubahan', 'Contoh Perkataan', 'Keterangan'],
          rows: [
            ['Gugur tanpa pengganti diraja', 'perlindungan (tandas), ulu (kepala raja), jemala (kepala rakyat)', 'Kini digantikan oleh bahasa biasa'],
            ['Gugur kerana ada pasangan seerti', 'ayapan (→ santapan), pacal (→ patik)', 'Santapan dan patik terus kekal'],
            ['Berubah konteks penggunaan', 'sabda (dahulu: berkata)', 'Titah kekal diraja; sabda beralih ke bahasa keagamaan'],
          ],
        },
        readText:
          'Lima perpuluhan satu. Warisan Klasik dan Pengikisan Unsur Lama. Bahasa diraja terbentuk pada abad ketujuh belas dan kelapan belas. Perkataan seperti perlindungan, ulu, dan jemala gugur tanpa pengganti diraja. Perkataan ayapan dan pacal gugur kerana wujud pasangan seerti iaitu santapan dan patik. Perkataan sabda pula berubah konteks kepada bahasa keagamaan.',
        explainText:
          'Bahasa itu hidup dan berubah. Lihat contoh hebat tentang perkataan sabda: suatu masa dahulu, ia sama dengan titah dalam bahasa istana. Tetapi lama-kelamaan, titah kekal menjadi milik Raja, manakala sabda beralih tempat menjadi bahasa keagamaan seperti sabda Rasulullah.',
      },
      {
        id: 'bab-5-pertindihan',
        code: '5.2',
        title: 'Pertindihan Fungsi Komunikasi',
        pages: 'hlm. 37',
        summary:
          'Kajian fungsi komunikasi membuktikan bahawa bahasa Melayu biasa adalah asas kepada bahasa diraja. Di samping itu, wujud pertindihan yang nyata antara beberapa fungsi — khususnya permohonan, pelawaan, dan penyangkalan — dalam gerak dari bawah ke atas.',
        readText:
          'Lima perpuluhan dua. Pertindihan Fungsi Komunikasi. Pertindihan yang nyata berlaku pada fungsi permohonan, pelawaan dan penyangkalan. Semuanya menunjukkan bahawa bahasa diraja adalah jenis bahasa yang digunakan dalam komunikasi terhad.',
        explainText:
          'Kerana rakyat tidak boleh sebarangan mempelawa atau menyangkal Raja, hampir semuanya dibalut dalam bentuk permohonan seperti "Patik mohon Tuanku santap" dan "Mohon diampun, Tuanku." Inilah yang menjadikan bahasa diraja begitu unik dan beradab.',
      },
      {
        id: 'bab-5-gelaran',
        code: '5.3',
        title: 'Gelaran-gelaran Diraja Malaysia',
        pages: 'hlm. 37–38',
        summary:
          'Setiap Sultan mulai daripada Yang di-Pertuan Agong mempunyai gelaran rasmi yang dikanunkan oleh negeri masing-masing dan kerajaan persekutuan.',
        table: {
          caption: 'Susunan Gelaran Rasmi Diraja (hlm. 38)',
          headers: ['Jawatan / Kedudukan', 'Gelaran Rasmi'],
          rows: [
            ['Yang di-Pertuan Agong', 'Ke Bawah Duli Yang Maha Mulia Seri Paduka Baginda Yang di-Pertuan Agong'],
            ['Raja Permaisuri Agong', 'Ke Bawah Duli Yang Maha Mulia Seri Paduka Baginda Raja Permaisuri Agong'],
            ['Sultan-sultan (asas seragam)', 'Duli Yang Maha Mulia'],
            ['Tengku Mahkota / Raja Muda (umum)', 'Duli Yang Teramat Mulia'],
            ['Permaisuri Tengku Mahkota Johor', 'Yang Amat Mulia'],
            ['Raja Puan Muda Perak', 'Duli Yang Amat Mulia'],
          ],
        },
        callout: {
          label: 'Nasihat Pengarang',
          text: 'Pengguna bahasa digalakkan menyemak dengan jabatan hal ehwal Raja negeri masing-masing bagi memastikan ketepatan gelaran rasmi.',
        },
        readText:
          'Lima perpuluhan tiga. Gelaran-gelaran Diraja Malaysia. Yang di-Pertuan Agong dirujuk sebagai Ke Bawah Duli Yang Maha Mulia Seri Paduka Baginda Yang di-Pertuan Agong. Sultan pada asasnya bergelar Duli Yang Maha Mulia. Tengku Mahkota atau Raja Muda pada amnya bergelar Duli Yang Teramat Mulia, dengan beberapa variasi mengikut adat negeri masing-masing.',
        explainText:
          'Walaupun gelaran rasmi tidak mengubah struktur nahu komunikasi, ia sangat penting dalam majlis rasmi dan penulisan surat. Kerana setiap negeri ada kelainan kecil — contohnya di Johor dan Perak — amalan terbaik ialah sentiasa menyemak gelaran rasmi dengan pihak istana negeri berkenaan.',
      },
    ],
  },
];
