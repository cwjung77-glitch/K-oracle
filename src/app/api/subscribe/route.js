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

// Graceful local-dev fallback when REDIS_URL is not configured
const memorySubscribers = new Map();

function normalizeEmail(raw) {
  return String(raw || '').trim().toLowerCase().slice(0, 180);
}

export async function POST(req) {
  try {
    const body = await req.json();
    const email = normalizeEmail(body?.email);
    const lang = String(body?.lang || 'en').slice(0, 10);
    const source = String(body?.source || 'home_cosmic_circle').slice(0, 60);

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
        return NextResponse.json({
          success: true,
          alreadySubscribed: false,
          storage: 'redis',
        });
      } catch (err) {
        console.error('[Subscribe Redis POST Error]', err.message);
      }
    }

    const already = memorySubscribers.get(email)?.status === 'active';
    memorySubscribers.set(email, record);
    return NextResponse.json({
      success: true,
      alreadySubscribed: already,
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

// 1-Click Unsubscribe endpoint (ready for Phase 2 monthly email footer links)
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
