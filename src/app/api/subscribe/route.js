import { NextResponse } from 'next/server';
import Redis from 'ioredis';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const REDIS_HASH_KEY = 'k_oracle:subscribers:v1';

// Reuse a single Redis client across hot invocations if REDIS_URL is configured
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

const memorySubscribers = new Map();

function normalizeEmail(raw) {
  return String(raw || '').trim().toLowerCase().slice(0, 180);
}

function buildWelcomeHtml(email, lang) {
  const unsubUrl = `https://www.thekoracle.com/api/unsubscribe?email=${encodeURIComponent(email)}`;
  const isKo = lang === 'ko';

  return `<!DOCTYPE html>
<html lang="${isKo ? 'ko' : 'en'}">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /></head>
<body style="margin:0;padding:0;background-color:#F7F2E9;font-family:'Helvetica Neue',Arial,sans-serif;color:#1D1A16;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#F7F2E9;padding:32px 16px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;background-color:#FFFDF8;border:1px solid #DFD3BC;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="background-color:#151214;padding:28px 32px;text-align:center;">
              <div style="display:inline-block;padding:4px 12px;border:1px solid #C99B3B;border-radius:999px;color:#E8C670;font-size:11px;letter-spacing:2px;font-weight:700;text-transform:uppercase;">THE K-ORACLE SEOUL BRIEF</div>
              <h1 style="margin:14px 0 6px;color:#FFFDF8;font-size:24px;font-weight:800;letter-spacing:-0.3px;">
                ${isKo ? '서울 오행 브리핑에 오신 것을 환영합니다' : 'Welcome to The K-Oracle Seoul Brief'}
              </h1>
              <p style="margin:0;color:#B8AFA3;font-size:13px;">
                ${isKo ? '매월 1일, 서울의 오행 흐름과 K-컬처 인사이트를 2분 컷으로 전해드립니다.' : 'Sent once a month on the 1st — Seoul Five-Element shifts & K-Culture insights.'}
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <p style="margin:0 0 16px;font-size:15px;line-height:1.7;color:#2E2924;">
                ${isKo
                  ? '안녕하세요! <strong>The K-Oracle Seoul Brief</strong> 구독이 정상적으로 완료되었습니다. 매월 1일마다 아래 4가지 큐레이션을 가장 먼저 받아보실 수 있습니다:'
                  : 'Welcome in! You are officially on the <strong>K-Oracle Seoul Brief</strong> list. On the 1st of every month, you will receive:'}
              </p>
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#FAF4E8;border:1px solid #E5D7BE;border-radius:12px;margin:0 0 24px;">
                <tr>
                  <td style="padding:18px 20px;font-size:14px;line-height:1.8;color:#2E2924;">
                    • <strong>${isKo ? '이달의 서울 오행 날씨' : 'Monthly Seoul Element Forecast'}</strong><br/>
                    • <strong>${isKo ? '이달의 K-Pop 아이돌 궁합 스포트라이트' : 'Trending K-Pop Idol Compatibility Drops'}</strong><br/>
                    • <strong>${isKo ? '청담 아틀리에 시즌 퍼스널컬러 & 립 팁' : 'Cheongdam Atelier Seasonal K-Beauty Picks'}</strong><br/>
                    • <strong>${isKo ? '구독자 전용 VIP 리포트 우선 혜택' : 'Subscriber-Only VIP Masterplan Perks'}</strong>
                  </td>
                </tr>
              </table>
              <div style="text-align:center;margin:24px 0 8px;">
                <a href="https://www.thekoracle.com/" style="display:inline-block;padding:14px 28px;background-color:#151214;color:#FAF4E8;text-decoration:none;border-radius:10px;font-weight:700;font-size:14px;">
                  ${isKo ? '지금 무료 사주 · 퍼스널컬러 보러가기 →' : 'Explore Free Saju & K-Beauty Scan →'}
                </a>
              </div>
            </td>
          </tr>
          <tr>
            <td style="background-color:#F3ECE0;padding:18px 32px;text-align:center;border-top:1px solid #E5D7BE;font-size:12px;color:#7A7065;">
              <p style="margin:0 0 6px;">K-Oracle Seoul • Authentic Korean Manseryeok &amp; Cheongdam Personal Color</p>
              <p style="margin:0;">
                <a href="https://www.thekoracle.com" style="color:#7A7065;">thekoracle.com</a> &nbsp;|&nbsp;
                <a href="${unsubUrl}" style="color:#9D174D;text-decoration:underline;">${isKo ? '1-클릭 수신거부' : '1-Click Unsubscribe'}</a>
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

async function sendWelcomeEmail(email, lang) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { sent: false, reason: 'no_api_key' };

  const fromAddress = process.env.RESEND_FROM_EMAIL || 'The K-Oracle Seoul <brief@thekoracle.com>';
  const subject = lang === 'ko'
    ? '✨ [K-Oracle] 서울 오행 월간 브리핑 구독이 완료되었습니다'
    : '✨ Welcome to The K-Oracle Seoul Brief (Monthly Edition)';

  const trySend = async (from) => {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [email],
        subject,
        html: buildWelcomeHtml(email, lang),
      }),
    });
    return res;
  };

  try {
    let res = await trySend(fromAddress);
    if (!res.ok && fromAddress !== 'The K-Oracle Seoul <onboarding@resend.dev>') {
      // Fallback to Resend sandbox sender if custom domain DNS is not yet verified
      res = await trySend('The K-Oracle Seoul <onboarding@resend.dev>');
    }
    if (!res.ok) {
      const errText = await res.text();
      console.error('[Resend Welcome Error]', res.status, errText.slice(0, 200));
      return { sent: false, reason: `http_${res.status}` };
    }
    return { sent: true };
  } catch (err) {
    console.error('[Resend Welcome Exception]', err.message);
    return { sent: false, reason: 'exception' };
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const email = normalizeEmail(body?.email);
    const lang = String(body?.lang || 'en').slice(0, 10);
    const source = String(body?.source || 'home_seoul_brief').slice(0, 60);

    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    const record = {
      email,
      lang,
      source,
      status: 'active',
      joinedAt: new Date().toISOString(),
    };

    const redis = getRedis();
    if (redis) {
      try {
        const existingRaw = await redis.hget(REDIS_HASH_KEY, email);
        if (existingRaw) {
          const existing = JSON.parse(existingRaw);
          if (existing?.status === 'active') {
            return NextResponse.json({
              success: true,
              alreadySubscribed: true,
              storage: 'redis',
            });
          }
        }
        await redis.hset(REDIS_HASH_KEY, email, JSON.stringify(record));
        const welcome = await sendWelcomeEmail(email, lang);
        return NextResponse.json({
          success: true,
          alreadySubscribed: false,
          welcomeEmailSent: welcome.sent,
          storage: 'redis',
        });
      } catch (err) {
        console.error('[Subscribe Redis POST Error]', err.message);
      }
    }

    const already = memorySubscribers.get(email)?.status === 'active';
    memorySubscribers.set(email, record);
    let welcome = { sent: false };
    if (!already) {
      welcome = await sendWelcomeEmail(email, lang);
    }
    return NextResponse.json({
      success: true,
      alreadySubscribed: already,
      welcomeEmailSent: welcome.sent,
      storage: 'memory',
    });
  } catch (err) {
    console.error('[Subscribe POST Error]', err);
    return NextResponse.json(
      { success: false, error: 'Unable to process subscription right now.' },
      { status: 500 }
    );
  }
}

export async function DELETE(req) {
  try {
    const { searchParams } = new URL(req.url);
    const email = normalizeEmail(searchParams.get('email'));
    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json({ success: false, error: 'Invalid email' }, { status: 400 });
    }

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
        return NextResponse.json({ success: true, status: 'unsubscribed', storage: 'redis' });
      } catch (err) {
        console.error('[Subscribe Redis DELETE Error]', err.message);
      }
    }

    if (memorySubscribers.has(email)) {
      const existing = memorySubscribers.get(email);
      memorySubscribers.set(email, { ...existing, status: 'unsubscribed' });
    }
    return NextResponse.json({ success: true, status: 'unsubscribed', storage: 'memory' });
  } catch (err) {
    console.error('[Subscribe DELETE Error]', err);
    return NextResponse.json({ success: false, error: 'Unsubscribe failed' }, { status: 500 });
  }
}
