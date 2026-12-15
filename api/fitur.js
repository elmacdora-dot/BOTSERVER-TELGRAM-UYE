// Terjemahan kode cuaca standar WMO ke Bahasa Indonesia
function deskripsiCuaca(kode) {
  if (kode === 0) return 'Cerah ☀️';
  if ([1, 2, 3].includes(kode)) return 'Cerah Berawan ⛅';
  if ([45, 48].includes(kode)) return 'Berkabut 🌫️';
  if ([51, 53, 55, 56, 57].includes(kode)) return 'Gerimis 🌦️';
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(kode)) return 'Hujan 🌧️';
  if ([71, 73, 75, 77, 85, 86].includes(kode)) return 'Salju ❄️';
  if ([95, 96, 99].includes(kode)) return 'Hujan Petir ⛈️';
  return 'Berawan 🌤️';
}

// Fungsi mengambil data cuaca berdasarkan nama kota
async function cekCuaca(namaKota) {
  // 1. Cari titik koordinat kota
  const geoRes = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(namaKota)}&count=1&language=id&format=json`
  );
  const geoData = await geoRes.json();

  if (!geoData.results || geoData.results.length === 0) {
    return `❌ Kota "${namaKota}" tidak ditemukan. Coba cek ejaannya lagi.`;
  }

  const lokasi = geoData.results[0];

  // 2. Ambil data cuaca terkini dari koordinat tersebut
  const weatherRes = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${lokasi.latitude}&longitude=${lokasi.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`
  );
  const weatherData = await weatherRes.json();
  const c = weatherData.current;

  return [
    `🌍 Cuaca ${lokasi.name}${lokasi.admin1 ? `, ${lokasi.admin1}` : ''} (${lokasi.country})`,
    '',
    `• Kondisi : ${deskripsiCuaca(c.weather_code)}`,
    `• Suhu : ${c.temperature_2m}°C`,
    `• Kelembapan : ${c.relative_humidity_2m}%`,
    `• Angin : ${c.wind_speed_10m} km/jam`,
  ].join('\n');
}

module.exports = async (msg, reply) => {
  const text = msg.text.trim();
  const nama = msg.from?.first_name || 'Cuy';

  // Perintah /start
  if (text.startsWith('/start')) {
    await reply(
      [
        `Halo ${nama}! 👋`,
        'Bot sudah online 24 jam nonstop di Vercel.',
        '',
        'Ketik /menu untuk melihat semua perintah.',
      ].join('\n')
    );
  }

  // Perintah /menu
  else if (text.startsWith('/menu')) {
    await reply(
      [
        '📋 Daftar Perintah Bot:',
        '• /start - Mulai bot',
        '• /cuaca [nama kota] - Cek cuaca terkini (Contoh: /cuaca Jakarta)',
        '• /ping - Cek respon server',
      ].join('\n')
    );
  }

  // Perintah /ping
  else if (text.startsWith('/ping')) {
    await reply('Pong! Server aktif 🚀');
  }

  // Perintah /cuaca [nama kota]
  else if (text.startsWith('/cuaca')) {
    const kota = text.replace(/^\/cuaca(@\w+)?/i, '').trim();

    if (!kota) {
      await reply('Masukkan nama kotanya juga cuy.\nContoh: /cuaca Bandung');
      return;
    }

    try {
      const hasilCuaca = await cekCuaca(kota);
      await reply(hasilCuaca);
    } catch (error) {
      await reply('⚠️ Gagal mengambil data cuaca saat ini. Coba beberapa saat lagi.');
    }
  }
};
