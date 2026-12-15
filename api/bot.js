const jalankanFitur = require('../fitur');

const TOKEN = (process.env.BOT_TOKEN || '').trim();
const API = `https://api.telegram.org/bot${TOKEN}`;

module.exports = async (req, res) => {
  if (!TOKEN) {
    return res.status(500).send('BOT_TOKEN belum diisi di Environment Variables Vercel!');
  }

  // 1. Saat dibuka di Browser (GET) -> Otomatis sambungkan Webhook ke Telegram
  if (req.method === 'GET') {
    const domain = `https://${req.headers.host}/api/bot`;
    const cek = await fetch(`${API}/setWebhook?url=${domain}`);
    const hasil = await cek.json();

    return res.status(200).json({
      status: 'Bot Online 24 Jam!',
      webhook: domain,
      telegram: hasil,
    });
  }

  // 2. Saat ada pesan masuk dari Telegram (POST)
  if (req.method === 'POST') {
    try {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      const msg = body?.message;

      if (msg && msg.text) {
        const reply = async (teks) => {
          await fetch(`${API}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chat_id: msg.chat.id,
              text: teks,
            }),
          });
        };

        await jalankanFitur(msg, reply);
      }
    } catch (err) {
      console.error('Error webhook:', err);
    }

    return res.status(200).send('OK');
  }

  return res.status(405).send('Method Not Allowed');
};
