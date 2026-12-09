"use client";

import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Lock, Sparkles, HeartPulse, Activity, Download, Flame,
  MessageSquare, Send, Palette, Compass, Sun, Moon, CalendarClock,
  Mail, Volume2, VolumeX, Type, CheckSquare, Square, BookOpen, ShieldCheck,
  Share2, Image as ImageIcon
} from 'lucide-react';
import { toPng } from 'html-to-image';
import CosmicLoader from '../ui/CosmicLoader';
import HolographicTalismanCard from '../ui/HolographicTalismanCard';

const personalTalismans = [
  { text: '만사형통', en: 'Ultimate Success', desc: 'Everything you do will prosper' },
  { text: '소원성취', en: 'Dreams Realized', desc: 'Your deepest desires will come true' },
  { text: '금옥만당', en: 'Infinite Wealth', desc: 'Gold and jewels will fill your home' },
  { text: '무병장수', en: 'Iron Health', desc: 'A long life free of illness' },
  { text: '입신양명', en: 'Fame & Glory', desc: 'Your name will be known across the world' },
  { text: '일취월장', en: 'Rapid Growth', desc: 'Improving and succeeding day by day' },
  { text: '대기만성', en: 'Late Bloomer', desc: 'Great success comes to those who wait' },
  { text: '승승장구', en: 'Unstoppable', desc: 'Winning every battle you face' },
  { text: '탄탄대로', en: 'Smooth Sailing', desc: 'A clear and easy path ahead' },
  { text: '부귀영화', en: 'Royal Destiny', desc: 'Living a life of luxury and honor' },
  { text: '운수대통', en: 'Lucky Star', desc: 'The universe is aligning in your favor' },
  { text: '액운퇴치', en: 'Karma Shield', desc: 'Blocking all negative energy and bad luck' },
  { text: '귀인도움', en: 'Angel Helper', desc: 'Powerful allies will come to rescue you' },
  { text: '심신안정', en: 'Inner Peace', desc: 'A calm mind and a strong spirit' },
  { text: '자수성가', en: 'Self Made', desc: 'Building an empire with your own hands' },
  { text: '개과천선', en: 'Fresh Start', desc: 'A total transformation of your destiny' },
  { text: '백전백승', en: 'Undefeated', desc: 'Victory is guaranteed in all endeavors' },
  { text: '천우신조', en: 'Divine Help', desc: 'The heavens are actively protecting you' },
  { text: '명예회복', en: 'Redemption', desc: 'Reclaiming your lost honor and status' },
  { text: '일확천금', en: 'Sudden Wealth', desc: 'A massive windfall of money is coming' },
  { text: '기사회생', en: 'Miracle Comeback', desc: 'Rising from the ashes like a phoenix' },
  { text: '재수대길', en: 'Mega Jackpot', desc: 'Extreme luck in finances and business' },
  { text: '가화만사', en: 'Family Harmony', desc: 'Peace and prosperity in your household' },
  { text: '호연지기', en: 'Bold Spirit', desc: 'Fearless energy to conquer the world' },
  { text: '천하무적', en: 'Invincible', desc: 'Nothing can stand in your way' },
  { text: '금의환향', en: 'Glorious Return', desc: 'Returning home in triumph and success' },
  { text: '전도유망', en: 'Bright Future', desc: 'Your potential is limitless' },
  { text: '칠전팔기', en: 'Resilience', desc: 'Falling seven times, standing up eight' },
  { text: '전화위복', en: 'Blessing in Disguise', desc: 'Turning a crisis into a massive opportunity' },
  { text: '마적성공', en: 'Magic Touch', desc: 'Everything you touch turns to gold' },
];

// Persona-Adaptive Royal Scroll Visual Identity (Benchmarked from ShMjK-Emhc8 paljajeon.com)
const PERSONA_VISUALS = {
  royal: {
    sealHanja: '御命',
    nameEn: 'Master Hyeon of Bukchon',
    nameKo: '북촌 명리 수석 마스터 이현',
    roleEn: 'Royal Manseryeok Edition • Indigo & Gold Brocade',
    roleKo: '조선 왕실 만세력 에디션 • 남색 금박 장정',
    portrait: '/images/report/persona-royal.jpg',
    greetingEn: 'Hey, welcome. I am Master Hyeon. I have mapped out your Four Pillars and your ten-year cycle—let us walk through the key turning points opening up for you next.',
    greetingKo: '안녕하세요, 마스터 이현입니다. 태어나신 사주 원국과 앞으로 10년 대운의 흐름을 차분히 정리해 두었어요. 가장 중요한 전환점들을 함께 짚어보시죠.',
    accentHanjiBorder: 'border-[#1E2E52]',
    accentRibbon: 'from-[#1B2A4A] via-[#C99B3B] to-[#1B2A4A]',
    sealBgHanji: 'bg-[#1B2A4A] text-[#F5D68E] border-[#C99B3B]',
    sealBgDark: 'bg-indigo-950/90 text-amber-300 border-amber-400/50',
  },
  cheongdam: {
    sealHanja: '玄機',
    nameEn: 'Director Sora of Cheongdam',
    nameKo: '청담 수석 운명 디렉터 소라',
    roleEn: 'Cheongdam Jade Salon Edition • Celadon & Norigae Trim',
    roleKo: '청담 하이엔드 현기서 • 비취 옥색 장정',
    portrait: '/images/report/persona-cheongdam.jpg',
    greetingEn: 'Welcome to the private lounge. Your Four Pillars carry rare luxury resonance—let us align your exact timing with effortless grace.',
    greetingKo: '프라이빗 라운지에 오신 것을 환영합니다. 당신의 사주 원국 속 가장 빛나는 타이밍을 청담의 안목으로 정확히 짚어드리겠습니다.',
    accentHanjiBorder: 'border-[#2E6F64]',
    accentRibbon: 'from-[#2E6F64] via-[#A6D1C4] to-[#2E6F64]',
    sealBgHanji: 'bg-[#2E6F64] text-[#FAF4E8] border-[#96C5B8]',
    sealBgDark: 'bg-emerald-950/90 text-teal-200 border-teal-400/50',
  },
  genz: {
    sealHanja: '星書',
    nameEn: 'Seoul Oracle Bestie Haru',
    nameKo: '서울 젠지 점성술 베프 하루',
    roleEn: 'Neo-Seoul Obangsaek Edition • Crimson & Starlight Foil',
    roleKo: '네오 서울 성서 에디션 • 오방색 비단 장정',
    portrait: '/images/report/persona-genz.jpg',
    greetingEn: 'Bestie, sit down! Your birth chart literally screamed main-character energy for 2026 and 2027—let us unpack every single green flag and glow-up month.',
    greetingKo: '야, 일단 앉아봐! 네 사주 원국 보자마자 2026~2027년 주인공 서사가 딱 보이더라. 놓치면 아까운 대박 타이밍부터 하나씩 다 짚어줄게!',
    accentHanjiBorder: 'border-[#B42C25]',
    accentRibbon: 'from-[#B42C25] via-[#E5A93C] to-[#2952A3]',
    sealBgHanji: 'bg-[#B42C25] text-[#FAF4E8] border-[#E5A93C]',
    sealBgDark: 'bg-fuchsia-950/90 text-pink-200 border-pink-400/50',
  },
};

const FOCUS_LABELS = {
  turning_point: { en: '2026–2027 Major Life Turning Point & Momentum', ko: '2026~2027 인생 전환점 · 대운 도약' },
  love_reunion: { en: 'Love, Peach Blossom Attraction & Relationship Timing', ko: '연애 · 재회 · 도화살 인연 타이밍' },
  wealth_career: { en: 'Wealth Expansion, Career Pivot & Breakthrough', ko: '재물운 · 이직 · 사업 돌파구' },
  self_glow: { en: 'Inner Balance, Idol Synergy & Personal Energy Reset', ko: '나만의 강점 · 에너지 리셋' },
  chem_romance: { en: 'Romantic Chemistry & Affection Synergy', ko: '로맨틱 케미 · 애정 시너지 집중 분석' },
  chem_soulmate: { en: 'Past-Life Bond & Soulmate Resonance', ko: '전생 인연 · 소울메이트 귀인 합 집중 분석' },
  chem_tension: { en: 'Magnetic Pull, Tension & Harmony Guide', ko: '끌림과 밀당 · 갈등 해소법 집중 분석' },
  chem_timing: { en: '2026–2027 Peak Destiny Timing Together', ko: '2026~2027 두 사람의 핵심 인연 타이밍' },
};

const ELEMENT_BEAUTY_PRESCRIPTION = {
  Wood: {
    yongsin: 'Fire & Warm Sunlight (화기 · 발산의 기운)',
    lacking: 'Fire & Water Balance',
    luckyColor: 'Coral Peach & Dewy Rose',
    hex: '#FF7F50',
    shade: 'Rom&nd Juicy Lasting Tint #09 Litchi Coral',
    reason: 'Your Wood Day Master thrives when warmed by Fire energy—wearing coral-peach and rose lip/blush tones activates your expression star (식상) and attracts career & romantic benefactors.',
    rituals: {
      morning: {
        title: 'Warm Citrus Tea & 3-Line Intent',
        koTitle: '따뜻한 유자차와 아침 3줄 의도',
        desc: 'Drink a warm cup facing eastern sunlight and write 1 visible goal before opening social feeds.',
        koDesc: '동쪽 햇살을 받으며 따뜻한 차 한 잔과 함께 오늘 외부에 드러낼 목표 1가지를 적으세요.',
      },
      noon: {
        title: 'Coral Accent & Active Outreach',
        koTitle: '코랄 포인트와 능동적 연락',
        desc: 'Add one warm coral or rose accent to your look and send one proactive pitch or message.',
        koDesc: '코랄·로즈 톤 포인트 아이템을 착용하고 미뤄둔 협업·안부 메시지 1통을 먼저 보내세요.',
      },
      evening: {
        title: 'Warm Lamp Reflection & Sleep Guard',
        koTitle: '온기 조명 정리와 수면 보호',
        desc: 'Switch to warm amber lighting 40 minutes before bed to cool racing Wood thoughts into tomorrow’s spark.',
        koDesc: '취침 40분 전 따뜻한 간접등으로 전환해 목(木) 기운의 과열된 생각을 차분히 가라앉히세요.',
      },
    },
  },
  Fire: {
    yongsin: 'Earth & Metal Grounding (토·금기 · 수확과 안정)',
    lacking: 'Earth & Metal Grounding',
    luckyColor: 'Nude Fig & Champagne Gold',
    hex: '#D2B48C',
    shade: 'Dasique Shadow Palette #03 Nude Potion',
    reason: 'Your radiant Fire Day Master channels wealth and stability through soft Earth and Champagne-Gold shimmer, preventing burnout while magnetizing high-value opportunities.',
    rituals: {
      morning: {
        title: 'Slow Ceramic Brew & Grounded Breath',
        koTitle: '도자기 잔 차와 5분 호흡 정돈',
        desc: 'Start with warm barley or roasted tea in a ceramic cup to anchor your fiery drive before peak hours.',
        koDesc: '도자기 잔에 담은 구수한 차로 화(火) 기운의 조급함을 낮추고 하루의 중심을 잡으세요.',
      },
      noon: {
        title: 'Structured Decision & Champagne Detail',
        koTitle: '우선순위 확정과 샴페인 골드 포인트',
        desc: 'Write your top 2 money/career priorities on paper—avoid saying yes to scattered side favors.',
        koDesc: '오늘 수익·성과에 직결되는 핵심 과제 2가지만 남기고 분산되는 부탁은 정중히 거절하세요.',
      },
      evening: {
        title: 'Digital Sunset & Ink Journal',
        koTitle: '디지털 오프와 손글씨 기록',
        desc: 'Close screens early under soft lantern light and log 3 tangible wins to turn Fire passion into Earth wealth.',
        koDesc: '은은한 조명 아래 화면을 끄고 오늘 이룬 실질적 성과 3가지를 기록해 재물 기운(토)으로 굳히세요.',
      },
    },
  },
  Earth: {
    yongsin: 'Metal & Wood Vitality (금·목기 · 결단과 순환)',
    lacking: 'Metal & Wood Vitality',
    luckyColor: 'Mauve Berry & Icy Lavender',
    hex: '#E0B0FF',
    shade: 'Rom&nd Juicy Lasting Tint #25 Bare Grape',
    reason: 'Your grounded Earth Day Master unlocks hidden charm and financial liquidity when paired with crisp Metal/Cool Mauve tones and luminous glass-skin highlights.',
    rituals: {
      morning: {
        title: 'Fresh Air Walk & Desk Declutter',
        koTitle: '아침 환기와 책상 3분 정돈',
        desc: 'Open a window and clear 3 unused items from your workspace so stagnant Earth energy begins circulating.',
        koDesc: '창문을 열어 공기를 순환시키고 책상 위 불필요한 물건 3개를 비워 정체된 토(土) 기운을 깨우세요.',
      },
      noon: {
        title: 'Crisp Silver/Jade Cue & Bold Cut',
        koTitle: '실버·옥 포인트와 과감한 결단',
        desc: 'Wear clean silver or cool mauve tones and make 1 crisp decision you have been overthinking.',
        koDesc: '깔끔한 실버·옥색 포인트를 더하고 오래 고민만 하던 사안 1가지를 오늘 깔끔히 결정하세요.',
      },
      evening: {
        title: 'Aromatic Tea & Tomorrow’s Blueprint',
        koTitle: '허브티와 내일의 핵심 1줄 설계',
        desc: 'Sip peppermint or green tea while sketching tomorrow’s single most strategic move.',
        koDesc: '상쾌한 차 한 잔과 함께 내일 실행할 가장 전략적인 한 수를 미리 설계하고 쉬세요.',
      },
    },
  },
  Metal: {
    yongsin: 'Water & Fire Radiance (수·화기 · 유연함과 도화)',
    lacking: 'Water & Fire Radiance',
    luckyColor: 'Velvet Crimson & Plum Berry',
    hex: '#DC143C',
    shade: 'Clio Dewy Syrup Tint #04 Plum Noir',
    reason: 'Your sharp Metal Day Master commands authority; adding a touch of deep crimson or berry-water gloss softens harsh edges and triggers your Peach Blossom (도화살) attraction.',
    rituals: {
      morning: {
        title: 'Hydration First & Warm Smile Cue',
        koTitle: '미온수 한 잔과 부드러운 첫 인사',
        desc: 'Drink warm water before caffeine to soften Metal tension and invite fluid Water wisdom.',
        koDesc: '카페인 전 미온수 한 잔으로 단단한 금(金) 기운에 유연한 수(水)의 흐름을 불어넣으세요.',
      },
      noon: {
        title: 'Crimson Touch & Generous Praise',
        koTitle: '버건디 포인트와 먼저 건네는 칭찬',
        desc: 'Wear a subtle berry/crimson touch and give one sincere compliment to activate noble allies (귀인).',
        koDesc: '은은한 크림슨·베리 포인트를 더하고 주변인에게 진심 어린 칭찬 1마디를 건네 귀인을 부르세요.',
      },
      evening: {
        title: 'Warm Bath/Foot Soak & Release',
        koTitle: '따뜻한 반신욕·족욕과 완벽주의 내려놓기',
        desc: 'Unwind with warm water and music so your sharp intellect resets without self-criticism.',
        koDesc: '따뜻한 물과 음악으로 날 선 긴장을 풀고 스스로를 향한 과도한 완벽주의를 내려놓으세요.',
      },
    },
  },
  Water: {
    yongsin: 'Wood & Fire Warmth (목·화기 · 실행과 온기)',
    lacking: 'Wood & Fire Warmth',
    luckyColor: 'Apricot Milk Tea & Warm Rose',
    hex: '#F4A460',
    shade: 'Etude Fixing Tint #04 Ginger Milk Tea',
    reason: 'Your deep Water Day Master flows effortlessly toward wealth when anchored by warm apricot, rose-coral, and golden-hour cheek tones.',
    rituals: {
      morning: {
        title: 'Sunlight Activation & Warm Brew',
        koTitle: '햇빛 10분과 따뜻한 모닝 티',
        desc: 'Step into direct morning light for 10 minutes to ignite Wood-Fire action over deep Water reflection.',
        koDesc: '아침 햇빛을 10분간 쬐며 깊은 수(水)의 사색을 실행력 있는 목·화 기운으로 전환하세요.',
      },
      noon: {
        title: 'Warm Apricot Glow & Public Share',
        koTitle: '살구빛 온기와 결과물 외부 공유',
        desc: 'Turn one private idea into a visible message, post, or proposal before 4 PM.',
        koDesc: '머릿속에만 두던 아이디어 1가지를 오후 4시 전에 메시지·문서·게시물로 세상에 꺼내놓으세요.',
      },
      evening: {
        title: 'Candlelit Gratitude & Warm Socks',
        koTitle: '온기 조명 감사 기록과 체온 유지',
        desc: 'Keep your feet warm and write 2 moments where your intuition proved right today.',
        koDesc: '발을 따뜻하게 유지하고 오늘 직감이 맞아떨어진 순간 2가지를 적어 자신감을 채우세요.',
      },
    },
  },
};

const SEVEN_DAY_RITUALS = [
  { day: 1, icon: '🪙', en: 'Audit 1 recurring money leak or subscription', ko: '불필요한 고정 지출·구독 1건 정리하기', whyEn: 'Clears stagnant wealth channels before new inflow arrives.', whyKo: '새 재물이 들어오기 전 막힌 물길을 먼저 여는 개운 실천입니다.' },
  { day: 2, icon: '✉️', en: 'Send 1 warm message to a dormant ally or mentor', ko: '오래 연락 못 한 귀인·지인에게 짧은 안부 보내기', whyEn: 'Activates your Noble Helper (귀인) star through sincere initiative.', whyKo: '먼저 내미는 따뜻한 안부가 잠자던 귀인운을 즉각 깨웁니다.' },
  { day: 3, icon: '🪴', en: 'Refresh your desk or entryway with light & clean space', ko: '현관과 책상 위 5분 정돈 및 환기하기', whyEn: 'Your home entryway governs incoming monthly luck flow.', whyKo: '현관과 작업 공간의 막힘을 풀면 이달의 운기 순환이 빨라집니다.' },
  { day: 4, icon: '🎨', en: 'Wear your Yongsin lucky shade during a key meeting', ko: '중요한 일정에 나의 용신 개운 컬러 포인트 착용하기', whyEn: 'Balances elemental deficit and raises first-impression magnetism.', whyKo: '부족한 오행을 색채로 보완해 첫인상과 도화 매력을 끌어올립니다.' },
  { day: 5, icon: '📜', en: 'Publish or ship 1 postponed creative/career step', ko: '미루던 포트폴리오·제안·업무 1건 과감히 완료하기', whyEn: 'Converts hidden potential into visible Output Star (식상) momentum.', whyKo: '생각을 결과물로 꺼내는 순간 식상생재의 재물 흐름이 열립니다.' },
  { day: 6, icon: '🍵', en: 'Take a 30-minute solo tea walk without phone alerts', ko: '알림 끄고 30분 혼자 걷기 & 따뜻한 차 마시기', whyEn: 'Restores intuition clarity before next week’s major decisions.', whyKo: '소음을 비워내야 다음 주 중요한 선택의 직감이 또렷해집니다.' },
  { day: 7, icon: '🏮', en: 'Write your 3 non-negotiable priorities for next month', ko: '다음 달 반드시 지킬 핵심 우선순위 3가지 적기', whyEn: 'Seals your 7-day shift into a repeatable Daewoon habit.', whyKo: '일주일의 변화를 다음 달 대운의 습관으로 단단히 각인합니다.' },
];

const CS_ESCALATION_REGEX = /(refund|cancel|billing|payment|charged|dispute|error|bug|support|receipt|환불|결제|취소|오류|문의|영수증|고객센터)/i;

function getPersonalTalisman(name, dob) {
  const str = name + dob;
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return personalTalismans[Math.abs(hash) % personalTalismans.length];
}

function formatCategoryMarkdown(text = '') {
  return text.replace(/\[CATEGORY:\s*(.*?)\]/gi, '\n### 🔮 $1\n');
}

export default function DeepDiveReport({ lang = "en" }) {
  const isKo = lang === "ko";
  const [isGenerating, setIsGenerating] = useState(true);
  const [error, setError] = useState(false);
  const [aiReport, setAiReport] = useState("");
  const [karmaReport, setKarmaReport] = useState("");
  const [reportData, setReportData] = useState(null);

  // Joseon Editorial Dual-Theme ('hanji' Warm Editorial Paper vs 'dark' Night Ink) + Accessibility Large Text + Short Voice Greeting
  const [paperTheme, setPaperTheme] = useState('hanji');
  const [largeText, setLargeText] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const audioRef = useRef(null);
  const [isSavingAmulet, setIsSavingAmulet] = useState(false);
  const [selectedDaewoonIdx, setSelectedDaewoonIdx] = useState(1);
  const [completedDays, setCompletedDays] = useState([]);
  const [persona, setPersona] = useState(() =>
    typeof window !== 'undefined' ? localStorage.getItem('oraclePersona') || 'royal' : 'royal'
  );
  const [focusTopic, setFocusTopic] = useState(() =>
    typeof window !== 'undefined' ? localStorage.getItem('oracleFocusTopic') || 'turning_point' : 'turning_point'
  );

  // Interactive 1:1 Saju Master Q&A State (with Human CS Safety Guard)
  const [oracleMessages, setOracleMessages] = useState([
    {
      role: 'master',
      text: isKo
        ? '운명의 서재에 오신 것을 환영합니다. 사주 원국과 10년 대운 흐름을 바탕으로 재물 타이밍, 이직/사업, 연애/궁합 등 궁금한 점을 아래 추천 질문 또는 입력창으로 물어보세요. (결제·환불 문의는 사람 담당자에게 즉시 연결됩니다.)'
        : 'Welcome to the Inner Sanctum. Your Four Pillars and 10-Year Daewoon cycles are open before me. Ask a question about your 2026-2027 wealth timing, career pivot, or romance—billing or refund inquiries route directly to our human support team.',
    },
  ]);
  const [oracleInput, setOracleInput] = useState('');

  const plan = typeof window !== 'undefined' ? localStorage.getItem("purchasedPlan") || "bundle" : "bundle";
  const displayYear = plan === 'compatibility' ? 'Cosmic Chemistry' : plan === 'fullyear' ? '2027' : plan === 'q4' ? '2027 Q1' : '2027 + 10-Yr Daewoon';
  const isCompatibility = plan === "compatibility";

  useEffect(() => {
    try {
      const savedChecks = JSON.parse(localStorage.getItem('kOracle7DayChecks') || '[]');
      if (Array.isArray(savedChecks)) setCompletedDays(savedChecks);
    } catch (e) {}
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const toggleRitualDay = (dayNum) => {
    const updated = completedDays.includes(dayNum)
      ? completedDays.filter((d) => d !== dayNum)
      : [...completedDays, dayNum];
    setCompletedDays(updated);
    try {
      localStorage.setItem('kOracle7DayChecks', JSON.stringify(updated));
    } catch (e) {}
  };

  const handlePlayGreeting = () => {
    if (typeof window === 'undefined') return;
    if (isSpeaking) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const personaKey = ['royal', 'cheongdam', 'genz'].includes(persona) ? persona : 'royal';
    const src = `/audio/saju-${personaKey}-${isKo ? 'ko' : 'en'}.wav?v=3`;
    try {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      const audio = new Audio(src);
      audioRef.current = audio;
      audio.onended = () => setIsSpeaking(false);
      audio.onerror = () => {
        setIsSpeaking(false);
        if (window.speechSynthesis) {
          const pVisual = PERSONA_VISUALS[persona] || PERSONA_VISUALS.royal;
          const text = isKo ? pVisual.greetingKo : pVisual.greetingEn;
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(text);
          utter.lang = isKo ? 'ko-KR' : 'en-US';
          utter.rate = persona === 'royal' ? 0.92 : persona === 'cheongdam' ? 0.98 : 1.06;
          utter.pitch = persona === 'royal' ? 0.88 : persona === 'genz' ? 1.08 : 1.0;
          utter.onend = () => setIsSpeaking(false);
          utter.onerror = () => setIsSpeaking(false);
          setIsSpeaking(true);
          window.speechSynthesis.speak(utter);
        }
      };
      setIsSpeaking(true);
      audio.play().catch(() => setIsSpeaking(false));
    } catch {
      setIsSpeaking(false);
    }
  };

  const fetchReport = async (overridePersona) => {
    setIsGenerating(true);
    const activePersona = overridePersona || persona;
    const activeFocus = (typeof window !== 'undefined' ? localStorage.getItem('oracleFocusTopic') : null) || focusTopic || 'turning_point';
    setFocusTopic(activeFocus);

    let dailyVibe = "";
    try {
      const cachedDaily = localStorage.getItem('daily_result');
      if (cachedDaily) {
        dailyVibe = JSON.parse(cachedDaily)?.vibe || "";
      }
    } catch (e) {}

    const userDob = localStorage.getItem("userDob") || "1995-10-15";
    const userName = localStorage.getItem("userName") || "VIP Client";
    const idolName = localStorage.getItem("idolName") || "";
    const useTrueSolarTime = localStorage.getItem("useTrueSolarTime") !== "false";
    const useYajasi = localStorage.getItem("useYajasi") !== "false";

    const cacheKey = `saju_v4_${plan}_${userDob}_${userName}_${idolName}_${lang}_${activePersona}_${activeFocus}_${useTrueSolarTime}_${useYajasi}`;
    const cached = localStorage.getItem(cacheKey);

    if (cached) {
      try {
        const data = JSON.parse(cached);
        if (data && data.reportText) {
          setError(false);
          setAiReport(data.reportText);
          setKarmaReport(data.karmaText || "");
          localStorage.setItem("aiKarma", data.karmaText || "");
          setReportData(data);
          setIsGenerating(false);
          return;
        }
      } catch (e) {}
    }

    try {
      const res = await fetch('/api/generate-saju', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan,
          idolName,
          userName,
          birthData: userDob + " " + (localStorage.getItem("userTime") || "12:00"),
          gender: localStorage.getItem("userGender") || "female",
          lang,
          dailyVibe,
          persona: activePersona,
          focusTopic: activeFocus,
          useTrueSolarTime,
          useYajasi,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setError(false);
        setAiReport(data.reportText);
        setKarmaReport(data.karmaText || "");
        localStorage.setItem("aiKarma", data.karmaText || "");
        setReportData(data);
        localStorage.setItem(cacheKey, JSON.stringify(data));

        try {
          const historyStr = localStorage.getItem('kOracleHistory') || '[]';
          let history = JSON.parse(historyStr);
          const orderId = localStorage.getItem('kOracleOrderId') || `KO-${Date.now().toString(36).toUpperCase()}`;
          localStorage.setItem('kOracleOrderId', orderId);
          const newEntry = {
            type: 'saju',
            orderId,
            plan,
            dob: userDob,
            name: userName,
            idolName,
            persona: activePersona,
            focusTopic: activeFocus,
            lang,
            date: new Date().toISOString().split('T')[0],
            cacheKey,
          };
          history = history.filter((h) => h.cacheKey !== newEntry.cacheKey);
          history.unshift(newEntry);
          if (history.length > 8) history = history.slice(0, 8);
          localStorage.setItem('kOracleHistory', JSON.stringify(history));
        } catch (e) {
          console.error(e);
        }
      } else {
        setError(true);
        localStorage.removeItem("aiKarma");
        setAiReport(
          data.isRateLimit
            ? (isKo ? "우주의 에너지가 폭발하고 있습니다! 1분 뒤에 다시 시도해주세요." : "The cosmos is overwhelmed with energy! Please wait 1 minute and try again below.")
            : (isKo ? "우주의 에너지가 일시적으로 혼란스럽습니다. 아래 버튼을 눌러 다시 시도해 주세요." : "The cosmos is experiencing a temporary disturbance. Please try again below.")
        );
      }
    } catch (err) {
      console.error("Failed to fetch report", err);
      setError(true);
      localStorage.removeItem("aiKarma");
      setAiReport("Cosmic interference detected. Please retry the generation.");
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [lang]);

  useEffect(() => {
    const daewoonList = reportData?.sajuChart?.daewoon;
    if (daewoonList && daewoonList.length > 0) {
      const currentYear = new Date().getFullYear();
      const idx = daewoonList.findIndex((d) => currentYear >= d.startYear && currentYear <= d.endYear);
      setSelectedDaewoonIdx(idx >= 0 ? idx : 1);
    }
  }, [reportData]);

  const handleOracleAsk = (e) => {
    e.preventDefault();
    if (!oracleInput.trim()) return;
    const q = oracleInput.trim();
    setOracleMessages((prev) => [...prev, { role: 'user', text: q }]);
    setOracleInput('');

    if (CS_ESCALATION_REGEX.test(q)) {
      setTimeout(() => {
        setOracleMessages((prev) => [
          ...prev,
          {
            role: 'support',
            text: isKo
              ? '결제, 영수증, 환불 또는 기술 오류 문의는 AI가 아닌 K-Oracle 전담 사람 담당자가 직접 처리해 드립니다. 아래 이메일로 Gumroad 영수증 이메일과 함께 보내주시면 24시간 내에 해결해 드립니다.'
              : 'Billing, receipt, refund, or technical issues are handled directly by our human support team (never automated AI). Email us below with your Gumroad receipt email for priority 24-hour assistance.',
          },
        ]);
      }, 250);
      return;
    }

    const uElem = reportData?.userElement || 'Fire';
    const dayMasterStr = reportData?.sajuChart?.dayMaster || `${uElem} Day Master`;
    const qLower = q.toLowerCase();
    let reply = '';

    if (qLower.includes('money') || qLower.includes('wealth') || qLower.includes('career') || qLower.includes('재물') || qLower.includes('돈') || qLower.includes('이직')) {
      reply = isKo
        ? `${dayMasterStr} 일간인 당신의 재물운은 식상생재(창의력과 표현력이 수익으로 연결되는 흐름)에서 가장 강하게 폭발합니다. 이번 달 실행 액션: 미루던 포트폴리오·사이드 프로젝트 1건을 외부에 공개하고, 지인과의 구두 금전 거래는 문서화하거나 정중히 거절하십시오.`
        : `For your ${dayMasterStr} chart, wealth expansion activates through your Output Star (식상생재). Concrete action this month: publish or pitch 1 visible project showcasing your signature skill, and decline informal cash loans or unverified hype bets.`;
    } else if (qLower.includes('love') || qLower.includes('romance') || qLower.includes('partner') || qLower.includes('연애') || qLower.includes('궁합') || qLower.includes('결혼')) {
      reply = isKo
        ? `${dayMasterStr} 에너지는 도화(Peach Blossom) 기운이 강해지는 시기에 운명적인 끌림을 주는 인연이 가까워집니다. 실행 액션: 이번 주에는 일방적 관찰보다 먼저 짧은 안부나 공통 관심사 대화로 문을 여는 쪽이 인연의 속도를 2배 높여줍니다.`
        : `Your ${dayMasterStr} Peach Blossom (도화) star awakens through shared cultural or creative spaces. Concrete action this week: initiate one warm, low-pressure conversation around a shared interest instead of waiting for the other side to read your mind.`;
    } else {
      reply = isKo
        ? `${dayMasterStr} 원국의 핵심 개운법은 자신의 오행 리듬을 믿고 작은 실행을 즉시 쌓는 것입니다. 오늘 당장 30분만 투자해 가장 미루고 있던 핵심 과제 1가지를 끝내면 대운의 흐름이 즉각 열립니다.`
        : `According to your ${dayMasterStr} Four Pillars matrix, momentum multiplies the moment you convert reflection into action. Concrete step today: finish one postponed high-leverage task within 30 minutes to clear stagnant energy and invite new benefactors (귀인).`;
    }

    setTimeout(() => {
      setOracleMessages((prev) => [...prev, { role: 'master', text: reply }]);
    }, 400);
  };

  const userElem = reportData?.userElement || 'Fire';
  const beautyRx = ELEMENT_BEAUTY_PRESCRIPTION[userElem] || ELEMENT_BEAUTY_PRESCRIPTION.Fire;
  const isHanji = paperTheme === 'hanji';
  const pVisual = PERSONA_VISUALS[persona] || PERSONA_VISUALS.royal;
  const daewoonList = reportData?.sajuChart?.daewoon || [];
  const activeDaewoon = daewoonList[selectedDaewoonIdx] || daewoonList[0];
  const userNameDisplay = typeof window !== 'undefined' ? localStorage.getItem("userName") || "VIP Client" : "VIP Client";
  const userDobDisplay = typeof window !== 'undefined' ? localStorage.getItem("userDob") || "1995-10-15" : "1995-10-15";
  const focusInfo = FOCUS_LABELS[focusTopic] || FOCUS_LABELS.turning_point;
  const proseSizeClass = largeText ? 'prose-lg sm:prose-xl leading-loose' : 'prose-base sm:prose-lg leading-relaxed';

  return (
    <div
      id="premium-report"
      className={`w-full max-w-5xl mx-auto mt-16 relative animate-in fade-in slide-in-from-bottom-10 duration-1000 rounded-[2.5rem] overflow-hidden text-left transition-colors duration-500 ${
        isHanji
          ? `border-2 ${pVisual.accentHanjiBorder} bg-[#FAF4E8] text-[#1D1A16] shadow-[0_24px_90px_rgba(29,26,22,0.18)]`
          : 'border border-zinc-400/30 bg-gradient-to-b from-zinc-900 to-black text-white shadow-[0_0_100px_rgba(234,179,8,0.12)]'
      }`}
    >
      {/* Persona-Adaptive Top Silk Ribbon Bar */}
      <div className={`h-2 w-full bg-gradient-to-r ${pVisual.accentRibbon}`} />

      {/* VIP Utility Bar: Theme Switcher + Large Text Toggle + Audio Greeting + Persona Switcher */}
      <div
        className={`py-4 px-5 sm:px-8 flex flex-col lg:flex-row items-center justify-between gap-3 ${
          isHanji
            ? 'bg-[#1D1A16] text-[#FAF4E8] border-b border-[#C99B3B]/40'
            : 'bg-zinc-950/90 text-white border-b border-white/10'
        }`}
      >
        <div className="flex items-center gap-2.5 font-black text-sm sm:text-base tracking-tight">
          <Lock size={16} className="text-[#E5A93C]" />
          <span>K-ORACLE ROYAL SCROLL ({displayYear.toUpperCase()})</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {/* Theme Switcher: Hanji Editorial vs Night Ink */}
          <div className="inline-flex rounded-full p-0.5 border bg-zinc-900 border-zinc-700">
            <button
              type="button"
              onClick={() => setPaperTheme('hanji')}
              className={`px-3 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 transition-all ${
                isHanji ? 'bg-[#FAF4E8] text-[#B42C25]' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Sun size={12} /> Hanji 한지
            </button>
            <button
              type="button"
              onClick={() => setPaperTheme('dark')}
              className={`px-3 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 transition-all ${
                !isHanji ? 'bg-yellow-400 text-black' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Moon size={12} /> Night Ink
            </button>
          </div>

          {/* Accessibility Font-Size Toggle (가 글씨 크게) */}
          <button
            type="button"
            onClick={() => setLargeText((prev) => !prev)}
            className={`px-3 py-1.5 rounded-full text-[11px] font-bold border flex items-center gap-1 transition-all ${
              largeText
                ? 'bg-[#E5A93C] text-black border-[#E5A93C]'
                : 'bg-zinc-900 text-zinc-200 border-zinc-700 hover:border-zinc-500'
            }`}
            title="Toggle Large Reading Text"
          >
            <Type size={12} /> {largeText ? (isKo ? '가 크게 ON' : 'Aa+ Large') : (isKo ? '가 크게' : 'Aa+')}
          </button>

          {/* Short Persona Greeting Audio Replay */}
          <button
            type="button"
            onClick={handlePlayGreeting}
            className={`px-3 py-1.5 rounded-full text-[11px] font-bold border flex items-center gap-1 transition-all ${
              isSpeaking
                ? 'bg-emerald-500 text-black border-emerald-400 animate-pulse'
                : 'bg-zinc-900 text-zinc-200 border-zinc-700 hover:border-zinc-500'
            }`}
          >
            {isSpeaking ? <VolumeX size={12} /> : <Volume2 size={12} />}
            <span>{isSpeaking ? (isKo ? '인사 중지' : 'Stop Voice') : (isKo ? '인사 듣기' : 'Voice Greeting')}</span>
          </button>

          {/* Persona Voice Quick Switch */}
          <select
            value={persona}
            onChange={(e) => {
              const p = e.target.value;
              setPersona(p);
              localStorage.setItem('oraclePersona', p);
              fetchReport(p);
            }}
            aria-label="Oracle reading voice persona"
            className="text-[11px] font-bold px-3 py-1.5 rounded-full border outline-none cursor-pointer bg-zinc-900 text-[#F5D68E] border-[#E5A93C]/50"
          >
            <option value="royal">👑 Royal Joseon (御命)</option>
            <option value="cheongdam">🔮 Cheongdam (玄機)</option>
            <option value="genz">⚡ Gen-Z Bestie (星書)</option>
          </select>
        </div>
      </div>

      {/* NEW BENCHMARKED FEATURE (ShMjK-Emhc8): Royal Scroll Cover Header with Bespoke Persona Portrait + Hanja Seal + Voice Replay */}
      <div className={`px-6 sm:px-10 md:px-12 pt-10 pb-8 border-b ${isHanji ? 'border-[#DFD2B8] bg-[#F5EDE0]/70' : 'border-white/10 bg-zinc-950/60'}`}>
        <div className="flex flex-col md:flex-row items-center gap-6 md:gap-8">
          {/* Clickable Arched Portrait Card with Audio Replay Badge */}
          <button
            type="button"
            onClick={handlePlayGreeting}
            className="group relative shrink-0 focus:outline-none"
            title={isKo ? '그림을 누르면 인사를 다시 듣습니다' : 'Click portrait to hear persona greeting'}
          >
            <div className={`w-28 h-28 sm:w-36 sm:h-36 rounded-t-full rounded-b-2xl overflow-hidden border-2 shadow-xl transition-transform group-hover:scale-[1.03] ${isHanji ? pVisual.accentHanjiBorder : 'border-amber-400/50'}`}>
              <img
                src={pVisual.portrait}
                alt={pVisual.nameEn}
                className="w-full h-full object-cover"
              />
            </div>
            <span className="absolute -bottom-2 -right-2 w-9 h-9 rounded-full bg-[#B42C25] text-white border-2 border-[#FAF4E8] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
              {isSpeaking ? <VolumeX size={15} /> : <Volume2 size={15} />}
            </span>
          </button>

          {/* Center Title, Hanja Seal & Persona Opening Quote */}
          <div className="flex-1 text-center md:text-left space-y-2.5">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
              <span className={`px-3 py-1 rounded-lg border font-serif font-black text-lg tracking-widest ${isHanji ? pVisual.sealBgHanji : pVisual.sealBgDark}`}>
                {pVisual.sealHanja}
              </span>
              <span className={`text-xs font-mono uppercase tracking-wider ${isHanji ? 'text-[#6E6254]' : 'text-zinc-400'}`}>
                {userDobDisplay} • {isKo ? pVisual.roleKo : pVisual.roleEn}
              </span>
            </div>

            <h2 className={`text-2xl sm:text-3xl font-serif font-black tracking-tight ${isHanji ? 'text-[#1D1A16]' : 'text-white'}`}>
              {isKo
                ? `${userNameDisplay} 님께 올리는 ${displayYear} 사주 풀이서`
                : `Sacred ${displayYear} Destiny Scroll for ${userNameDisplay}`}
            </h2>

            <p className={`text-sm sm:text-base italic font-serif leading-relaxed ${isHanji ? 'text-[#4A4036]' : 'text-zinc-300'}`}>
              &ldquo;{isKo ? pVisual.greetingKo : pVisual.greetingEn}&rdquo;
            </p>

            <div className={`text-[11px] font-bold ${isHanji ? 'text-[#8C7B65]' : 'text-zinc-500'}`}>
              — {isKo ? `${pVisual.nameKo} 올림 (초상화를 클릭하면 짧은 인사 음성이 재생됩니다)` : `Presented by ${pVisual.nameEn} • Click portrait to hear voice greeting`}
            </div>
          </div>
        </div>

        {/* Traditional Numbered Chapter Jump Bar (이 풀이서의 차례) */}
        <div className="mt-7 pt-5 border-t border-dashed border-current/15">
          <div className={`text-[11px] font-bold uppercase tracking-widest mb-2.5 flex items-center gap-1.5 ${isHanji ? 'text-[#7A6F61]' : 'text-zinc-400'}`}>
            <BookOpen size={13} /> {isKo ? '이 풀이서의 차례 (클릭하여 이동)' : 'Scroll Table of Contents (Jump to Chapter)'}
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'sec-pillars', label: isKo ? '一. 사주 원국' : 'I. Four Pillars' },
              { id: 'sec-daewoon', label: isKo ? '二. 10년 대운' : 'II. 10-Yr Daewoon' },
              { id: 'sec-elements', label: isKo ? '三. 다섯 기운' : 'III. Five Elements' },
              { id: 'sec-narrative', label: isKo ? '四. 심층 풀이' : 'IV. Grand Narrative' },
              { id: 'sec-rituals', label: isKo ? '五. 일주일 개운표' : 'V. 7-Day Rituals' },
              { id: 'sec-master-qa', label: isKo ? '六. 1:1 문답' : 'VI. 1:1 Master Q&A' },
            ].map((ch) => (
              <a
                key={ch.id}
                href={`#${ch.id}`}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                  isHanji
                    ? 'bg-white/90 border-[#DFD2B8] text-[#3A332B] hover:border-[#B42C25] hover:text-[#B42C25]'
                    : 'bg-zinc-900 border-white/10 text-zinc-300 hover:border-yellow-400 hover:text-yellow-300'
                }`}
              >
                {ch.label}
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="p-6 sm:p-8 md:p-12 space-y-14">
        {/* Chapter I: Exact 4 Pillars Manseryeok Chart + Selected Focus Reflection Callout */}
        {!isGenerating && reportData?.sajuChart && (
          <section
            id="sec-pillars"
            className={`rounded-3xl p-6 sm:p-8 shadow-lg border ${
              isHanji
                ? 'bg-white border-[#DFD2B8]'
                : 'bg-black/60 border-yellow-500/30'
            }`}
          >
            <div className={`flex items-center justify-between flex-wrap gap-3 mb-6 pb-4 border-b ${isHanji ? 'border-[#E8DEC8]' : 'border-white/10'}`}>
              <div>
                <div className="flex items-center gap-2">
                  <Compass className={isHanji ? 'text-[#B42C25]' : 'text-yellow-400'} size={22} />
                  <h3 className={`text-lg sm:text-xl font-black uppercase tracking-wider ${isHanji ? 'text-[#1D1A16]' : 'text-white'}`}>
                    {isKo ? '一. 명식 네 기둥 (정밀 한국 만세력)' : 'I. Exact Four Pillars Manseryeok Chart'}
                  </h3>
                </div>
                {reportData.sajuChart.precision && (
                  <p className={`text-xs mt-1 font-mono ${isHanji ? 'text-[#6E6254]' : 'text-zinc-400'}`}>
                    24 Solar Terms • True Solar Time (-30m): {reportData.sajuChart.precision.trueSolarTime ? 'ON' : 'OFF'} • Yajasi (야자시): {reportData.sajuChart.precision.yajasi ? 'ON' : 'OFF'}
                  </p>
                )}
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold border ${
                  isHanji
                    ? 'bg-[#B42C25]/10 border-[#B42C25]/40 text-[#B42C25]'
                    : 'bg-yellow-500/20 border-yellow-500/40 text-yellow-300'
                }`}
              >
                Day Master: {reportData.sajuChart.dayMaster}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
              {[
                { label: isKo ? '시주 (時柱 · Hour)' : 'Hour Pillar (時柱)', val: reportData.sajuChart.hourPillar, hanja: reportData.sajuChart.raw?.time },
                { label: isKo ? '일주 (日柱 · 나 자신)' : 'Day Pillar (日柱 · Self)', val: reportData.sajuChart.dayPillar, hanja: reportData.sajuChart.raw?.day, highlight: true },
                { label: isKo ? '월주 (月柱 · Month)' : 'Month Pillar (月柱)', val: reportData.sajuChart.monthPillar, hanja: reportData.sajuChart.raw?.month },
                { label: isKo ? '연주 (年柱 · Year)' : 'Year Pillar (年柱)', val: reportData.sajuChart.yearPillar, hanja: reportData.sajuChart.raw?.year },
              ].map((p, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-2xl border ${
                    p.highlight
                      ? isHanji
                        ? 'bg-[#FFF5E8] border-[#B42C25] shadow-md'
                        : 'bg-yellow-500/10 border-yellow-500/50 shadow-[0_0_20px_rgba(234,179,8,0.15)]'
                      : isHanji
                      ? 'bg-[#FAF6EE] border-[#E5DAC4]'
                      : 'bg-zinc-900/80 border-white/10'
                  }`}
                >
                  <div className={`text-[11px] font-bold uppercase tracking-widest mb-2 ${isHanji ? 'text-[#7A6F61]' : 'text-zinc-400'}`}>{p.label}</div>
                  {p.hanja && <div className={`text-2xl font-serif font-bold mb-1 ${isHanji ? 'text-[#B42C25]' : 'text-yellow-400'}`}>{p.hanja}</div>}
                  <div className={`text-xs sm:text-sm font-bold leading-snug ${isHanji ? 'text-[#1D1A16]' : 'text-zinc-200'}`}>{p.val}</div>
                </div>
              ))}
            </div>

            {/* Benchmarked Context Reflection Callout ("그대가 직접 알려주신 이야기") */}
            <div className={`mt-5 p-4 rounded-2xl border flex items-start gap-3 ${isHanji ? 'bg-[#FAF4E8] border-[#DFD2B8]' : 'bg-zinc-900/80 border-white/10'}`}>
              <ShieldCheck size={18} className={`shrink-0 mt-0.5 ${isHanji ? 'text-[#2E6F64]' : 'text-emerald-400'}`} />
              <div className="text-xs sm:text-sm leading-relaxed">
                <span className={`font-black ${isHanji ? 'text-[#1D1A16]' : 'text-white'}`}>
                  {isKo ? '직접 선택하신 핵심 고민: ' : 'Your Selected Focus: '}
                </span>
                <span className={isHanji ? 'text-[#B42C25] font-bold' : 'text-yellow-300 font-bold'}>
                  {isKo ? focusInfo.ko : focusInfo.en}
                </span>
                <p className={`text-[11px] mt-0.5 ${isHanji ? 'text-[#6E6254]' : 'text-zinc-400'}`}>
                  {isKo
                    ? '선택하신 고민은 해설과 실천 처방에 직접 반영했습니다. 생년월일에서 임의로 추측한 내용이 아닙니다.'
                    : 'This focus was intentionally selected by you and woven into your action steps—never guessed from your birth date.'}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Chapter II: Interactive Clickable 10-Year Daewoon (대운) Timeline */}
        {!isGenerating && daewoonList.length > 0 && (
          <section
            id="sec-daewoon"
            className={`rounded-3xl p-6 sm:p-8 border ${
              isHanji ? 'bg-white border-[#DFD2B8]' : 'bg-zinc-900/60 border-violet-500/30'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
              <div className="flex items-center gap-2.5">
                <CalendarClock className={isHanji ? 'text-[#B42C25]' : 'text-violet-400'} size={24} />
                <div>
                  <h3 className={`text-xl font-black ${isHanji ? 'text-[#1D1A16]' : 'text-white'}`}>
                    {isKo ? '二. 10년 대운(大運) 생애 타임라인' : 'II. Interactive 10-Year Daewoon (大運) Life Chapters'}
                  </h3>
                  <p className={`text-xs ${isHanji ? 'text-[#6E6254]' : 'text-zinc-400'}`}>
                    {isKo ? '각 10년 대운 카드를 클릭하여 인생의 전환점과 행동 가이드를 확인하세요' : 'Click any 10-year chapter below to inspect its cosmic energy & strategic playbook'}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 mb-6">
              {daewoonList.map((dw, idx) => {
                const isSelected = idx === selectedDaewoonIdx;
                const currentYear = new Date().getFullYear();
                const isNow = currentYear >= dw.startYear && currentYear <= dw.endYear;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedDaewoonIdx(idx)}
                    className={`p-3 rounded-2xl border text-center transition-all relative ${
                      isSelected
                        ? isHanji
                          ? 'bg-[#1D1A16] text-[#FAF4E8] border-[#B42C25] shadow-lg scale-[1.03]'
                          : 'bg-gradient-to-b from-violet-600 to-fuchsia-600 text-white border-violet-300 shadow-[0_0_20px_rgba(139,92,246,0.4)] scale-[1.03]'
                        : isHanji
                        ? 'bg-[#FAF6EE] hover:bg-[#F2E9D8] text-[#1D1A16] border-[#E2D6BE]'
                        : 'bg-black/50 hover:bg-zinc-800 text-zinc-300 border-white/10'
                    }`}
                  >
                    {isNow && (
                      <span className="absolute -top-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-emerald-500 text-black text-[9px] font-black uppercase tracking-wider">
                        NOW
                      </span>
                    )}
                    <div className={`text-[10px] font-mono ${isSelected ? 'opacity-90' : 'opacity-60'}`}>
                      Age {dw.startAge}–{dw.endAge}
                    </div>
                    <div className="text-xl font-serif font-black my-1">{dw.hanja}</div>
                    <div className={`text-[10px] font-bold uppercase ${isSelected ? 'text-yellow-300' : isHanji ? 'text-[#B42C25]' : 'text-violet-400'}`}>
                      {dw.element}
                    </div>
                  </button>
                );
              })}
            </div>

            {activeDaewoon && (
              <div
                className={`p-5 sm:p-6 rounded-2xl border ${
                  isHanji ? 'bg-[#FAF4E8] border-[#D8C9AB]' : 'bg-black/60 border-white/10'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-3">
                    <span className={`text-2xl font-serif font-black px-3 py-1 rounded-xl ${isHanji ? 'bg-[#B42C25] text-white' : 'bg-violet-500/20 text-violet-300 border border-violet-500/40'}`}>
                      {activeDaewoon.hanja}
                    </span>
                    <div>
                      <h4 className={`text-lg font-black ${isHanji ? 'text-[#1D1A16]' : 'text-white'}`}>
                        {activeDaewoon.title} ({activeDaewoon.startYear}–{activeDaewoon.endYear})
                      </h4>
                      <div className={`text-xs font-mono ${isHanji ? 'text-[#6E6254]' : 'text-zinc-400'}`}>
                        {activeDaewoon.stem} / {activeDaewoon.branch} • Ages {activeDaewoon.startAge}–{activeDaewoon.endAge}
                      </div>
                    </div>
                  </div>
                </div>
                <p className={`${largeText ? 'text-base sm:text-lg' : 'text-sm sm:text-base'} leading-relaxed mb-3 ${isHanji ? 'text-[#3A332B]' : 'text-zinc-300'}`}>
                  {activeDaewoon.summary}
                </p>
                <div className={`text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl border ${isHanji ? 'bg-white border-[#DFD2B8] text-[#B42C25]' : 'bg-violet-950/40 border-violet-500/30 text-violet-200'}`}>
                  🎯 Strategic Action: {activeDaewoon.action}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Chapter III: Five Elements Horizontal Bar Chart ("내 사주의 다섯 기운") + Archetype */}
        {!isGenerating && !isCompatibility && reportData?.elementalBalance && (
          <section id="sec-elements" className="mb-12 flex flex-col items-center text-center">
            <h2 className={`text-3xl md:text-4xl font-serif italic mb-3 font-bold ${isHanji ? 'text-[#B42C25]' : 'text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 to-yellow-600'}`}>
              &ldquo;{reportData.archetype}&rdquo;
            </h2>
            <p className={`${largeText ? 'text-xl' : 'text-base sm:text-lg'} font-light italic mb-8 max-w-2xl leading-relaxed ${isHanji ? 'text-[#4A4036]' : 'text-zinc-300'}`}>
              {reportData.poeticHook}
            </p>

            <div className={`w-full max-w-xl p-6 sm:p-8 rounded-3xl border shadow-lg space-y-4 ${isHanji ? 'bg-white border-[#DFD2B8]' : 'bg-zinc-900/80 border-white/10'}`}>
              <div className={`flex items-center justify-between border-b pb-3 ${isHanji ? 'border-[#E8DEC8]' : 'border-white/10'}`}>
                <h3 className={`text-xs sm:text-sm font-black uppercase tracking-[0.15em] ${isHanji ? 'text-[#1D1A16]' : 'text-zinc-300'}`}>
                  {isKo ? '三. 내 사주의 다섯 기운 (오행 균형)' : 'III. Five Elements Balance (내 사주의 다섯 기운)'}
                </h3>
                <span className={`text-[11px] font-bold ${isHanji ? 'text-[#2E6F64]' : 'text-emerald-400'}`}>
                  {isKo ? '용신 보완 기준' : 'Yongsin Balance'}
                </span>
              </div>
              {[
                { name: isKo ? '나무 木' : 'Wood 木', value: reportData.elementalBalance.Wood, color: isHanji ? 'bg-[#2E7D6B]' : 'bg-emerald-500' },
                { name: isKo ? '불 火' : 'Fire 火', value: reportData.elementalBalance.Fire, color: isHanji ? 'bg-[#B42C25]' : 'bg-red-500' },
                { name: isKo ? '흙 土' : 'Earth 土', value: reportData.elementalBalance.Earth, color: isHanji ? 'bg-[#C48B28]' : 'bg-amber-500' },
                { name: isKo ? '쇠 金' : 'Metal 金', value: reportData.elementalBalance.Metal, color: isHanji ? 'bg-[#64748B]' : 'bg-zinc-300' },
                { name: isKo ? '물 水' : 'Water 水', value: reportData.elementalBalance.Water, color: isHanji ? 'bg-[#255499]' : 'bg-blue-500' },
              ].map((el) => (
                <div key={el.name} className="flex items-center gap-4">
                  <div className={`w-20 text-left text-xs font-bold ${isHanji ? 'text-[#3A332B]' : 'text-zinc-300'}`}>{el.name}</div>
                  <div className={`flex-1 h-3 rounded-full overflow-hidden relative ${isHanji ? 'bg-[#EFE7D8]' : 'bg-black'}`}>
                    <div
                      className={`absolute top-0 left-0 h-full ${el.color} transition-all duration-1000 ease-out rounded-full`}
                      style={{ width: `${Math.max(5, el.value || 20)}%` }}
                    />
                  </div>
                  <div className={`w-12 text-right text-xs font-mono font-bold ${isHanji ? 'text-[#5A5045]' : 'text-zinc-300'}`}>{el.value}%</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Exclusive Personal 3D Holographic Amulet */}
        {!isGenerating && !isCompatibility && (
          <section className="mb-12 flex flex-col items-center">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className={isHanji ? 'text-[#B42C25]' : 'text-yellow-400'} size={24} />
              <h4 className={`font-bold uppercase tracking-widest text-lg ${isHanji ? 'text-[#B42C25]' : 'text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-yellow-600'}`}>
                Your Exclusive 2027 3D Holographic Amulet
              </h4>
            </div>

            <div id="vip-holographic-amulet-capture" className="p-4 rounded-3xl bg-[#07070b] inline-flex flex-col items-center">
              <HolographicTalismanCard
                element={userElem}
                talisman={getPersonalTalisman(userNameDisplay, userDobDisplay)}
                userName={userNameDisplay}
                userDayMaster={reportData?.sajuChart?.dayMaster || `${userElem} Day Master`}
                score={98}
                isLegendary={true}
                editionLabel="K-ORACLE // 2027 VIP MASTER"
                size="large"
              />
            </div>

            <p className={`text-sm mt-4 text-center max-w-md px-4 ${isHanji ? 'text-[#6E6254]' : 'text-zinc-500'}`}>
              Tap the amulet to flip to your Secret Royal Manseryeok Decree, or toggle 360° Slow Spin mode.
            </p>

            {/* Save Amulet Image & Share on X Buttons */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                disabled={isSavingAmulet}
                onClick={async () => {
                  const el = document.getElementById('vip-holographic-amulet-capture');
                  if (!el) return;
                  setIsSavingAmulet(true);
                  try {
                    const dataUrl = await toPng(el, {
                      cacheBust: true,
                      pixelRatio: 2,
                      backgroundColor: '#07070b',
                    });
                    const res = await fetch('/api/download-image', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ dataUrl }),
                    });
                    const blob = res.ok ? await res.blob() : null;
                    const url = blob ? window.URL.createObjectURL(blob) : dataUrl;
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `k-oracle-2027-amulet-${userNameDisplay.replace(/\s+/g, '-')}.jpg`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    if (blob) window.URL.revokeObjectURL(url);
                  } catch (err) {
                    console.error('Amulet download error:', err);
                    alert(isKo ? '이미지 저장에 실패했습니다. 다시 시도해 주세요.' : 'Failed to save amulet image. Please try again.');
                  } finally {
                    setIsSavingAmulet(false);
                  }
                }}
                className={`px-5 py-3 rounded-xl font-black text-xs sm:text-sm flex items-center gap-2 transition-all shadow-lg disabled:opacity-60 ${
                  isHanji
                    ? 'bg-[#B42C25] hover:bg-[#96221C] text-white'
                    : 'bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-300 hover:to-amber-400 text-black'
                }`}
              >
                <ImageIcon size={16} />
                {isSavingAmulet
                  ? (isKo ? '부적 저장 중...' : 'Saving Amulet...')
                  : (isKo ? '부적 이미지 저장 (인스타/잠금화면)' : 'Save Amulet Image (IG / Wallpaper)')}
              </button>

              <button
                type="button"
                onClick={() => {
                  const tal = getPersonalTalisman(userNameDisplay, userDobDisplay);
                  const dm = reportData?.sajuChart?.dayMaster || `${userElem} Day Master`;
                  const text = isKo
                    ? `나의 2027 K-Oracle VIP 3D 홀로그램 부적 [${tal.text} · ${tal.en}] 🔮 내 사주 일간은 ${dm}!`
                    : `Just unlocked my 2027 K-Oracle 3D Holographic Saju Amulet: ${tal.text} (${tal.en}) ✨ Day Master: ${dm}!`;
                  const url = 'https://www.thekoracle.com';
                  window.open(
                    `https://x.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}&hashtags=KOracle,KoreanSaju,2027Fortune`,
                    '_blank',
                    'noopener,noreferrer'
                  );
                }}
                className={`px-5 py-3 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 border transition-colors ${
                  isHanji
                    ? 'bg-[#1D1A16] hover:bg-black text-[#FAF4E8] border-[#1D1A16]'
                    : 'bg-zinc-900 hover:bg-black text-white border-white/15'
                }`}
              >
                <Share2 size={15} />
                {isKo ? 'X (트위터) 자랑하기' : 'Share Amulet on X'}
              </button>
            </div>
          </section>
        )}

        {/* Chapter IV: Core Grand Narrative */}
        <section id="sec-narrative">
          <h3 className={`text-2xl sm:text-3xl font-black tracking-tight flex items-center gap-3 mb-6 ${isHanji ? 'text-[#1D1A16]' : 'text-white'}`}>
            <Flame className={isHanji ? 'text-[#B42C25]' : 'text-yellow-400'} size={30} />
            {isKo ? `四. ${displayYear} 심층 운명 풀이` : `IV. The Grand Narrative of ${displayYear}`}
          </h3>
          <div
            className={`p-6 sm:p-8 md:p-10 rounded-3xl border ${
              isHanji
                ? 'bg-white border-[#DFD2B8] text-[#2A241E]'
                : 'bg-zinc-900/50 border-white/10 text-zinc-300'
            }`}
          >
            {isGenerating ? (
              <CosmicLoader isBeauty={false} lang={lang} />
            ) : (
              <div className={`prose max-w-none ${proseSizeClass} prose-headings:font-black prose-headings:mt-8 prose-headings:mb-3 ${
                isHanji
                  ? 'prose-stone prose-headings:text-[#B42C25] prose-strong:text-[#1D1A16]'
                  : 'prose-invert prose-yellow prose-headings:text-yellow-400 prose-p:text-zinc-300 prose-strong:text-white'
              }`}>
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{formatCategoryMarkdown(aiReport)}</ReactMarkdown>
                {error && (
                  <button onClick={() => fetchReport()} className="mt-4 px-6 py-3 bg-zinc-100 text-black font-bold rounded-xl hover:bg-white transition-colors shadow-lg">
                    Retry Generation
                  </button>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Hidden Karma, Wealth & Love Matrix */}
        {!isGenerating && (karmaReport || (typeof window !== 'undefined' && localStorage.getItem("aiKarma"))) && (
          <section className={`p-6 sm:p-8 md:p-10 rounded-3xl border ${isHanji ? 'bg-white border-[#DFD2B8]' : 'bg-zinc-900/50 border-pink-500/30'}`}>
            <h3 className={`text-2xl sm:text-3xl font-black tracking-tight flex items-center gap-3 mb-6 ${isHanji ? 'text-[#1D1A16]' : 'text-white'}`}>
              <HeartPulse className={isHanji ? 'text-[#B42C25]' : 'text-pink-500'} size={30} />
              {isCompatibility
                ? (isKo ? '전생의 인연 & 카르마 매트릭스' : 'Past Life Connection & Karmic Destiny')
                : (isKo ? '히든 카르마 & 재물·연애 심층 매트릭스' : 'Hidden Karma, Wealth & Love Matrix')}
            </h3>
            <div className={`prose max-w-none ${proseSizeClass} prose-headings:font-black prose-headings:mt-8 prose-headings:mb-3 ${
              isHanji
                ? 'prose-stone prose-headings:text-[#B42C25] prose-strong:text-[#1D1A16]'
                : 'prose-invert prose-pink prose-headings:text-pink-400 prose-p:text-zinc-300 prose-strong:text-white'
            }`}>
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {formatCategoryMarkdown(karmaReport || (typeof window !== 'undefined' ? localStorage.getItem("aiKarma") : "") || "")}
              </ReactMarkdown>
            </div>
          </section>
        )}

        {/* Chapter V (NEW BENCHMARKED VISUAL MASTERPIECE from ShMjK-Emhc8): Illustrated Morning/Noon/Evening Ink-Wash Rituals + Interactive 7-Day Action Checklist + Grounding Comfort Box */}
        {!isGenerating && (
          <section id="sec-rituals" className="space-y-8">
            {/* 1) Illustrated Morning / Noon / Evening Daily Balancing Routine */}
            <div className={`p-6 sm:p-8 md:p-10 rounded-3xl border shadow-lg ${isHanji ? 'bg-[#FAF4E8] border-[#DFD2B8]' : 'bg-zinc-900/70 border-amber-500/25'}`}>
              <div className="text-center mb-8">
                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest mb-2 ${isHanji ? 'bg-[#B42C25]/10 text-[#B42C25]' : 'bg-amber-500/15 text-amber-300'}`}>
                  {isKo ? '내 손으로 쓰는 하루 • 용신 개운 의식' : 'Handcrafted Daily Balance • Yongsin Ritual'}
                </div>
                <h3 className={`text-2xl sm:text-3xl font-serif font-black ${isHanji ? 'text-[#1D1A16]' : 'text-white'}`}>
                  {isKo ? `五. 그대를 돕는 기운: ${beautyRx.yongsin}` : `V. Daily Energy Balancing Ritual (${userElem} Chart)`}
                </h3>
                <p className={`text-xs sm:text-sm mt-1.5 ${isHanji ? 'text-[#6E6254]' : 'text-zinc-400'}`}>
                  {isKo
                    ? '수묵담채 개운 화첩 — 아침·낮·저녁 세 번의 작은 리듬이 사주의 균형을 현실로 바꿉니다'
                    : 'Traditional Korean ink-wash ritual guide — three micro-habits across morning, noon, and night'}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    slot: isKo ? '아침 · 朝' : 'MORNING · 朝',
                    img: '/images/report/ritual-morning.jpg',
                    data: beautyRx.rituals.morning,
                  },
                  {
                    slot: isKo ? '낮 · 晝' : 'NOON · 晝',
                    img: '/images/report/ritual-noon.jpg',
                    data: beautyRx.rituals.noon,
                  },
                  {
                    slot: isKo ? '저녁 · 夜' : 'EVENING · 夜',
                    img: '/images/report/ritual-evening.jpg',
                    data: beautyRx.rituals.evening,
                  },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className={`rounded-2xl p-5 border flex flex-col items-center text-center transition-transform hover:-translate-y-1 ${
                      isHanji
                        ? 'bg-[#FAF4E8] border-[#E5DAC4] shadow-sm'
                        : 'bg-black/50 border-white/10'
                    }`}
                  >
                    <span className={`text-[11px] font-serif font-black tracking-[0.2em] uppercase mb-3 ${isHanji ? 'text-[#B42C25]' : 'text-amber-300'}`}>
                      {item.slot}
                    </span>
                    <div className="w-36 h-36 sm:w-40 sm:h-40 rounded-2xl overflow-hidden mb-4 bg-[#FAF4E8] shadow-inner">
                      <img
                        src={item.img}
                        alt={item.data.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h4 className={`font-black text-base mb-2 ${isHanji ? 'text-[#1D1A16]' : 'text-white'}`}>
                      {isKo ? item.data.koTitle : item.data.title}
                    </h4>
                    <p className={`${largeText ? 'text-sm sm:text-base' : 'text-xs sm:text-sm'} leading-relaxed ${isHanji ? 'text-[#4A4036]' : 'text-zinc-300'}`}>
                      {isKo ? item.data.koDesc : item.data.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 2) Interactive 7-Day Action Checklist ("한 주 실천표") */}
            <div className={`p-6 sm:p-8 rounded-3xl border ${isHanji ? 'bg-white border-[#DFD2B8]' : 'bg-zinc-900/60 border-white/10'}`}>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-current/10">
                <div>
                  <h4 className={`text-xl font-serif font-black ${isHanji ? 'text-[#1D1A16]' : 'text-white'}`}>
                    {isKo ? '한 주 실천표 (7일 개운 체크리스트)' : '7-Day Cosmic Action Checklist (한 주 실천표)'}
                  </h4>
                  <p className={`text-xs mt-0.5 ${isHanji ? 'text-[#6E6254]' : 'text-zinc-400'}`}>
                    {isKo ? '완료한 항목을 클릭해 체크하세요 (자동 저장됩니다)' : 'Tap each day as you complete it — progress saves automatically in your browser'}
                  </p>
                </div>
                <span className={`px-3.5 py-1.5 rounded-full text-xs font-black ${isHanji ? 'bg-[#B42C25] text-white' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'}`}>
                  {completedDays.length} / 7 {isKo ? '실천 완료' : 'Completed'}
                </span>
              </div>

              <div className="space-y-3">
                {SEVEN_DAY_RITUALS.map((r) => {
                  const done = completedDays.includes(r.day);
                  return (
                    <button
                      key={r.day}
                      type="button"
                      onClick={() => toggleRitualDay(r.day)}
                      className={`w-full text-left p-4 rounded-2xl border flex items-start gap-4 transition-all ${
                        done
                          ? isHanji
                            ? 'bg-[#F2ECE0] border-[#2E6F64]/40 opacity-80'
                            : 'bg-emerald-950/30 border-emerald-500/40 opacity-85'
                          : isHanji
                          ? 'bg-[#FAF6EE] hover:bg-[#F4ECDC] border-[#E5DAC4]'
                          : 'bg-black/40 hover:bg-zinc-800/70 border-white/10'
                      }`}
                    >
                      <div className={`mt-0.5 shrink-0 ${done ? 'text-emerald-500' : isHanji ? 'text-[#8C7B65]' : 'text-zinc-500'}`}>
                        {done ? <CheckSquare size={20} /> : <Square size={20} />}
                      </div>
                      <div className="text-2xl shrink-0 leading-none">{r.icon}</div>
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`text-[10px] font-mono font-black uppercase px-2 py-0.5 rounded ${isHanji ? 'bg-[#1D1A16] text-[#FAF4E8]' : 'bg-zinc-800 text-zinc-300'}`}>
                            DAY {r.day}
                          </span>
                          <span className={`font-bold ${largeText ? 'text-base' : 'text-sm'} ${done ? 'line-through opacity-70' : ''} ${isHanji ? 'text-[#1D1A16]' : 'text-white'}`}>
                            {isKo ? r.ko : r.en}
                          </span>
                        </div>
                        <p className={`text-xs mt-1 ${isHanji ? 'text-[#6E6254]' : 'text-zinc-400'}`}>
                          {isKo ? r.whyKo : r.whyEn}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* 3) Emotional Grounding Comfort Box ("마음이 힘든 날에는") */}
              <div className={`mt-6 p-5 rounded-2xl border ${isHanji ? 'bg-[#FAF4E8] border-[#DFD2B8]' : 'bg-black/50 border-white/10'}`}>
                <div className={`text-xs font-serif font-black uppercase tracking-widest mb-3 ${isHanji ? 'text-[#B42C25]' : 'text-amber-300'}`}>
                  {isKo ? '마음이 흔들리고 힘든 날에는 (3가지 진정 수칙)' : 'On Heavy Days — 3 Grounding Anchors (마음이 힘든 날에는)'}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm">
                  {[
                    { n: '1', en: 'Delay major irreversible decisions by 24 hours whenever emotions spike.', ko: '감정이 크게 흔들리는 날엔 되돌리기 어려운 결정을 24시간만 미루세요.' },
                    { n: '2', en: 'Re-read your current 10-Year Daewoon card—storms pass, cycles always turn.', ko: '현재 10년 대운 카드를 다시 펼치세요. 모든 운의 파도는 반드시 방향을 바꿉니다.' },
                    { n: '3', en: 'Do just one physical anchor: warm tea, a 10-minute walk, and an early night.', ko: '따뜻한 차 한 잔, 10분 산책, 이른 취침—몸을 먼저 돌보면 운도 함께 돌아옵니다.' },
                  ].map((tip) => (
                    <div key={tip.n} className="flex items-start gap-2.5">
                      <span className={`w-6 h-6 rounded-full shrink-0 flex items-center justify-center font-serif font-black text-xs ${isHanji ? 'bg-[#1D1A16] text-[#FAF4E8]' : 'bg-amber-400 text-black'}`}>
                        {tip.n}
                      </span>
                      <p className={`leading-relaxed ${isHanji ? 'text-[#4A4036]' : 'text-zinc-300'}`}>{isKo ? tip.ko : tip.en}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Saju x K-Beauty Elemental Luck Prescription */}
        <section className={`p-6 sm:p-8 rounded-3xl border shadow-xl ${isHanji ? 'bg-[#FFF5EC] border-[#E7C7AE]' : 'bg-gradient-to-r from-pink-950/40 via-zinc-900 to-purple-950/40 border-pink-500/30'}`}>
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 flex-1">
              <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest ${isHanji ? 'bg-[#B42C25]/10 text-[#B42C25]' : 'bg-pink-500/20 text-pink-300'}`}>
                <Palette size={14} /> Saju × K-Beauty Elemental Luck Prescription (개운 뷰티 처방)
              </div>
              <h3 className={`text-2xl font-black ${isHanji ? 'text-[#1D1A16]' : 'text-white'}`}>
                Boost Your {userElem} Day Master with <span className={isHanji ? 'text-[#B42C25]' : 'text-pink-400'}>{beautyRx.luckyColor}</span>
              </h3>
              <p className={`text-sm sm:text-base leading-relaxed ${isHanji ? 'text-[#4A4036]' : 'text-zinc-300'}`}>{beautyRx.reason}</p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold ${isHanji ? 'bg-white border-[#DFD2B8] text-[#1D1A16]' : 'bg-black/50 border-white/10 text-zinc-200'}`}>
                  <span className="w-3.5 h-3.5 rounded-full inline-block border border-white/30" style={{ backgroundColor: beautyRx.hex }} />
                  Recommended K-Beauty Item: {beautyRx.shade}
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-3 w-full md:w-auto shrink-0">
              <a
                href="https://www.yesstyle.com/en/korean-beauty-makeup/list.html/bcc.15478_bpt.46?rco=KVIBE777"
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 text-white font-black text-sm text-center shadow-lg transition-all"
              >
                Shop Lucky Shade (Code: KVIBE777) &rarr;
              </a>
            </div>
          </div>
        </section>

        {/* 12-Month Luck Heatmap */}
        {!isCompatibility && (
          <section>
            <h3 className={`text-2xl sm:text-3xl font-black tracking-tight flex items-center gap-3 mb-8 ${isHanji ? 'text-[#1D1A16]' : 'text-white'}`}>
              <Activity className={isHanji ? 'text-[#B42C25]' : 'text-blue-400'} size={30} /> {displayYear} Energy Flow (Heatmap)
            </h3>
            <div className={`p-6 sm:p-8 rounded-3xl border ${isHanji ? 'bg-white border-[#DFD2B8]' : 'bg-zinc-800/30 border-zinc-700/50'}`}>
              <div className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-4 mb-6">
                {(() => {
                  let hash = 0;
                  for (let i = 0; i < userDobDisplay.length; i++) hash = userDobDisplay.charCodeAt(i) + ((hash << 5) - hash);
                  let seed = Math.abs(hash);
                  let monthsData = [];
                  if (plan === 'q4') {
                    const mNames = isKo ? ['26년 12월', '27년 1월', '2월', '3월'] : ['Dec 26', 'Jan 27', 'Feb 27', 'Mar 27'];
                    monthsData = mNames.map((m, i) => ({ m, y: i === 0 ? 2026 : 2027, idx: i === 0 ? 11 : i - 1 }));
                  } else {
                    const mNames = isKo ? ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'] : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                    monthsData = mNames.map((m, i) => ({ m, y: 2027, idx: i }));
                  }

                  return monthsData.map(({ m, y, idx }) => {
                    const combinedSeed = seed + y * 100 + idx;
                    const s = ((combinedSeed * 17) % 70) + 30;
                    let barColor = isHanji ? 'bg-[#A69783]' : 'bg-zinc-500';
                    if (s >= 85) barColor = isHanji ? 'bg-[#B42C25]' : 'bg-yellow-400 shadow-[0_0_15px_rgba(234,179,8,0.5)]';
                    else if (s <= 35) barColor = 'bg-red-500/60';

                    return (
                      <div key={m} className="flex flex-col items-center gap-2">
                        <div className={`h-32 w-full rounded-lg flex items-end p-1 border ${isHanji ? 'bg-[#FAF6EE] border-[#E5DAC4]' : 'bg-zinc-900 border-zinc-800'}`}>
                          <div className={`w-full rounded-md transition-all ${barColor}`} style={{ height: `${s}%` }}></div>
                        </div>
                        <span className={`text-xs sm:text-sm font-bold ${isHanji ? 'text-[#5A5045]' : 'text-zinc-400'}`}>{m}</span>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>
          </section>
        )}

        {/* Chapter VI: 1:1 VIP Saju Master Follow-Up Q&A with Human CS Safety Routing */}
        <section id="sec-master-qa" className={`p-6 sm:p-8 rounded-3xl border shadow-2xl ${isHanji ? 'bg-white border-[#DFD2B8]' : 'bg-gradient-to-b from-zinc-900 to-black border-yellow-500/30'}`}>
          <div className="flex items-center gap-3 mb-4">
            <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${isHanji ? 'bg-[#B42C25]/10 border-[#B42C25]/30' : 'bg-yellow-500/20 border-yellow-500/40'}`}>
              <MessageSquare className={isHanji ? 'text-[#B42C25]' : 'text-yellow-400'} size={20} />
            </div>
            <div>
              <h3 className={`text-xl font-black ${isHanji ? 'text-[#1D1A16]' : 'text-white'}`}>
                {isKo ? '六. 1:1 VIP 사주 마스터 심층 문답' : 'VI. 1:1 VIP Saju Master Follow-Up Consultation'}
              </h3>
              <p className={`text-xs ${isHanji ? 'text-[#6E6254]' : 'text-zinc-400'}`}>
                {isKo ? '결제/환불 문의는 자동으로 사람 고객센터로 연결됩니다' : 'Curated Saju guidance • Billing/refund questions route directly to human support'}
              </p>
            </div>
          </div>

          <div className={`border rounded-2xl p-4 max-h-64 overflow-y-auto space-y-3 mb-4 ${isHanji ? 'bg-[#FAF6EE] border-[#E5DAC4]' : 'bg-black/60 border-white/5'}`}>
            {oracleMessages.map((m, idx) => (
              <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {m.role === 'support' ? (
                  <div className="max-w-[90%] rounded-2xl px-4 py-3 text-sm bg-emerald-950/90 text-emerald-100 border border-emerald-500/50 space-y-2">
                    <p>{m.text}</p>
                    <a
                      href="mailto:koraclesupport@gmail.com?subject=K-Oracle%20Support%20%2F%20Billing%20Inquiry"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 text-black font-black text-xs hover:bg-emerald-400 transition-colors"
                    >
                      <Mail size={14} /> Contact Human Support (koraclesupport@gmail.com)
                    </a>
                  </div>
                ) : (
                  <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    m.role === 'user'
                      ? isHanji
                        ? 'bg-[#1D1A16] text-[#FAF4E8] font-bold rounded-br-none'
                        : 'bg-yellow-500 text-black font-bold rounded-br-none'
                      : isHanji
                      ? 'bg-white text-[#2A241E] border border-[#DFD2B8] rounded-bl-none'
                      : 'bg-zinc-800/90 text-zinc-200 border border-yellow-500/20 rounded-bl-none'
                  }`}>
                    {m.text}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 mb-3">
            {[
              isKo ? '2027년 최고 재물운 타이밍은?' : 'Best month for wealth & career move?',
              isKo ? '나의 연애/도화살이 가장 강한 시기는?' : 'When does my Peach Blossom love luck peak?',
              isKo ? '내 일간(Day Master)의 핵심 개운법은?' : 'How do I activate my Day Master luck?',
            ].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setOracleInput(preset)}
                className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                  isHanji
                    ? 'bg-[#FAF4E8] hover:bg-[#EFE5D1] text-[#B42C25] border-[#DFD2B8]'
                    : 'bg-zinc-800 hover:bg-zinc-700 text-yellow-300 border-yellow-500/20'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>

          <form onSubmit={handleOracleAsk} className="flex gap-2">
            <input
              type="text"
              value={oracleInput}
              onChange={(e) => setOracleInput(e.target.value)}
              placeholder={isKo ? '사주 마스터에게 추가 질문을 입력하세요...' : 'Ask the Saju Master (e.g. Career change in 2027?)...'}
              className={`flex-1 border rounded-xl px-4 py-3 text-sm focus:outline-none ${
                isHanji
                  ? 'bg-[#FAF6EE] border-[#D8C9AB] text-[#1D1A16] focus:border-[#B42C25]'
                  : 'bg-zinc-900 border-zinc-700 text-white focus:border-yellow-500'
              }`}
            />
            <button
              type="submit"
              className={`px-5 py-3 font-black rounded-xl flex items-center gap-2 text-sm transition-colors ${
                isHanji
                  ? 'bg-[#B42C25] hover:bg-[#96221C] text-white'
                  : 'bg-yellow-500 hover:bg-yellow-400 text-black'
              }`}
            >
              <Send size={16} /> {isKo ? '질문' : 'Ask'}
            </button>
          </form>
        </section>

        <button
          onClick={async () => {
            try {
              const res = await fetch('/api/download-pdf', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  type: "saju",
                  lang,
                  plan,
                  data: {
                    content: aiReport,
                    karma: karmaReport || localStorage.getItem("aiKarma"),
                    dob: userDobDisplay,
                    archetype: reportData?.archetype,
                    poeticHook: reportData?.poeticHook,
                    elementalBalance: reportData?.elementalBalance,
                    sajuChart: reportData?.sajuChart,
                  },
                }),
              });
              if (!res.ok) {
                throw new Error(`PDF export failed (${res.status})`);
              }
              const blob = await res.blob();
              const url = window.URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'K_Oracle_Saju_Report.pdf';
              a.click();
              window.URL.revokeObjectURL(url);
            } catch (err) {
              console.error('Saju PDF download error:', err);
              alert(lang === 'ko' ? 'PDF 생성 중 일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.' : 'Temporary error generating your PDF. Please try again in a moment.');
            }
          }}
          disabled={isGenerating || error}
          className={`w-full py-5 rounded-2xl font-black text-lg flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 transition-colors disabled:opacity-50 ${
            isHanji
              ? 'bg-[#1D1A16] text-[#FAF4E8] hover:bg-black shadow-xl'
              : 'bg-zinc-100 text-zinc-900 hover:bg-white shadow-[0_0_30px_rgba(255,255,255,0.2)]'
          }`}
        >
          <Download size={22} className="mb-1 sm:mb-0" />
          <span className="text-center leading-tight">Download Premium PDF Masterplan</span>
        </button>
      </div>
    </div>
  );
}
