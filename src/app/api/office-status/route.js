import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import Redis from 'ioredis';
import { idolsDB } from '@/data/idols';

const REDIS_SUBSCRIBERS_KEY = 'k_oracle:subscribers:v1';
const REDIS_BRIEF_LOG_KEY = 'k_oracle:brief_logs:v1';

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

function verifyPin(req) {
  const expected = (process.env.OFFICE_PIN || '2026').trim();
  const provided = (req.headers.get('x-office-pin') || '').trim();
  return provided === expected;
}

function getBlogAndCardStats() {
  const blogDir = path.join(process.cwd(), 'src/content/blog');
  const manifestPath = path.join(process.cwd(), 'public/social-cards/viral_cards_manifest.json');

  let totalPosts = 0;
  let totalCards = 0;
  let latestDate = '2026-12-11';
  let latestIdols = [];

  try {
    const files = fs.readdirSync(blogDir).filter((f) => f.endsWith('.md'));
    totalPosts = files.length;
  } catch {
    totalPosts = 4072;
  }

  try {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    if (Array.isArray(manifest)) {
      totalCards = manifest.length;
      if (manifest.length > 0) {
        const lastItems = manifest.slice(-4);
        latestDate = lastItems[lastItems.length - 1]?.date || latestDate;
        latestIdols = lastItems.map((m) => m.idol).filter(Boolean);
      }
    }
  } catch {
    totalCards = 44;
  }

  return {
    totalPosts,
    totalCards,
    latestDate,
    latestIdols,
    totalIdols: Array.isArray(idolsDB) ? idolsDB.length : 500,
  };
}

async function getRedisTelemetry() {
  const redis = getRedis();
  if (!redis) {
    return { connected: false, activeSubscribers: 0, totalSubscribers: 0, recentBriefs: [] };
  }
  try {
    const [subsRaw, briefsRaw] = await Promise.all([
      redis.hgetall(REDIS_SUBSCRIBERS_KEY),
      redis.hgetall(REDIS_BRIEF_LOG_KEY),
    ]);
    const subs = Object.values(subsRaw || {}).map((v) => {
      try { return JSON.parse(v); } catch { return null; }
    }).filter(Boolean);
    const activeSubscribers = subs.filter((s) => s.status === 'active').length;
    const recentBriefs = Object.values(briefsRaw || {}).map((v) => {
      try { return JSON.parse(v); } catch { return null; }
    }).filter(Boolean);

    return {
      connected: true,
      activeSubscribers,
      totalSubscribers: subs.length,
      recentBriefs,
    };
  } catch (err) {
    console.error('[Office Redis Error]', err.message);
    return { connected: false, activeSubscribers: 0, totalSubscribers: 0, recentBriefs: [] };
  }
}

async function getResendStats() {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { configured: false, recentEmails: [] };
  try {
    const res = await fetch('https://api.resend.com/emails', {
      headers: { Authorization: `Bearer ${key}` },
      cache: 'no-store',
    });
    if (!res.ok) return { configured: true, recentEmails: [], error: `HTTP ${res.status}` };
    const data = await res.json();
    const list = Array.isArray(data?.data) ? data.data.slice(0, 5) : [];
    return {
      configured: true,
      recentEmails: list.map((e) => ({
        id: e.id,
        to: e.to?.[0] || '',
        subject: e.subject,
        status: e.last_event || 'sent',
        createdAt: e.created_at,
      })),
    };
  } catch {
    return { configured: true, recentEmails: [] };
  }
}

export async function GET(req) {
  if (!verifyPin(req)) {
    return NextResponse.json({ success: false, error: 'Unauthorized PIN' }, { status: 401 });
  }

  const [contentStats, redisStats, resendStats] = await Promise.all([
    Promise.resolve(getBlogAndCardStats()),
    getRedisTelemetry(),
    getResendStats(),
  ]);

  return NextResponse.json({
    success: true,
    timestamp: new Date().toISOString(),
    content: contentStats,
    redis: redisStats,
    resend: resendStats,
    infra: {
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      redisConfigured: Boolean(process.env.REDIS_URL),
      resendConfigured: Boolean(process.env.RESEND_API_KEY),
      cronConfigured: Boolean(process.env.CRON_SECRET),
    },
  });
}
