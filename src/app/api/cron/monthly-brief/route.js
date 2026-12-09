export const maxDuration = 60;

import { NextResponse } from 'next/server';
import Redis from 'ioredis';

const REDIS_HASH_KEY = 'k_oracle:subscribers:v1';
const REDIS_LOG_KEY = 'k_oracle:brief_logs:v1';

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

async function generateMonthlyCopy(monthLabel) {
  const fallback = {
    subject: `✨ [Seoul Brief] ${monthLabel} Five-Element Forecast & K-Pop Compatibility Drops`,
    headline: `${monthLabel} Seoul Energy Shift`,
    elementForecast: `This month carries a crisp transition in the Korean 24 Solar Terms. Wood and Fire Day Masters gain strong creative momentum, while Earth and Metal charts benefit from decluttering commitments and locking in one high-leverage goal.`,
    idolSpotlight: `K-Pop fans are flocking to check their Day Master chemistry with BTS, BLACKPINK, Stray Kids, SEVENTEEN, and ILLIT. Test your live 1:1 Four Pillars resonance score in seconds.`,
    beautyTip: `Cheongdam Atelier Seasonal Tip: Shift away from flat chalky bases toward sheer glass-skin primers matched to your exact 12-season undertone, paired with a soft blurred gradient lip.`,
    vipOffer: `Unlock your full 2027 + 10-Year Daewoon Hanji VIP Masterplan ($11.99) or 6-Page Cheongdam Couture Personal Color PDF ($9.99) anytime.`,
  };

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return fallback;

  try {
    const prompt = `Write a concise, luxury, warm monthly newsletter brief for "The K-Oracle Seoul Brief" for ${monthLabel}.
Return ONLY valid JSON with these exact keys (no markdown fences):
{
  "subject": "Catchy email subject under 65 chars",
  "headline": "Short 4-6 word editorial headline",
  "elementForecast": "2-3 crisp sentences about this month's Korean Saju Five-Element energy & which Day Masters thrive",
  "idolSpotlight": "2 crisp sentences spotlighting K-Pop idol Saju compatibility trends",
  "beautyTip": "2 crisp sentences from Cheongdam Director Sora with a seasonal K-Beauty undertone/lip tip",
  "vipOffer": "1-2 inviting sentences highlighting the 2027 Daewoon VIP ($11.99) and Cheongdam Beauty VIP ($9.99)"
}`;

    const models = ['gemini-flash-latest', 'gemini-3.8-flash', 'gemini-2.5-flash'];
    let data = null;
    for (const model of models) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.7, responseMimeType: 'application/json' },
          }),
        }
      );
      if (res.ok) {
        data = await res.json();
        break;
      }
    }
    if (!data) return fallback;
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsed = JSON.parse(raw);
    return {
      subject: parsed.subject || fallback.subject,
      headline: parsed.headline || fallback.headline,
      elementForecast: parsed.elementForecast || fallback.elementForecast,
      idolSpotlight: parsed.idolSpotlight || fallback.idolSpotlight,
      beautyTip: parsed.beautyTip || fallback.beautyTip,
      vipOffer: parsed.vipOffer || fallback.vipOffer,
    };
  } catch (err) {
    console.error('[Monthly Brief Gemini Fallback]', err.message);
    return fallback;
  }
}

function buildMonthlyHtml(copy, email, monthLabel) {
  const unsubUrl = `https://www.thekoracle.com/api/unsubscribe?email=${encodeURIComponent(email)}`;
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /></head>
<body style="margin:0;padding:0;background-color:#F7F2E9;font-family:'Helvetica Neue',Arial,sans-serif;color:#1D1A16;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#F7F2E9;padding:32px 16px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background-color:#FFFDF8;border:1px solid #DFD3BC;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="background-color:#151214;padding:30px 32px;text-align:center;">
              <div style="display:inline-block;padding:4px 12px;border:1px solid #C99B3B;border-radius:999px;color:#E8C670;font-size:11px;letter-spacing:2px;font-weight:700;text-transform:uppercase;">SEOUL BRIEF • ${monthLabel.toUpperCase()}</div>
              <h1 style="margin:14px 0 6px;color:#FFFDF8;font-size:24px;font-weight:800;">${copy.headline}</h1>
              <p style="margin:0;color:#B8AFA3;font-size:13px;">Your 2-minute monthly Korean Saju &amp; Cheongdam K-Beauty dispatch</p>
            </td>
          </tr>
          <tr>
            <td style="padding:30px 32px;">
              <h2 style="margin:0 0 8px;font-size:15px;color:#9D174D;text-transform:uppercase;letter-spacing:1px;">01. Monthly Seoul Five-Element Forecast</h2>
              <p style="margin:0 0 22px;font-size:14px;line-height:1.7;color:#2E2924;">${copy.elementForecast}</p>

              <h2 style="margin:0 0 8px;font-size:15px;color:#2E6F64;text-transform:uppercase;letter-spacing:1px;">02. K-Pop Idol Compatibility Spotlight</h2>
              <p style="margin:0 0 22px;font-size:14px;line-height:1.7;color:#2E2924;">${copy.idolSpotlight}</p>

              <h2 style="margin:0 0 8px;font-size:15px;color:#9D174D;text-transform:uppercase;letter-spacing:1px;">03. Director Sora's Cheongdam K-Beauty Tip</h2>
              <p style="margin:0 0 22px;font-size:14px;line-height:1.7;color:#2E2924;">${copy.beautyTip}</p>

              <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#FAF4E8;border:1px solid #E5D7BE;border-radius:12px;margin:0 0 24px;">
                <tr>
                  <td style="padding:18px 20px;">
                    <div style="font-size:11px;font-weight:700;color:#B42C25;letter-spacing:1.5px;text-transform:uppercase;margin-bottom:6px;">04. Subscriber VIP Perk</div>
                    <p style="margin:0;font-size:14px;line-height:1.65;color:#2E2924;">${copy.vipOffer}</p>
                  </td>
                </tr>
              </table>

              <div style="text-align:center;">
                <a href="https://www.thekoracle.com/" style="display:inline-block;padding:14px 28px;background-color:#151214;color:#FAF4E8;text-decoration:none;border-radius:10px;font-weight:700;font-size:14px;">Open K-Oracle Seoul →</a>
              </div>
            </td>
          </tr>
          <tr>
            <td style="background-color:#F3ECE0;padding:18px 32px;text-align:center;border-top:1px solid #E5D7BE;font-size:12px;color:#7A7065;">
              <p style="margin:0 0 6px;">The K-Oracle Seoul Brief • Sent once a month on the 1st</p>
              <p style="margin:0;">
                <a href="https://www.thekoracle.com" style="color:#7A7065;">thekoracle.com</a> &nbsp;|&nbsp;
                <a href="${unsubUrl}" style="color:#9D174D;text-decoration:underline;">1-Click Unsubscribe</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function GET(req) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers.get('authorization');
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const resendKey = process.env.RESEND_API_KEY;
  if (!resendKey) {
    return NextResponse.json({ success: false, error: 'RESEND_API_KEY not configured' }, { status: 500 });
  }

  const redis = getRedis();
  if (!redis) {
    return NextResponse.json({ success: false, error: 'REDIS_URL not configured' }, { status: 500 });
  }

  const now = new Date();
  const monthKey = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
  const monthLabel = now.toLocaleString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });

  // Prevent accidental duplicate monthly send unless ?force=1
  const { searchParams } = new URL(req.url);
  const force = searchParams.get('force') === '1';
  const prevLog = await redis.hget(REDIS_LOG_KEY, monthKey);
  if (prevLog && !force) {
    return NextResponse.json({ success: true, skipped: true, reason: `Already sent for ${monthKey}`, prevLog: JSON.parse(prevLog) });
  }

  const allRaw = await redis.hgetall(REDIS_HASH_KEY);
  const activeEmails = Object.values(allRaw || {})
    .map((v) => {
      try { return JSON.parse(v); } catch { return null; }
    })
    .filter((rec) => rec && rec.status === 'active' && rec.email)
    .map((rec) => rec.email);

  if (activeEmails.length === 0) {
    return NextResponse.json({ success: true, monthKey, sentCount: 0, message: 'No active subscribers yet' });
  }

  const copy = await generateMonthlyCopy(monthLabel);
  const fromAddress = process.env.RESEND_FROM_EMAIL || 'The K-Oracle Seoul <brief@thekoracle.com>';

  let sentCount = 0;
  let failedCount = 0;

  for (const email of activeEmails) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [email],
          subject: copy.subject,
          html: buildMonthlyHtml(copy, email, monthLabel),
        }),
      });
      if (res.ok) sentCount++;
      else failedCount++;
    } catch {
      failedCount++;
    }
  }

  const logEntry = {
    monthKey,
    monthLabel,
    totalActive: activeEmails.length,
    sentCount,
    failedCount,
    sentAt: new Date().toISOString(),
  };
  await redis.hset(REDIS_LOG_KEY, monthKey, JSON.stringify(logEntry));

  return NextResponse.json({ success: true, ...logEntry });
}
