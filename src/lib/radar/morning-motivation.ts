interface MotivationEntry {
  theme: string;
  quote: string;
  reminder: string;
}

const MORNING_MOTIVATIONS: MotivationEntry[] = [
  {
    theme: 'Rezeki & Ikhtiar',
    quote: 'Rezeki tidak pernah salah alamat, ia selalu mencari orang yang tekun menjemputnya dengan niat baik dan kerja nyata.',
    reminder: 'Setiap langkah hari ini adalah tabungan masa depan untuk keluarga dan Afidah Ilhama Fikri.',
  },
  {
    theme: 'Bahagia dalam Proses',
    quote: 'Ketenangan hati membuat pikiran lebih jernih dalam bekerja; jangan lupa tersenyum sebelum membuka pekerjaan pertama hari ini.',
    reminder: 'Bahagia bukan menunggu semuanya sempurna, tapi mensyukuri progres kecil sambil terus melangkah bersama orang tercinta.',
  },
  {
    theme: 'Konsistensi & Kualitas',
    quote: 'Skill yang diasah setiap hari dan tanggung jawab yang dijaga penuh akan membuka pintu rezeki yang lebih luas dari yang kita duga.',
    reminder: 'Niatkan setiap baris kode dan usaha hari ini sebagai bekal membangun rumah tangga yang hangat dan berkecukupan.',
  },
  {
    theme: 'Keluarga & Tujuan',
    quote: 'Lelah bekerja terasa ringan ketika kita ingat siapa yang ingin kita bahagiakan sepulang kerja nanti.',
    reminder: 'Doa keluarga dan senyum Afidah Ilhama Fikri adalah alasan terkuat untuk tetap fokus dan pantang menyerah.',
  },
  {
    theme: 'Fokus & Nilai Tambah',
    quote: 'Uang adalah hasil sampingan dari seberapa nyata masalah orang lain yang berhasil kita selesaikan dengan tulus.',
    reminder: 'Berikan karya terbaik hari ini; rezeki halal yang berkah akan mengikuti kualitas dan amanah yang kita jaga.',
  },
  {
    theme: 'Sabar & Bertumbuh',
    quote: 'Peluang besar sering datang kepada mereka yang tetap tenang, sabar memperbaiki diri, dan siap saat kesempatan tiba.',
    reminder: 'Tetap jaga kesehatan, jaga hati, dan terus bergerak maju demi masa depan bersama keluarga dan Afidah Ilhama Fikri.',
  },
  {
    theme: 'Keberkahan Harta',
    quote: 'Bukan hanya seberapa banyak yang masuk hari ini, tetapi seberapa tenang, halal, dan bermanfaat rezeki itu untuk orang-orang tersayang.',
    reminder: 'Semoga setiap rupiah yang dijemput hari ini membawa keberkahan, kelapangan, dan kebahagiaan.',
  },
  {
    theme: 'Keberanian Melangkah',
    quote: 'Satu proposal yang dikirim hari ini atau satu masalah yang diselesaikan tuntas jauh lebih berharga daripada seribu rencana yang ditunda.',
    reminder: 'Maju selangkah lagi hari ini untuk cita-cita hidup yang mapan dan penuh syukur bersama Afidah Ilhama Fikri.',
  },
  {
    theme: 'Ketekunan',
    quote: 'Hasil besar jarang datang dalam semalam, tetapi selalu lahir dari kebiasaan disiplin yang dijaga setiap pagi.',
    reminder: 'Mulai pagi ini dengan tenang; keluarga selalu mendoakan kelancaran setiap urusanmu.',
  },
  {
    theme: 'Syukur & Cukup',
    quote: 'Hati yang bersyukur membuat rezeki terasa luas, sementara usaha yang konsisten membuat masa depan semakin kokoh.',
    reminder: 'Jaga keseimbangan antara mengejar target finansial dan menikmati waktu bersama orang-orang tersayang.',
  },
  {
    theme: 'Kemandirian Finansial',
    quote: 'Mengelola keuangan dengan rapi sama pentingnya dengan mencari pemasukan baru; keduanya menjaga ketenangan hidup jangka panjang.',
    reminder: 'Setiap keputusan bijak hari ini mendekatkan kita pada kehidupan keluarga yang stabil dan tenteram.',
  },
  {
    theme: 'Amanah & Profesional',
    quote: 'Kepercayaan adalah aset paling mahal. Jaga komunikasi, tepati janji, dan selesaikan pekerjaan dengan hati.',
    reminder: 'Dari kepercayaan itulah rezeki jangka panjang mengalir untuk membahagiakan keluarga dan Afidah Ilhama Fikri.',
  },
  {
    theme: 'Energi Pagi',
    quote: 'Pagi adalah kesempatan baru untuk memperbaiki kemarin, menjemput peluang baru, dan menjaga semangat tetap menyala.',
    reminder: 'Tarik napas, niatkan karena kebaikan, dan hadapi hari ini dengan percaya diri.',
  },
  {
    theme: 'Bahagia Bersama',
    quote: 'Kesuksesan sejati terasa lengkap ketika bisa berbagi tawa, ketenangan, dan rasa aman bersama keluarga serta pasangan tercinta.',
    reminder: 'Semangat terus berkarya dan menjemput rezeki terbaik untuk masa depan bersama Afidah Ilhama Fikri.',
  },
];

export function getDailyMorningMotivation(now = new Date()): {
  dateLabel: string;
  entry: MotivationEntry;
  html: string;
} {
  const jakartaFormatter = new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const dateLabel = jakartaFormatter.format(now);

  // Compute deterministic Jakarta day number so quote rotates daily
  const jakartaOffsetMs = 7 * 60 * 60 * 1000;
  const dayIndex = Math.floor((now.getTime() + jakartaOffsetMs) / (24 * 60 * 60 * 1000));
  const entry = MORNING_MOTIVATIONS[Math.abs(dayIndex) % MORNING_MOTIVATIONS.length];

  const html = [
    `<b>Selamat Pagi, Hilman</b>`,
    `<i>${dateLabel} · 07:30 WIB</i>`,
    '',
    `<b>[${entry.theme}]</b>`,
    `"${entry.quote}"`,
    '',
    `${entry.reminder}`,
    '',
    `Bismillah — semangat menjemput rezeki halal, tetap bahagia, dan jaga kesehatan untuk keluarga &amp; <b>Afidah Ilhama Fikri</b>.`,
  ].join('\n');

  return { dateLabel, entry, html };
}
