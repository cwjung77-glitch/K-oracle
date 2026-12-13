import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const matter = require('gray-matter');
const { getKoreanSaju } = require('../src/utils/sajuCalculator.js');

const ROOT = process.cwd();
const BLOG_DIR = path.join(ROOT, 'src/content/blog');
const IDOLS_PATH = path.join(ROOT, 'src/data/idols.js');
const MANIFEST_PATH = path.join(ROOT, 'public/social-cards/viral_cards_manifest.json');
const STATUS_PATH = path.join(ROOT, 'public/social-cards/autopilot_last_run.json');
const DRY_RUN = process.argv.includes('--dry-run');

// Today in KST (YYYY-MM-DD), or explicit TARGET_DATE env override for backfill
const nowKst = new Date(Date.now() + 9 * 60 * 60 * 1000);
const TARGET_DATE = process.env.TARGET_DATE || nowKst.toISOString().slice(0, 10);

const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'th', name: 'Thai' },
  { code: 'id', name: 'Indonesian' },
  { code: 'ja', name: 'Japanese' },
  { code: 'de', name: 'German' },
  { code: 'it', name: 'Italian' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'pl', name: 'Polish' },
  { code: 'ru', name: 'Russian' },
  { code: 'vi', name: 'Vietnamese' },
  { code: 'fr', name: 'French' },
];

const SEASONS = [
  {
    name: 'Spring Warm (봄 웜톤 — Bright / Light Spring)',
    tag: 'Spring Warm',
    best: 'Soft coral-peach, warm creamy ivory, sunny apricot, bright sky-aqua, and delicate champagne-gold jewelry',
    worst: 'Heavy jet-black gothic shades, muddy dark charcoal, icy neon lavender, and stark cold silver',
    aesthetic: 'Luminous Seoul peach-dew radiance with warm honey/chestnut hair, sheer ivory-peach glass skin, and juicy coral-apricot lip tints',
  },
  {
    name: 'Summer Cool (여름 쿨톤 — Clear / Soft Summer)',
    tag: 'Summer Cool',
    best: 'Misty sky blue, soft cool lavender-rose, crisp pearl white, slate navy, dusty berry, and sleek brushed silver',
    worst: 'Warm mustard yellow, burnt orange-terracotta, muddy camel brown, and heavy yellowish olive',
    aesthetic: 'Effortless Cheongdam cool porcelain clarity with ash-brown or soft raven hair, cool rose-mauve blush, and blurred berry-pink lip tints',
  },
  {
    name: 'Autumn Warm (가을 웜톤 — Deep / Classic Autumn)',
    tag: 'Autumn Warm',
    best: 'Rich espresso brown, warm camel suede, burnt terracotta, deep forest olive, muted brick-rose, and antique brushed gold',
    worst: 'Icy pastel pink, stark electric cobalt, chalky cool lavender, and cold chrome silver',
    aesthetic: 'Old-money Cheongdam quiet luxury with glossy chocolate-chestnut hair, bronze-cocoa eye contour, and velvet brick-fig lip tints',
  },
  {
    name: 'Winter Cool (겨울 쿨톤 — Clear / Bright Winter)',
    tag: 'Winter Cool',
    best: 'Jet obsidian black, crisp optic white, vivid cherry-crimson red, royal cobalt blue, cool fuchsia, and polished chrome silver',
    worst: 'Muddy mustard yellow, warm orange-terracotta, dusty beige-camel, and muted olive-khaki',
    aesthetic: 'High-contrast Seoul spotlight glamour with glossy jet-black or icy ash hair, luminous glass-skin base, sharp eyeliner, and cherry-berry glossy lips',
  },
];

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function parseIdol(entry) {
  const m = String(entry.name || '').match(/^(.+?)\s*\(([^)]+)\)$/);
  const member = m ? m[1].trim() : String(entry.name || '').trim();
  const group = m ? m[2].trim() : 'Solo';
  const base = group && group !== 'Solo' && group !== 'Solo/Unknown'
    ? `${slugify(group)}-${slugify(member)}`
    : slugify(member);
  return {
    member,
    group,
    display: group && group !== 'Solo' && group !== 'Solo/Unknown' ? `${group} ${member}` : member,
    base,
    dob: entry.dob,
  };
}

function loadIdols() {
  const raw = fs.readFileSync(IDOLS_PATH, 'utf8');
  const start = raw.indexOf('[');
  const end = raw.lastIndexOf(']');
  if (start === -1 || end === -1) throw new Error('Could not parse idolsDB array');
  return JSON.parse(raw.slice(start, end + 1));
}

function pickDailyPillars() {
  const idols = loadIdols();
  const existingList = fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith('.md'));

  const sajuPicks = [];
  const beautyPicks = [];
  const usedBases = new Set();

  for (const rawIdol of idols) {
    if (!rawIdol?.dob || !/^\d{4}-\d{2}-\d{2}$/.test(rawIdol.dob)) continue;
    const idol = parseIdol(rawIdol);
    if (!idol.base || idol.base.length < 3 || usedBases.has(idol.base)) continue;

    const groupSlug = slugify(idol.group);
    const memberSlug = slugify(idol.member);

    const matchesIdol = (filename) => {
      if (filename.startsWith(`${idol.base}-`)) return true;
      if (groupSlug && groupSlug !== 'solo' && memberSlug.length >= 2) {
        return filename.includes(groupSlug) && filename.includes(`-${memberSlug}-`);
      }
      return false;
    };

    const hasSaju = existingList.some((f) => matchesIdol(f) && f.includes('saju'));
    const hasBeauty = existingList.some(
      (f) => matchesIdol(f) && (f.includes('color') || f.includes('beauty'))
    );

    if (sajuPicks.length < 2 && !hasSaju) {
      const [y, mo, d] = idol.dob.split('-').map(Number);
      const saju = getKoreanSaju(y, mo, d, 12, 0, { gender: 'female' });
      if (saju && saju.raw) {
        const currentYear = Number(TARGET_DATE.slice(0, 4));
        const activeDw =
          saju.daewoon.find((dw) => currentYear >= dw.startYear && currentYear <= dw.endYear) ||
          saju.daewoon[1] ||
          saju.daewoon[0];
        const nextDw = saju.daewoon[saju.daewoon.indexOf(activeDw) + 1] || activeDw;

        sajuPicks.push({
          type: 'SAJU',
          idol: idol.display,
          baseSlug: `${idol.base}-saju-analysis`,
          tags: ['Saju', 'Korean Astrology', 'Four Pillars of Destiny', idol.group, idol.member].filter(Boolean),
          promptContext: `Subject: ${idol.display} (born ${idol.dob}).
VERIFIED KOREAN MANSERYEOK FOUR PILLARS (DO NOT CONTRADICT):
- Year Pillar (Roots): ${saju.yearPillar} [${saju.raw.year}]
- Month Pillar (Environment): ${saju.monthPillar} [${saju.raw.month}]
- Day Pillar (Self): ${saju.dayPillar} [${saju.raw.day}]
- Hour Pillar (Destiny/Potential): Unknown / Hidden Potential
- Day Master: **${saju.dayMaster}** (${saju.dayElement} Core Element) — decode their artistic charisma, stage discipline, emotional warmth, and fan magnetism directly from these exact verified pillars.
- 10-Year Daewoon Outlook: Currently in **${activeDw.hanja} (${activeDw.startYear}–${activeDw.endYear}, ${activeDw.title})** shaping their 2026–2027 momentum, followed by **${nextDw.hanja} (${nextDw.startYear}–${nextDw.endYear}, ${nextDw.title})**.`,
        });
        usedBases.add(idol.base);
        continue;
      }
    }

    if (beautyPicks.length < 2 && !hasBeauty) {
      const hash = idol.base.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
      const season = SEASONS[hash % SEASONS.length];
      beautyPicks.push({
        type: 'BEAUTY',
        idol: idol.display,
        baseSlug: `${idol.base}-personal-color-analysis`,
        tags: ['Personal Color', 'K-Beauty', 'Makeup', idol.group, idol.member, season.tag].filter(Boolean),
        promptContext: `Subject: ${idol.display} (born ${idol.dob}).
OFFICIAL PERSONAL COLOR SEASON: **${season.name}**. Stay 100% consistent with this season throughout the entire article.
- Best Palette: ${season.best}.
- Worst Palette: ${season.worst}.
- Signature Aesthetic: ${season.aesthetic}.`,
      });
      usedBases.add(idol.base);
    }

    if (sajuPicks.length >= 2 && beautyPicks.length >= 2) break;
  }

  return [...sajuPicks, ...beautyPicks];
}

function buildPrompt(pillar, lang) {
  const finalSlug = `${pillar.baseSlug}-${lang.code}`;
  const tagsJson = JSON.stringify(pillar.tags);

  if (pillar.type === 'SAJU') {
    return `You are a master Korean Saju columnist and K-Pop cultural analyst writing for K-Oracle.
Write a rich, authoritative, captivating article in **${lang.name}** decoding ${pillar.idol}'s Korean Saju (Four Pillars of Destiny).

${pillar.promptContext}

STRICT RULES:
1. Write the ENTIRE article (title, excerpt, headings, table contents, body, FAQs) naturally and fluently in **${lang.name}**. Keep ONLY YAML frontmatter keys in English.
2. NEVER mention "AI", "Artificial Intelligence", "SEO", or meta-instructions anywhere.
3. Structure with ## main headings (translated into ${lang.name}) in this sequence:
   - ## TL;DR (Quick Answer)
   - Blockquote link right after TL;DR pointing to \`/blog/what-is-korean-saju-four-pillars-of-destiny\`.
   - ## Cosmic Blueprint: ${pillar.idol}'s Four Pillars Chart (MUST include a clean 4-column Markdown table: Pillar | Heavenly Stem | Earthly Branch | Elemental Metaphor, matching the exact verified pillars above)
   - ## Deep Dive: The Core Energy (3+ substantial literary paragraphs)
   - ## The Path to Destiny (10-Year Daewoon analysis, 2026–2027 outlook, and elemental balance insight)
   - ## Frequently Asked Questions (3 ### questions with rich answers)
4. Output ONLY clean Markdown starting with exact valid YAML frontmatter (NO code fences wrapping the whole file, NO double quotes inside title/excerpt):
---
title: "Compelling editorial title about ${pillar.idol}'s Saju in ${lang.name}"
slug: "${finalSlug}"
date: "${TARGET_DATE}"
excerpt: "2 concise, captivating sentences in ${lang.name} without double quotes."
author: "K-Oracle"
tags: ${tagsJson}
---`;
  }

  return `You are a senior Cheongdam K-Beauty Personal Color Director and fashion magazine editor writing for K-Oracle.
Write a rich, authoritative, captivating article in **${lang.name}** decoding ${pillar.idol}'s Personal Color Analysis.

${pillar.promptContext}

STRICT RULES:
1. Write the ENTIRE article (title, excerpt, headings, table contents, body, FAQs) naturally and fluently in **${lang.name}**. Keep ONLY YAML frontmatter keys in English.
2. NEVER mention "AI", "Artificial Intelligence", "SEO", or meta-instructions anywhere.
3. Structure with ## main headings (translated into ${lang.name}) in this sequence:
   - Opening 2-paragraph editorial hook introducing ${pillar.idol}'s visual charisma and official personal color season.
   - ## TL;DR (Quick Answer) (4 concise bullet points: Official Season, Best Palette, Worst Palette, Signature Aesthetic)
   - ## Visual Proof: Best vs Worst Styling (with ### subheadings for Best Styling and Worst Styling)
   - ## Makeup & Hair Recipe (MUST include a 5-row Markdown table: Category | Recommended Shade / Product Type | Why It Works covering Foundation/Base, Eyebrows, Eyeshadow, Lip Product, Hair Color)
   - ## Frequently Asked Questions (3 ### questions with rich answers)
4. Output ONLY clean Markdown starting with exact valid YAML frontmatter (NO code fences wrapping the whole file, NO double quotes inside title/excerpt):
---
title: "Compelling editorial title about ${pillar.idol}'s Personal Color in ${lang.name}"
slug: "${finalSlug}"
date: "${TARGET_DATE}"
excerpt: "2 concise, captivating sentences in ${lang.name} without double quotes."
author: "K-Oracle"
tags: ${tagsJson}
---`;
}

function sanitizeMarkdown(raw, finalSlug, pillar) {
  let text = raw.trim().replace(/^```(?:markdown|md|yaml)?\s*\n/i, '').replace(/\n```\s*$/i, '').trim();
  const fmMatch = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!fmMatch) throw new Error(`Missing frontmatter in ${finalSlug}`);
  const fm = fmMatch[1];
  const body = fmMatch[2].trim();
  const cleanVal = (v, fb) => {
    if (!v) return fb;
    let s = v.trim();
    if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) s = s.slice(1, -1);
    return s.replace(/"/g, "'").replace(/\r?\n/g, ' ').trim();
  };
  const title = cleanVal(fm.match(/^title:\s*(.+)$/m)?.[1], `${pillar.idol} Analysis`);
  const excerpt = cleanVal(fm.match(/^excerpt:\s*(.+)$/m)?.[1], `Explore ${pillar.idol}'s complete K-Oracle breakdown.`);
  const content = [
    '---',
    `title: "${title}"`,
    `slug: "${finalSlug}"`,
    `date: "${TARGET_DATE}"`,
    `excerpt: "${excerpt}"`,
    `author: "K-Oracle"`,
    `tags: ${JSON.stringify(pillar.tags)}`,
    '---',
    '',
    body,
    '',
  ].join('\n');

  // Strict gray-matter validation before saving
  const parsed = matter(content);
  if (!parsed?.data?.title || !parsed?.data?.slug || parsed.content.trim().length < 1000) {
    throw new Error(`Validation failed for ${finalSlug}`);
  }
  return { content, title, excerpt };
}

async function main() {
  const pillars = pickDailyPillars();
  console.log(`📅 Autopilot Date (KST): ${TARGET_DATE}`);
  console.log(`🎯 Selected ${pillars.length} uncovered topics:`);
  for (const p of pillars) {
    console.log(`   - [${p.type}] ${p.idol} (${p.baseSlug})`);
  }

  if (pillars.length === 0) {
    console.log('ℹ️ All idols already covered. Nothing to generate.');
    return;
  }

  if (DRY_RUN) {
    console.log('✅ DRY RUN complete — zero files written.');
    return;
  }

  let rawKey = process.env.GEMINI_API_KEY || '';
  if (!rawKey && fs.existsSync(path.join(ROOT, '.env.local'))) {
    const envFile = fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8');
    const m = envFile.match(/GEMINI_API_KEY=(.+)/);
    if (m) rawKey = m[1].trim();
  }
  const API_KEYS = rawKey.split(',').map((k) => k.trim()).filter(Boolean);
  if (API_KEYS.length === 0) {
    throw new Error('GEMINI_API_KEY is missing! Add it to GitHub Actions Secrets.');
  }

  const MODELS = ['gemini-flash-latest', 'gemini-3.8-flash', 'gemini-2.5-flash'];
  let keyCursor = 0;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  async function generateOne(pillar, lang) {
    const finalSlug = `${pillar.baseSlug}-${lang.code}`;
    const outPath = path.join(BLOG_DIR, `${finalSlug}.md`);
    if (fs.existsSync(outPath) && fs.statSync(outPath).size > 1200) {
      return { slug: finalSlug, skipped: true };
    }
    const prompt = buildPrompt(pillar, lang);
    let lastErr = null;
    const totalAttempts = Math.max(6, API_KEYS.length * MODELS.length * 2);
    for (let a = 0; a < totalAttempts; a++) {
      const key = API_KEYS[(keyCursor++) % API_KEYS.length];
      const model = MODELS[a % MODELS.length];
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ role: 'user', parts: [{ text: prompt }] }],
              generationConfig: { temperature: 0.75, maxOutputTokens: 4096 },
            }),
          }
        );
        const data = await res.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!res.ok || !rawText) {
          lastErr = data?.error?.message || `HTTP ${res.status}`;
          if (res.status === 429 || res.status >= 500) {
            await sleep(2500 * (a + 1));
          }
          continue;
        }
        const { content } = sanitizeMarkdown(rawText, finalSlug, pillar);
        fs.writeFileSync(outPath, content, 'utf8');
        console.log(`✅ [${model}] ${finalSlug}.md (${content.length} chars)`);
        return { slug: finalSlug, created: true };
      } catch (e) {
        lastErr = e.message;
        await sleep(2000 * (a + 1));
      }
    }
    console.warn(`⚠️ Skipped ${finalSlug} after ${totalAttempts} attempts: ${lastErr}`);
    return { slug: finalSlug, failed: true, error: lastErr };
  }

  const jobs = [];
  for (const pillar of pillars) {
    for (const lang of LANGUAGES) {
      jobs.push(() => generateOne(pillar, lang));
    }
  }

  let idx = 0;
  const results = [];
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      while (idx < jobs.length) {
        const i = idx++;
        results[i] = await jobs[i]();
      }
    })
  );

  const createdCountCheck = results.filter((r) => r?.created).length;
  const failedCountCheck = results.filter((r) => r?.failed).length;
  if (createdCountCheck === 0 && failedCountCheck > 0) {
    throw new Error(`All ${failedCountCheck} posts failed. Check GEMINI_API_KEY secret in GitHub Actions!`);
  }

  // Update viral_cards_manifest.json
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  const existingSlugs = new Set(manifest.map((m) => m.slug));
  let addedCards = 0;
  for (const pillar of pillars) {
    const enSlug = `${pillar.baseSlug}-en`;
    if (existingSlugs.has(enSlug)) continue;
    const enPath = path.join(BLOG_DIR, `${enSlug}.md`);
    if (!fs.existsSync(enPath)) continue;
    const enFile = fs.readFileSync(enPath, 'utf8');
    const title = enFile.match(/^title:\s*"([^"]+)"/m)?.[1] || `${pillar.idol} Analysis`;
    const hook = enFile.match(/^excerpt:\s*"([^"]+)"/m)?.[1] || `Decode ${pillar.idol} on K-Oracle.`;
    manifest.push({
      slug: enSlug,
      type: pillar.type,
      idol: pillar.idol,
      title,
      hook,
      date: TARGET_DATE,
      tags: pillar.tags,
      callToAction:
        pillar.type === 'BEAUTY'
          ? 'Get Your Free Cheongdam K-Beauty Tone Scan at thekoracle.com (Code: KVIBE777)'
          : 'Unlock Your Exact Manseryeok & 10-Year Daewoon Scroll at thekoracle.com',
      socialFormat: '1080x1350 (IG Carousel)',
      slides: [
        { slide: 1, type: 'COVER', headline: title, badge: pillar.type === 'BEAUTY' ? 'K-BEAUTY PERSONAL COLOR' : 'KOREAN SAJU BLUEPRINT' },
        { slide: 2, type: 'ANALYSIS', text: hook },
        { slide: 3, type: 'VERDICT', text: pillar.type === 'BEAUTY' ? 'Best vs Worst Styling Palette' : 'Four Pillars & 10-Year Daewoon Flow' },
        { slide: 4, type: 'CTA', text: 'Link in Bio: thekoracle.com', promoCode: pillar.type === 'BEAUTY' ? 'KVIBE777 (YesStyle)' : 'K-ORACLE VIP' },
      ],
    });
    addedCards++;
  }
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  const totalPosts = fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith('.md')).length;
  const createdCount = results.filter((r) => r?.created).length;

  fs.writeFileSync(
    STATUS_PATH,
    JSON.stringify(
      {
        date: TARGET_DATE,
        generatedCount: createdCount,
        totalPosts,
        addedCards,
        idols: pillars.map((p) => ({ type: p.type, idol: p.idol, baseSlug: p.baseSlug })),
        status: 'success',
        ranAt: new Date().toISOString(),
      },
      null,
      2
    ) + '\n',
    'utf8'
  );

  console.log(`🎉 Autopilot complete: +${createdCount} posts (Total: ${totalPosts}), +${addedCards} viral cards.`);
}

main().catch((err) => {
  console.error('❌ Autopilot failed:', err);
  process.exit(1);
});
