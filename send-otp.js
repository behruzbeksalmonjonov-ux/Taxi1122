exports.handler = async (event) => {
  // CORS headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json',
  };

  // OPTIONS preflight
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  try {
    const { username, code, name } = JSON.parse(event.body);

    if (!username || !code) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'username va code kerak' })
      };
    }

    const BOT_TOKEN = '8431381173:AAEgeY4u3yng2Un8RItaYdrJbBOHf4StzH8';

    // 1. Username orqali chat_id olish
    // Avval foydalanuvchi botga /start yozgan bo'lishi kerak
    const updatesRes = await fetch(
      `https://api.telegram.org/bot${BOT_TOKEN}/getUpdates?limit=100`
    );
    const updatesData = await updatesRes.json();

    let chatId = null;
    const cleanUsername = username.replace('@', '').toLowerCase();

    if (updatesData.ok && updatesData.result) {
      for (const update of updatesData.result) {
        const msg = update.message || update.channel_post;
        if (msg && msg.chat) {
          const uname = (msg.chat.username || '').toLowerCase();
          const firstName = (msg.chat.first_name || '').toLowerCase();
          if (uname === cleanUsername || firstName === cleanUsername) {
            chatId = msg.chat.id;
            break;
          }
        }
      }
    }

    if (!chatId) {
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({
          error: 'not_started',
          message: `@${cleanUsername} botga /start yozmagan. Avval @Taxi1122OtpBot ga /start yuboring!`
        })
      };
    }

    // 2. Kod yuborish
    const text = `🚕 *Taxi 1122 — Tasdiqlash Kodi*\n\nSalom, *${name || 'Foydalanuvchi'}*!\n\nSizning tasdiqlash kodingiz:\n\n🔐 *${code}*\n\nKod 5 daqiqa amal qiladi.\n⚠️ Kodni hech kimga bermang!`;

    const sendRes = await fetch(
      `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: 'Markdown'
        })
      }
    );

    const sendData = await sendRes.json();

    if (sendData.ok) {
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ success: true, message: 'Kod yuborildi!' })
      };
    } else {
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ error: 'send_failed', detail: sendData.description })
      };
    }

  } catch (err) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: err.message })
    };
  }
};
