import Redis from 'ioredis';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const REDIS_HASH_KEY = 'k_oracle:subscribers:v1';

let redisClient = null;
function getRedis() {
  if (!process.env.REDIS_URL) return null;
  if (!redisClient) {
    redisClient = new Redis(process.env.REDIS_URL, {
      maxRetriesPerRequest: 2,
      connectTimeout: 4000,
      lazyConnect: true,
    });
  }
  return redisClient;
}

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const email = String(searchParams.get('email') || '').trim().toLowerCase().slice(0, 180);

  if (EMAIL_REGEX.test(email)) {
    const redis = getRedis();
    if (redis) {
      try {
        const existingRaw = await redis.hget(REDIS_HASH_KEY, email);
        if (existingRaw) {
          const existing = JSON.parse(existingRaw);
          existing.status = 'unsubscribed';
          existing.unsubscribedAt = new Date().toISOString();
          await redis.hset(REDIS_HASH_KEY, email, JSON.stringify(existing));
        }
      } catch (err) {
        console.error('[Unsubscribe Redis Error]', err.message);
      }
    }
  }

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Unsubscribed • The K-Oracle Seoul</title>
</head>
<body style="margin:0;padding:40px 16px;background:#F7F2E9;font-family:'Helvetica Neue',Arial,sans-serif;color:#1D1A16;text-align:center;">
  <div style="max-width:480px;margin:40px auto;background:#FFFDF8;border:1px solid #DFD3BC;border-radius:16px;padding:36px 28px;">
    <div style="font-size:11px;letter-spacing:2px;font-weight:700;color:#9D174D;text-transform:uppercase;margin-bottom:10px;">THE K-ORACLE SEOUL</div>
    <h1 style="margin:0 0 12px;font-size:22px;font-weight:800;">You have been unsubscribed</h1>
    <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#574E46;">
      ${email ? `<strong>${email.replace(/[<>&"']/g, '')}</strong> has been removed from The K-Oracle Seoul Brief.` : 'Your email has been removed from The K-Oracle Seoul Brief.'}
      You will not receive any further monthly emails.
    </p>
    <a href="https://www.thekoracle.com/" style="display:inline-block;padding:12px 24px;background:#151214;color:#FAF4E8;text-decoration:none;border-radius:10px;font-weight:700;font-size:13px;">Return to K-Oracle</a>
  </div>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}
