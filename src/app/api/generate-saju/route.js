export const maxDuration = 60;
import { NextResponse } from 'next/server';
import Redis from 'ioredis';

const redis = process.env.REDIS_URL ? new Redis(process.env.REDIS_URL) : null;

const PERSONA_PROMPTS = {
  royal: `PERSONA VOICE — ROYAL JOSEON COURT ASTRONOMER (조선 궁중 명리학자):
Speak with stately, majestic, poetic dignity as a royal scholar reading a decree of Heaven (天命) in a serene hanok library. Use refined classical metaphors (pine trees in winter snow, jade carved by rivers, lanterns over mountain mist).`,
  cheongdam: `PERSONA VOICE — CHEONGDAM ELITE MYSTIC & STYLIST (청담 VVIP 도사):
Speak with razor-sharp, chic, luxurious Seoul insider authority—as if advising a global K-Pop CEO or celebrity in a private Cheongdam lounge. Direct, high-taste, strategic, and intensely personal.`,
  genz: `PERSONA VOICE — GEN-Z K-POP BESTIE ORACLE (젠지 찐친 사주 메이트):
Speak with witty, warm, brutally honest modern energy that feels like your smartest K-Pop stan best friend decoding your birth chart over iced Americanos. Keep every truth bomb punchy, relatable, and screenshot-worthy—while preserving 100% authentic Korean Saju accuracy.`,
};

const FOCUS_TOPIC_MAP = {
  turning_point: '2026-2027 Major Life Turning Point & Destiny Momentum (인생 전환점 · 대운 도약)',
  love_reunion: 'Love, Peach Blossom Attraction & Karmic Relationship Timing (연애 · 재회 · 도화살)',
  wealth_career: 'Wealth Expansion, Career Pivot & Financial Breakthrough (재물운 · 이직 · 사업 돌파)',
  self_glow: 'Inner Balance, K-Pop Idol Synergy & Personal Energy Renewal (나만의 강점 · 에너지 리셋)',
  chem_romance: 'Romantic Chemistry, Affection Style & Heart-Fluttering Synergy (로맨틱 케미 · 애정 표현 · 연애 시너지 — focus deeply on how the two Day Masters express love, romantic spark, and emotional warmth together)',
  chem_soulmate: 'Past-Life Karmic Bond, Nobleman (귀인) Connection & Soulmate Resonance (전생 인연 · 소울메이트 · 귀인 합 — focus deeply on heavenly/earthly combinations, karmic destiny ties, and why these two souls recognize each other)',
  chem_tension: 'Magnetic Attraction, Push-Pull Tension & Conflict Resolution (끌림과 밀당 · 갈등 포인트와 해결법 — focus deeply on elemental clashes vs magnetic polarity, hidden triggers, and practical harmony advice)',
  chem_timing: '2026-2027 Peak Chemistry Months & Relationship Turning Points (2026-27 인연 타이밍 · 에너지 교차 월별 흐름 — focus deeply on the exact peak months in 2026-2027 when both charts align most strongly)',
};

export async function POST(req) {
  try {
    const body = await req.json();
    const {
      birthData,
      gender,
      lang,
      plan,
      userName,
      idolName: bodyIdolName,
      dailyVibe,
      persona = 'royal',
      focusTopic = 'turning_point',
      useTrueSolarTime = true,
      useYajasi = true,
    } = body;

    const focusLabel = FOCUS_TOPIC_MAP[focusTopic] || FOCUS_TOPIC_MAP.turning_point;

    const { getKoreanSaju } = require('../../../utils/sajuCalculator');
    let exactSajuInfo = '';
    let calculatedSaju = null;
    let userElement = 'Fire';

    const dateMatch = (birthData || '').match(/(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:\s+(\d{1,2}):(\d{1,2}))?/);
    if (dateMatch) {
      calculatedSaju = getKoreanSaju(dateMatch[1], dateMatch[2], dateMatch[3], dateMatch[4], dateMatch[5], {
        useTrueSolarTime,
        useYajasi,
        gender: gender || 'female',
      });
      if (calculatedSaju) {
        userElement = calculatedSaju.dayElement || 'Fire';
        const daewoonSummary = (calculatedSaju.daewoon || [])
          .slice(0, 4)
          .map((d) => `Age ${d.startAge}-${d.endAge} (${d.startYear}-${d.endYear}): ${d.hanja} [${d.element}]`)
          .join(' | ');

        exactSajuInfo = `\n\nCRITICAL MATHEMATICAL SAJU CHART (Korean Manseryeok, True Solar Time=${useTrueSolarTime ? '-30m' : 'off'}, Yajasi=${useYajasi ? 'on' : 'off'}): You MUST use this exact Four Pillars chart and NEVER contradict it:\n- Year Pillar (연주): ${calculatedSaju.yearPillar}\n- Month Pillar (월주): ${calculatedSaju.monthPillar}\n- Day Pillar (일주): ${calculatedSaju.dayPillar}\n- Hour Pillar (시주): ${calculatedSaju.hourPillar}\n- Day Master (일간): ${calculatedSaju.dayMaster} (Core Element: ${userElement})\n- Major 10-Year Daewoon Cycles: ${daewoonSummary}\n`;
      }
    }

    const langMap = {
      en: 'English', es: 'Spanish', th: 'Thai', id: 'Indonesian', ja: 'Japanese',
      de: 'German', it: 'Italian', pt: 'Portuguese', pl: 'Polish', ru: 'Russian',
      vi: 'Vietnamese', fr: 'French', ko: 'Korean',
    };
    const targetLanguage = langMap[lang] || 'English';
    const personaInstruction = PERSONA_PROMPTS[persona] || PERSONA_PROMPTS.royal;

    const apiKeys = process.env.GEMINI_API_KEY
      ? process.env.GEMINI_API_KEY.split(',').map((k) => k.trim())
      : [];

    if (apiKeys.length === 0 || !apiKeys[0]) {
      return NextResponse.json({
        success: true,
        reportText: `[CATEGORY: Day Master & Cosmic Identity]\nYour Day Master is ${calculatedSaju?.dayMaster || 'Byeong (Fire)'}. Your chart carries an extraordinary magnetic presence ready to expand across 2026-2027.\n\n[CATEGORY: Immediate Actionable Playbook]\nFocus your energy on one signature creative launch this quarter and protect your sleep rhythm during peak decision windows.`,
        karmaText: `[CATEGORY: Hidden Karma & Love Matrix]\nYour karmic blueprint reveals a deep attraction toward creative and independent souls.`,
        pdfUrl: '',
        userElement,
        persona,
        focusTopic,
        focusLabel,
        sajuChart: calculatedSaju,
        archetype: `The Sovereign ${userElement} Star`,
        poeticHook: 'Your four pillars align like constellations over Seoul, turning past trials into unstoppable momentum.',
        elementalBalance: { Wood: 20, Fire: 25, Earth: 20, Metal: 15, Water: 20 },
      });
    }

    const cacheKey = `saju:v4:${userName}:${birthData}:${gender}:${lang}:${plan}:${persona}:${focusTopic}:${useTrueSolarTime}:${useYajasi}:${bodyIdolName || ''}`;
    if (redis) {
      try {
        const cachedData = await redis.get(cacheKey);
        if (cachedData) {
          return NextResponse.json({ success: true, ...JSON.parse(cachedData) });
        }
      } catch (e) {
        console.error('Redis Cache Error:', e);
      }
    }

    let idolName = bodyIdolName;
    if (!idolName) {
      const idols = ['Jungkook (BTS)', 'Lisa (BLACKPINK)', 'Felix (Stray Kids)', 'Karina (aespa)', 'Eunwoo (ASTRO)', 'Wonyoung (IVE)'];
      const hashStr = birthData + userName + gender;
      let hash = 0;
      for (let i = 0; i < hashStr.length; i++) {
        hash = hashStr.charCodeAt(i) + ((hash << 5) - hash);
      }
      idolName = idols[Math.abs(hash) % idols.length];
    }

    const commonRules = `${personaInstruction}
  USER SELECTED FOCUS (BOUNDED CONTEXT): ${focusLabel}. Tailor your insights and concrete action steps specifically toward this chosen focus—and acknowledge transparently that this focus was chosen by the user, not guessed from their birth date.
  ACTIONABLE SOLUTION RULE (CRITICAL): Never give abstract textbook theory alone. For every insight, include a concrete, real-world action the reader can execute this week or month (timing, communication habit, environment cue, or decision filter).
  GLOBAL ACCESSIBILITY RULE: Translate ancient Korean Saju concepts into vivid, cinematic metaphors.
  LEGAL & COMPLIANCE RULE: Frame guidance as an AI-generated cultural entertainment & self-reflection report. NEVER give definitive medical, legal, or financial investment commands.
  HUMAN-LIKE WRITING RULE: Avoid robotic AI clichés ("In conclusion", "Moreover", "Let us dive into", "Ultimately").
  CONTRADICTION EXCLUSION RULE: Cross-validate all assertions against the user's exact Day Master (${calculatedSaju?.dayMaster || userElement}).`;

    let systemPrompt = '';
    if (plan === 'compatibility') {
      systemPrompt = `You are a master Korean Saju interpreter.
User: ${userName}, gender: ${gender}, born: ${birthData}.
Target Idol / Partner: ${idolName}.${exactSajuInfo}

${commonRules}

Output exactly TWO sections separated by '|||':
Use [CATEGORY: Section Title] headers inside each section.
Section 1: "Deep Chemistry & Compatibility Report". Break down how ${userName}'s Day Master (${calculatedSaju?.dayMaster || userElement}) interacts with ${idolName}'s energy across 2026-2027, including exact peak synergy months and concrete communication/energy tips.
|||
Section 2: "Karmic Destiny Matrix". Focus on past-life connections, magnetic attraction triggers, hidden friction points, and practical ways to harmonize together.

Language: ${targetLanguage}.`;
    } else {
      systemPrompt = `You are a master Korean Saju interpreter.
User: ${userName}, gender: ${gender}, born: ${birthData}.
Daily Vibe Context (if any): ${dailyVibe || 'None'}${exactSajuInfo}

${commonRules}

Output exactly TWO sections separated by '|||':
Section 1 MUST begin with the following exact data markers before the text:
[ARCHETYPE: A poetic English title for their ${calculatedSaju?.dayMaster || userElement} Day Master, e.g., The Roaring Fire, The Silent Mountain, The Fertile Valley]
[POETIC_HOOK: 2 sentences of highly evocative, emotional, and poetic insight based on their chart]
[ELEMENTS: Wood XX%, Fire XX%, Earth XX%, Metal XX%, Water XX%] (Must sum to 100%)

Use [CATEGORY: Section Title] markers for major sub-sections.
Section 1: "2027 + 10-Year Daewoon VIP Masterplan". Break down their exact Four Pillars, Day Master (${calculatedSaju?.dayMaster || userElement}), and 10-Year Daewoon trajectory. Give specific month-by-month turning points across 2027 plus concrete practical actions to seize each window.
|||
Section 2: "Hidden Karma, Wealth & Love Matrix". Reveal deep truths about their karmic strengths, wealth expansion windows, romantic red flags, and a concrete 3-step lifestyle ritual to balance their elemental chart.

Language: ${targetLanguage}.`;
    }

    const requestBody = {
      contents: [{ parts: [{ text: systemPrompt }] }],
      generationConfig: {
        temperature: 0.8,
        maxOutputTokens: 8192,
      },
    };

    const fallbackModels = ['gemini-2.5-flash', 'gemini-flash-latest', 'gemini-flash-lite-latest'];
    let lastError = null;
    let data = null;
    let response = null;

    for (const currentKey of apiKeys) {
      if (response && response.ok) break;
      for (const currentModel of fallbackModels) {
        try {
          const url = `https://generativelanguage.googleapis.com/v1beta/models/${currentModel}:generateContent?key=${currentKey}`;
          response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestBody),
          });
          data = await response.json();

          if (response.ok) {
            lastError = null;
            break;
          } else {
            lastError = data;
          }
        } catch (err) {
          lastError = err;
        }
      }
    }

    if (!response || !response.ok) {
      throw new Error(`Gemini API error after retries: ${JSON.stringify(lastError)}`);
    }

    const textOutput = data.candidates[0].content.parts[0].text;
    const parts = textOutput.split('|||');
    let reportText = parts[0] ? parts[0].trim() : 'Unable to generate report.';
    const karmaText = parts[1] ? parts[1].trim() : '';

    let parsedArchetype = `The Sovereign ${userElement} Star`;
    let parsedPoeticHook = 'Your destiny is unfolding in alignment with the Four Pillars. Trust the timing of the cosmos.';
    let parsedElements = { Wood: 20, Fire: 20, Earth: 20, Metal: 20, Water: 20 };

    const archetypeMatch = reportText.match(/\[ARCHETYPE:\s*([^\]]+)\]/i);
    if (archetypeMatch) {
      parsedArchetype = archetypeMatch[1].trim();
      reportText = reportText.replace(archetypeMatch[0], '');
    }

    const hookMatch = reportText.match(/\[POETIC_HOOK:\s*([^\]]+)\]/i);
    if (hookMatch) {
      parsedPoeticHook = hookMatch[1].trim();
      reportText = reportText.replace(hookMatch[0], '');
    }

    const elementsMatch = reportText.match(/\[ELEMENTS:\s*(.+?)\]/i);
    if (elementsMatch) {
      const elStr = elementsMatch[1];
      const getEl = (name) => {
        const m = elStr.match(new RegExp(`${name}\\s*(\\d+)%`, 'i'));
        return m ? parseInt(m[1], 10) : 20;
      };
      parsedElements = {
        Wood: getEl('Wood'),
        Fire: getEl('Fire'),
        Earth: getEl('Earth'),
        Metal: getEl('Metal'),
        Water: getEl('Water'),
      };
      reportText = reportText.replace(elementsMatch[0], '');
    }

    reportText = reportText.trim();

    const finalData = {
      reportText,
      karmaText,
      pdfUrl: '',
      userElement,
      persona,
      focusTopic,
      focusLabel,
      sajuChart: calculatedSaju,
      archetype: parsedArchetype,
      poeticHook: parsedPoeticHook,
      elementalBalance: parsedElements,
    };

    if (redis) {
      try {
        await redis.set(cacheKey, JSON.stringify(finalData), 'EX', 2592000);
      } catch (e) {
        console.error('Redis Cache Set Error:', e);
      }
    }

    return NextResponse.json({ success: true, ...finalData });
  } catch (error) {
    console.error('Saju API Error:', error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
