export type SdgCluster = 'sosial' | 'ekonomi' | 'lingkungan' | 'tatakelola';

export interface SdgGoal {
  number: number;
  titleId: string;
  cluster: SdgCluster;
  color: string;
  kaffahPillar: 'Akhlak & Hikmah' | 'Keadilan Muamalah' | 'Maslahat Sosial' | 'Sikap Ilmiah';
  islamicPrinciple: string;
  communityAction: string;
  hashtag: string;
  draftPrompt: string;
}

export const SDG_CLUSTER_OPTIONS: Array<{ id: 'semua' | SdgCluster; label: string }> = [
  { id: 'semua', label: 'Semua' },
  { id: 'sosial', label: 'Sosial' },
  { id: 'ekonomi', label: 'Ekonomi' },
  { id: 'lingkungan', label: 'Lingkungan' },
  { id: 'tatakelola', label: 'Tata Kelola' },
];

export const SDG_GOALS: SdgGoal[] = [
  {
    number: 1,
    titleId: 'Tanpa Kemiskinan',
    cluster: 'sosial',
    color: '#E5243B',
    kaffahPillar: 'Maslahat Sosial',
    islamicPrinciple: 'Zakat, infak, dan jaring pengaman warga',
    communityAction: 'Koordinasikan info bantuan kebutuhan pokok dan zakat secara transparan tanpa mengekspos penerima.',
    hashtag: '#SDG1',
    draftPrompt: 'Susun postingan Mastodon santun untuk mengajak warga berbagi info bantuan pangan lokal secara amanah sambil menjaga kehormatan penerima.',
  },
  {
    number: 2,
    titleId: 'Tanpa Kelaparan',
    cluster: 'sosial',
    color: '#DDA63A',
    kaffahPillar: 'Maslahat Sosial',
    islamicPrinciple: 'Berbagi makanan dan ketahanan pangan lokal',
    communityAction: 'Bagikan jadwal dapur komunitas atau gerakan berbagi makanan berlebih yang masih layak konsumsi.',
    hashtag: '#SDG2',
    draftPrompt: 'Buatkan ajakan ringkas di Mastodon untuk menyalurkan makanan berlebih layak makan ke tetangga atau dapur komunitas terdekat.',
  },
  {
    number: 3,
    titleId: 'Kehidupan Sehat dan Sejahtera',
    cluster: 'sosial',
    color: '#4C9F38',
    kaffahPillar: 'Akhlak & Hikmah',
    islamicPrinciple: 'Hifzh an-Nafs (menjaga kesehatan jiwa & raga)',
    communityAction: 'Sampaikan pengingat istirahat, kesehatan mental, dan literasi kesehatan berbasis sumber tepercaya.',
    hashtag: '#SDG3',
    draftPrompt: 'Tulis balasan empatik di Mastodon yang mengajak komunitas menjaga kesehatan fisik dan ketenangan batin tanpa mendiagnosis medis.',
  },
  {
    number: 4,
    titleId: 'Pendidikan Berkualitas',
    cluster: 'sosial',
    color: '#C5192D',
    kaffahPillar: 'Sikap Ilmiah',
    islamicPrinciple: 'Thalab al-‘ilm dan literasi inklusif',
    communityAction: 'Rangkum bahan belajar terbuka, beasiswa, atau jadwal diskusi ilmu yang ramah pemula.',
    hashtag: '#SDG4',
    draftPrompt: 'Susun postingan Mastodon tentang pentingnya berbagi sumber belajar gratis dan sikap rendah hati saat berdiskusi ilmu.',
  },
  {
    number: 5,
    titleId: 'Kesetaraan Gender',
    cluster: 'sosial',
    color: '#FF3A21',
    kaffahPillar: 'Akhlak & Hikmah',
    islamicPrinciple: 'Memuliakan martabat dan keadilan peran',
    communityAction: 'Pastikan ruang diskusi komunitas aman, inklusif, dan bebas pelecehan bagi semua anggota.',
    hashtag: '#SDG5',
    draftPrompt: 'Tulis panduan singkat di Mastodon agar forum diskusi komunitas menjamin rasa aman dan penghormatan yang setara bagi perempuan dan laki-laki.',
  },
  {
    number: 6,
    titleId: 'Air Bersih dan Sanitasi Layak',
    cluster: 'lingkungan',
    color: '#26BDE2',
    kaffahPillar: 'Maslahat Sosial',
    islamicPrinciple: 'Tidak boros air bahkan saat berwudhu',
    communityAction: 'Ajak anggota menghemat air di rumah, tempat kerja, dan area publik seperti masjid.',
    hashtag: '#SDG6',
    draftPrompt: 'Buatkan pengingat singkat di Mastodon tentang adab hemat air dalam aktivitas harian dan wudhu sebagai wujud kepedulian lingkungan.',
  },
  {
    number: 7,
    titleId: 'Energi Bersih dan Terjangkau',
    cluster: 'lingkungan',
    color: '#FCC30B',
    kaffahPillar: 'Maslahat Sosial',
    islamicPrinciple: 'Efisiensi daya dan pencegahan mubazir',
    communityAction: 'Bagikan tips praktis hemat listrik dan pemanfaatan cahaya alami di lingkungan warga.',
    hashtag: '#SDG7',
    draftPrompt: 'Susun postingan Mastodon berisi 3 kebiasaan hemat listrik sederhana yang bisa langsung dicoba keluarga pekan ini.',
  },
  {
    number: 8,
    titleId: 'Pekerjaan Layak dan Pertumbuhan Ekonomi',
    cluster: 'ekonomi',
    color: '#A21942',
    kaffahPillar: 'Keadilan Muamalah',
    islamicPrinciple: 'Upah adil, amanah, dan etos kerja halal',
    communityAction: 'Promosikan peluang kerja yang mencantumkan kisaran upah dan syarat kerja secara jujur.',
    hashtag: '#SDG8',
    draftPrompt: 'Tulis postingan Mastodon untuk mendorong pemilik usaha komunitas menyampaikan informasi lowongan kerja secara transparan dan adil.',
  },
  {
    number: 9,
    titleId: 'Industri, Inovasi, dan Infrastruktur',
    cluster: 'ekonomi',
    color: '#FD6925',
    kaffahPillar: 'Sikap Ilmiah',
    islamicPrinciple: 'Itqan (profesionalisme) & inovasi bermanfaat',
    communityAction: 'Dukung teknologi terbuka, aksesibilitas digital, dan inovasi lokal yang memudahkan warga.',
    hashtag: '#SDG9',
    draftPrompt: 'Susun balasan Mastodon yang mengapresiasi inovasi teknologi terbuka dan pentingnya manfaat nyata bagi masyarakat luas.',
  },
  {
    number: 10,
    titleId: 'Berkurangnya Kesenjangan',
    cluster: 'sosial',
    color: '#DD1367',
    kaffahPillar: 'Keadilan Muamalah',
    islamicPrinciple: 'Al-‘Adl dan inklusivitas sosial',
    communityAction: 'Gunakan bahasa yang mudah dipahami, sertakan teks alternatif (alt text) pada gambar di Mastodon.',
    hashtag: '#SDG10',
    draftPrompt: 'Buatkan pengingat ramah di Mastodon tentang kebiasaan menambahkan alt text pada gambar agar konten mudah diakses teman difabel.',
  },
  {
    number: 11,
    titleId: 'Kota dan Permukiman yang Berkelanjutan',
    cluster: 'tatakelola',
    color: '#FD9D24',
    kaffahPillar: 'Maslahat Sosial',
    islamicPrinciple: 'Menjaga kenyamanan ruang hidup & tetangga',
    communityAction: 'Sebarkan informasi transportasi umum, jalur pejalan kaki, dan gerakan bersih lingkungan.',
    hashtag: '#SDG11',
    draftPrompt: 'Tulis utas singkat di Mastodon untuk mengajak warga menjaga kebersihan lingkungan sekitar dan menggunakan transportasi bersama.',
  },
  {
    number: 12,
    titleId: 'Konsumsi dan Produksi Bertanggung Jawab',
    cluster: 'ekonomi',
    color: '#BF8B2E',
    kaffahPillar: 'Keadilan Muamalah',
    islamicPrinciple: 'Anti-israf (tidak berlebih-lebihan)',
    communityAction: 'Dorong belanja bijak, tukar barang layak pakai, dan pengurangan plastik sekali pakai.',
    hashtag: '#SDG12',
    draftPrompt: 'Susun postingan Mastodon untuk mengajak komunitas mengurangi sampah plastik dan menghindari pembelian impulsif.',
  },
  {
    number: 13,
    titleId: 'Penanganan Perubahan Iklim',
    cluster: 'lingkungan',
    color: '#3F7E44',
    kaffahPillar: 'Maslahat Sosial',
    islamicPrinciple: 'Khalifah fil ardh (merawat bumi)',
    communityAction: 'Edukasi langkah adaptasi cuaca ekstrem dan pencegahan emisi karbon harian secara membumi.',
    hashtag: '#SDG13',
    draftPrompt: 'Tulis postingan Mastodon yang tenang dan membangun optimisme mengenai langkah nyata merawat bumi dari rumah.',
  },
  {
    number: 14,
    titleId: 'Ekosistem Lautan',
    cluster: 'lingkungan',
    color: '#0A97D9',
    kaffahPillar: 'Maslahat Sosial',
    islamicPrinciple: 'Menjaga sumber air & tidak membuat kerusakan',
    communityAction: 'Kurangi limbah rumah tangga dan mikroplastik yang berakhir di sungai menuju laut.',
    hashtag: '#SDG14',
    draftPrompt: 'Buatkan pengingat singkat di Mastodon tentang kaitan pengelolaan sampah plastik di rumah dengan kelestarian ekosistem sungai dan laut.',
  },
  {
    number: 15,
    titleId: 'Ekosistem Daratan',
    cluster: 'lingkungan',
    color: '#56C02B',
    kaffahPillar: 'Maslahat Sosial',
    islamicPrinciple: 'Sedekah menanam pohon & menyayangi makhluk',
    communityAction: 'Ajak penghijauan pekarangan, pembuatan kompos sederhana, dan kepedulian pada satwa sekitar.',
    hashtag: '#SDG15',
    draftPrompt: 'Susun postingan Mastodon tentang manfaat menanam pohon dan mengompos sampah organik sebagai kebaikan berkelanjutan.',
  },
  {
    number: 16,
    titleId: 'Perdamaian, Keadilan, dan Kelembagaan Tangguh',
    cluster: 'tatakelola',
    color: '#00689D',
    kaffahPillar: 'Akhlak & Hikmah',
    islamicPrinciple: 'Tabayyun, amanah, dan musyawarah adil',
    communityAction: 'Periksa kebenaran informasi sebelum membagikan ulang agar mencegah fitnah dan polarisasi.',
    hashtag: '#SDG16',
    draftPrompt: 'Tulis postingan Mastodon tentang kebiasaan tabayyun (cek fakta) sebelum meneruskan berita agar suasana komunitas tetap damai.',
  },
  {
    number: 17,
    titleId: 'Kemitraan untuk Mencapai Tujuan',
    cluster: 'tatakelola',
    color: '#19486A',
    kaffahPillar: 'Sikap Ilmiah',
    islamicPrinciple: 'Ta‘awun ‘ala al-birr (gotong royong kebaikan)',
    communityAction: 'Hubungkan lintas komunitas, relawan, dan instansi Fediverse untuk kolaborasi sosial terbuka.',
    hashtag: '#SDG17',
    draftPrompt: 'Susun ajakan kolaborasi di Mastodon agar berbagai komunitas lokal saling terhubung dalam program kebaikan bersama.',
  },
];

export const SDG_SAMPLE_IDEAS: Array<{ label: string; text: string }> = [
  {
    label: 'Tukar Buku & Seragam Warga',
    text: 'Kami berencana mengadakan gerakan tukar buku pelajaran dan seragam sekolah layak pakai di pelataran masjid setiap akhir semester, tanpa memungut biaya dan terbuka bagi seluruh warga sekitar.',
  },
  {
    label: 'Pengemasan Ramah Lingkungan UMKM',
    text: 'Komunitas UMKM kuliner kami ingin beralih dari wadah styrofoam ke kemasan guna ulang dan kantong kertas, sekaligus transparan soal tambahan biaya bahan agar pelanggan paham.',
  },
  {
    label: 'Klinik Literasi Cek Fakta Daring',
    text: 'Kami mau membuat sesi edukasi singkat sebulan sekali untuk melatih ibu-ibu dan pelajar mengenali hoaks, penipuan tautan, dan adab berkomentar di media sosial.',
  },
];

export function getSdgGoalByNumber(num: number): SdgGoal | undefined {
  return SDG_GOALS.find((g) => g.number === num);
}
