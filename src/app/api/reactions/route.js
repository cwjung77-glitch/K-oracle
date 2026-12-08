import { NextResponse } from 'next/server';
import Redis from 'ioredis';

const VALID_TYPES = ['heart', 'fire', 'sparkle', 'shock'];
const DEFAULT_COUNTS = { heart: 0, fire: 0, sparkle: 0, shock: 0 };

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

// Graceful fallback store when REDIS_URL is not configured locally/yet
const memoryStore = new Map();

function sanitizeSlug(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '')
    .slice(0, 140);
}

async function readCounts(slug) {
  const redis = getRedis();
  if (redis) {
    try {
      const data = await redis.hgetall(`blog:reactions:${slug}`);
      return {
        counts: {
          heart: Math.max(0, parseInt(data?.heart || '0', 10) || 0),
          fire: Math.max(0, parseInt(data?.fire || '0', 10) || 0),
          sparkle: Math.max(0, parseInt(data?.sparkle || '0', 10) || 0),
          shock: Math.max(0, parseInt(data?.shock || '0', 10) || 0),
        },
        storage: 'redis',
      };
    } catch (err) {
      console.error('[Reactions Redis GET Error]', err.message);
    }
  }
  const existing = memoryStore.get(slug) || { ...DEFAULT_COUNTS };
  return { counts: { ...existing }, storage: 'memory' };
}

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const slug = sanitizeSlug(searchParams.get('slug'));
  if (!slug) {
    return NextResponse.json({ success: false, counts: DEFAULT_COUNTS }, { status: 400 });
  }
  const result = await readCounts(slug);
  return NextResponse.json({ success: true, ...result });
}

export async function POST(req) {
  try {
    const body = await req.json();
    const slug = sanitizeSlug(body?.slug);
    const type = body?.type ? String(body.type) : null;
    const previousType = body?.previousType ? String(body.previousType) : null;

    if (!slug) {
      return NextResponse.json({ success: false, error: 'Missing slug' }, { status: 400 });
    }
    if (type && !VALID_TYPES.includes(type)) {
      return NextResponse.json({ success: false, error: 'Invalid reaction type' }, { status: 400 });
    }
    if (previousType && !VALID_TYPES.includes(previousType)) {
      return NextResponse.json({ success: false, error: 'Invalid previousType' }, { status: 400 });
    }
    if (!type && !previousType) {
      const result = await readCounts(slug);
      return NextResponse.json({ success: true, ...result });
    }

    const redis = getRedis();
    if (redis) {
      try {
        const key = `blog:reactions:${slug}`;
        const pipeline = redis.pipeline();
        if (previousType) {
          pipeline.hincrby(key, previousType, -1);
        }
        if (type) {
          pipeline.hincrby(key, type, 1);
        }
        await pipeline.exec();

        const data = await redis.hgetall(key);
        const counts = {
          heart: Math.max(0, parseInt(data?.heart || '0', 10) || 0),
          fire: Math.max(0, parseInt(data?.fire || '0', 10) || 0),
          sparkle: Math.max(0, parseInt(data?.sparkle || '0', 10) || 0),
          shock: Math.max(0, parseInt(data?.shock || '0', 10) || 0),
        };
        // Clamp negative floor in Redis if needed
        if (previousType && parseInt(data?.[previousType] || '0', 10) < 0) {
          await redis.hset(key, previousType, 0);
        }
        return NextResponse.json({ success: true, counts, storage: 'redis' });
      } catch (err) {
        console.error('[Reactions Redis POST Error]', err.message);
      }
    }

    // Memory fallback
    const current = memoryStore.get(slug) || { ...DEFAULT_COUNTS };
    if (previousType) current[previousType] = Math.max(0, (current[previousType] || 0) - 1);
    if (type) current[type] = (current[type] || 0) + 1;
    memoryStore.set(slug, current);

    return NextResponse.json({ success: true, counts: { ...current }, storage: 'memory' });
  } catch (err) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
