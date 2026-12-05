"use client";

import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Lock, Sparkles, TrendingUp, HeartPulse, Activity, Download, Flame,
  MessageSquare, Send, Palette, Compass, Sun, Moon, CalendarClock, Mail
} from 'lucide-react';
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

const ELEMENT_BEAUTY_PRESCRIPTION = {
  Wood: {
    lacking: 'Fire & Water Balance',
    luckyColor: 'Coral Peach & Dewy Rose',
    hex: '#FF7F50',
    shade: 'Rom&nd Juicy Lasting Tint #09 Litchi Coral',
    reason: 'Your Wood Day Master thrives when warmed by Fire energy—wearing coral-peach and rose lip/blush tones activates your expression star (식상) and attracts career & romantic benefactors.',
  },
  Fire: {
    lacking: 'Earth & Metal Grounding',
    luckyColor: 'Nude Fig & Champagne Gold',
    hex: '#D2B48C',
    shade: 'Dasique Shadow Palette #03 Nude Potion',
    reason: 'Your radiant Fire Day Master channels wealth and stability through soft Earth and Champagne-Gold shimmer, preventing burnout while magnetizing high-value opportunities.',
  },
  Earth: {
    lacking: 'Metal & Wood Vitality',
    luckyColor: 'Mauve Berry & Icy Lavender',
    hex: '#E0B0FF',
    shade: 'Rom&nd Juicy Lasting Tint #25 Bare Grape',
    reason: 'Your grounded Earth Day Master unlocks hidden charm and financial liquidity when paired with crisp Metal/Cool Mauve tones and luminous glass-skin highlights.',
  },
  Metal: {
    lacking: 'Water & Fire Radiance',
    luckyColor: 'Velvet Crimson & Plum Berry',
    hex: '#DC143C',
    shade: 'Clio Dewy Syrup Tint #04 Plum Noir',
    reason: 'Your sharp Metal Day Master commands authority; adding a touch of deep crimson or berry-water gloss softens harsh edges and triggers your Peach Blossom (도화살) attraction.',
  },
  Water: {
    lacking: 'Wood & Fire Warmth',
    luckyColor: 'Apricot Milk Tea & Warm Rose',
    hex: '#F4A460',
    shade: 'Etude Fixing Tint #04 Ginger Milk Tea',
    reason: 'Your deep Water Day Master flows effortlessly toward wealth when anchored by warm apricot, rose-coral, and golden-hour cheek tones.',
  },
};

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

  // Joseon Editorial Dual-Theme Toggle ('dark' Night Ink vs 'hanji' Warm Hanji Paper)
  const [paperTheme, setPaperTheme] = useState('dark');
  const [selectedDaewoonIdx, setSelectedDaewoonIdx] = useState(1);
  const [persona, setPersona] = useState(() =>
    typeof window !== 'undefined' ? localStorage.getItem('oraclePersona') || 'royal' : 'royal'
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
  const displayYear = plan === 'compatibility' ? 'Cosmic Chemistry' : plan === 'fullyear' ? '2027' : plan === 'bundle' ? '2026-2027' : '2026';
  const isCompatibility = plan === "compatibility";

  const fetchReport = async (overridePersona) => {
    setIsGenerating(true);
    const activePersona = overridePersona || persona;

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

    const cacheKey = `saju_v3_${plan}_${userDob}_${userName}_${idolName}_${lang}_${activePersona}_${useTrueSolarTime}_${useYajasi}`;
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
          const newEntry = {
            type: 'saju',
            plan,
            dob: userDob,
            name: userName,
            idolName,
            lang,
            date: new Date().toISOString().split('T')[0],
            cacheKey,
          };
          history = history.filter((h) => h.cacheKey !== newEntry.cacheKey);
          history.unshift(newEntry);
          if (history.length > 5) history = history.slice(0, 5);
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

  // Auto-select current age Daewoon cycle when report loads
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

    // Human CS Escalation Guard (benchmarked from /v33/ Prompt 6)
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
  const daewoonList = reportData?.sajuChart?.daewoon || [];
  const activeDaewoon = daewoonList[selectedDaewoonIdx] || daewoonList[0];

  return (
    <div
      id="premium-report"
      className={`w-full max-w-5xl mx-auto mt-20 relative animate-in fade-in slide-in-from-bottom-10 duration-1000 rounded-[3rem] overflow-hidden text-left transition-colors duration-500 ${
        isHanji
          ? 'border-2 border-[#D4C3A3] bg-[#FAF4E8] text-[#1D1A16] shadow-[0_20px_80px_rgba(180,44,37,0.12)]'
          : 'border border-zinc-400/30 bg-gradient-to-b from-zinc-900 to-black text-white shadow-[0_0_100px_rgba(234,179,8,0.1)]'
      }`}
    >
      {/* VIP Header Banner + Night Ink / Hanji Editorial Theme Toggle */}
      <div
        className={`py-5 px-6 sm:px-8 flex flex-col lg:flex-row items-center justify-between gap-4 ${
          isHanji
            ? 'bg-[#1D1A16] text-[#FAF4E8] border-b-4 border-[#B42C25]'
            : 'bg-gradient-to-r from-zinc-700 via-zinc-300 to-zinc-700 text-black'
        }`}
      >
        <div className="flex items-center gap-3 font-black text-lg sm:text-xl tracking-tighter">
          <Lock size={20} className={isHanji ? 'text-[#E5A93C]' : ''} />
          CONFIDENTIAL DESTINY REPORT ({displayYear.toUpperCase()})
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {/* Theme Switcher: Night Ink vs Joseon Hanji Editorial */}
          <div className={`inline-flex rounded-full p-1 border ${isHanji ? 'bg-zinc-900 border-zinc-700' : 'bg-black/80 border-black/20'}`}>
            <button
              type="button"
              onClick={() => setPaperTheme('dark')}
              className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all ${
                !isHanji ? 'bg-yellow-400 text-black' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Moon size={12} /> Night Ink
            </button>
            <button
              type="button"
              onClick={() => setPaperTheme('hanji')}
              className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all ${
                isHanji ? 'bg-[#FAF4E8] text-[#B42C25]' : 'text-zinc-300 hover:text-white'
              }`}
            >
              <Sun size={12} /> Hanji 서원
            </button>
          </div>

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
            className={`text-xs font-bold px-3 py-1.5 rounded-full border outline-none cursor-pointer ${
              isHanji
                ? 'bg-zinc-900 text-[#FAF4E8] border-[#E5A93C]/50'
                : 'bg-black/85 text-yellow-300 border-black/30'
            }`}
          >
            <option value="royal">👑 Royal Joseon Voice</option>
            <option value="cheongdam">🔮 Cheongdam Mystic Voice</option>
            <option value="genz">⚡ Gen-Z Bestie Voice</option>
          </select>
        </div>
      </div>

      <div className="p-6 sm:p-8 md:p-12 space-y-14">
        {/* Exact 4 Pillars Manseryeok Chart Badge (with True Solar Time & Yajasi verification badge) */}
        {!isGenerating && reportData?.sajuChart && (
          <section
            className={`rounded-3xl p-6 sm:p-8 shadow-xl border ${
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
                    {isKo ? '정밀 사주팔자 원국 (Four Pillars of Destiny)' : 'Exact Four Pillars Manseryeok Chart'}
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
                { label: isKo ? '시주 (Hour Pillar)' : 'Hour Pillar', val: reportData.sajuChart.hourPillar, hanja: reportData.sajuChart.raw?.time },
                { label: isKo ? '일주 (Day / Self)' : 'Day Pillar (Self)', val: reportData.sajuChart.dayPillar, hanja: reportData.sajuChart.raw?.day, highlight: true },
                { label: isKo ? '월주 (Month Pillar)' : 'Month Pillar', val: reportData.sajuChart.monthPillar, hanja: reportData.sajuChart.raw?.month },
                { label: isKo ? '연주 (Year Pillar)' : 'Year Pillar', val: reportData.sajuChart.yearPillar, hanja: reportData.sajuChart.raw?.year },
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
          </section>
        )}

        {/* NEW BENCHMARKED FEATURE (/v23/ Stage 8): Interactive Clickable 10-Year Daewoon (대운) Timeline */}
        {!isGenerating && daewoonList.length > 0 && (
          <section
            className={`rounded-3xl p-6 sm:p-8 border ${
              isHanji ? 'bg-white border-[#DFD2B8]' : 'bg-zinc-900/60 border-violet-500/30'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
              <div className="flex items-center gap-2.5">
                <CalendarClock className={isHanji ? 'text-[#B42C25]' : 'text-violet-400'} size={24} />
                <div>
                  <h3 className={`text-xl font-black ${isHanji ? 'text-[#1D1A16]' : 'text-white'}`}>
                    {isKo ? '10년 대운(大運) 생애 타임라인' : 'Interactive 10-Year Daewoon (大運) Life Chapters'}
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
                <p className={`text-sm sm:text-base leading-relaxed mb-3 ${isHanji ? 'text-[#3A332B]' : 'text-zinc-300'}`}>
                  {activeDaewoon.summary}
                </p>
                <div className={`text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl border ${isHanji ? 'bg-white border-[#DFD2B8] text-[#B42C25]' : 'bg-violet-950/40 border-violet-500/30 text-violet-200'}`}>
                  🎯 Strategic Action: {activeDaewoon.action}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Element Progress Bars & Poetic Quote */}
        {!isGenerating && !isCompatibility && reportData?.elementalBalance && (
          <section className="mb-12 flex flex-col items-center text-center">
            <h2 className={`text-3xl md:text-4xl font-serif italic mb-4 font-bold ${isHanji ? 'text-[#B42C25]' : 'text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 to-yellow-600'}`}>
              &ldquo;{reportData.archetype}&rdquo;
            </h2>
            <p className={`text-lg md:text-xl font-light italic mb-10 max-w-2xl leading-relaxed ${isHanji ? 'text-[#4A4036]' : 'text-zinc-300'}`}>
              {reportData.poeticHook}
            </p>

            <div className={`w-full max-w-md p-8 rounded-[2rem] border shadow-xl space-y-5 ${isHanji ? 'bg-white border-[#DFD2B8]' : 'bg-zinc-900/80 border-white/5'}`}>
              <h3 className={`text-xs font-bold uppercase tracking-[0.2em] text-left mb-6 border-b pb-4 ${isHanji ? 'text-[#7A6F61] border-[#E8DEC8]' : 'text-zinc-500 border-white/5'}`}>Elemental Blueprint</h3>
              {[
                { name: 'Wood', value: reportData.elementalBalance.Wood, color: 'bg-emerald-500' },
                { name: 'Fire', value: reportData.elementalBalance.Fire, color: 'bg-red-500' },
                { name: 'Earth', value: reportData.elementalBalance.Earth, color: 'bg-amber-500' },
                { name: 'Metal', value: reportData.elementalBalance.Metal, color: isHanji ? 'bg-zinc-500' : 'bg-zinc-300' },
                { name: 'Water', value: reportData.elementalBalance.Water, color: 'bg-blue-500' },
              ].map((el) => (
                <div key={el.name} className="flex items-center gap-4">
                  <div className={`w-16 text-left text-xs font-bold uppercase tracking-wider ${isHanji ? 'text-[#5A5045]' : 'text-zinc-400'}`}>{el.name}</div>
                  <div className={`flex-1 h-2 rounded-full overflow-hidden relative ${isHanji ? 'bg-[#EFE7D8]' : 'bg-black'}`}>
                    <div
                      className={`absolute top-0 left-0 h-full ${el.color} transition-all duration-1000 ease-out rounded-full`}
                      style={{ width: `${el.value}%` }}
                    />
                  </div>
                  <div className={`w-12 text-right text-xs font-mono ${isHanji ? 'text-[#5A5045]' : 'text-zinc-400'}`}>{el.value}%</div>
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

            <HolographicTalismanCard
              element={userElem}
              talisman={getPersonalTalisman(
                typeof window !== 'undefined' ? localStorage.getItem("userName") || "" : "",
                typeof window !== 'undefined' ? localStorage.getItem("userDob") || "" : ""
              )}
              userName={typeof window !== 'undefined' ? localStorage.getItem("userName") || "VIP CLIENT" : "VIP CLIENT"}
              userDayMaster={reportData?.sajuChart?.dayMaster || `${userElem} Day Master`}
              score={98}
              isLegendary={true}
              editionLabel="K-ORACLE // 2027 VIP MASTER"
              size="large"
            />
            <p className={`text-sm mt-5 text-center max-w-md px-4 ${isHanji ? 'text-[#6E6254]' : 'text-zinc-500'}`}>
              Tap the amulet to flip to your Secret Royal Manseryeok Decree, or toggle 360° Slow Spin mode.
            </p>
          </section>
        )}

        {/* Section 1: Core Analysis */}
        <section>
          <h3 className={`text-2xl sm:text-3xl font-black tracking-tight flex items-center gap-3 mb-6 ${isHanji ? 'text-[#1D1A16]' : 'text-white'}`}>
            <Flame className={isHanji ? 'text-[#B42C25]' : 'text-yellow-400'} size={32} /> The Grand Narrative of {displayYear}
          </h3>
          <div
            className={`p-6 sm:p-8 md:p-10 rounded-3xl border leading-relaxed text-base sm:text-lg ${
              isHanji
                ? 'bg-white border-[#DFD2B8] text-[#2A241E]'
                : 'bg-zinc-900/50 border-white/10 text-zinc-300'
            }`}
          >
            {isGenerating ? (
              <CosmicLoader isBeauty={false} lang={lang} />
            ) : (
              <div className={`prose max-w-none prose-headings:font-black prose-headings:mt-8 prose-headings:mb-3 prose-p:leading-relaxed ${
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

        {/* Section 2: Hidden Karma, Wealth & Love Matrix */}
        {!isGenerating && (karmaReport || (typeof window !== 'undefined' && localStorage.getItem("aiKarma"))) && (
          <section className={`p-6 sm:p-8 md:p-10 rounded-3xl border ${isHanji ? 'bg-white border-[#DFD2B8]' : 'bg-zinc-900/50 border-pink-500/30'}`}>
            <h3 className={`text-2xl sm:text-3xl font-black tracking-tight flex items-center gap-3 mb-6 ${isHanji ? 'text-[#1D1A16]' : 'text-white'}`}>
              <HeartPulse className={isHanji ? 'text-[#B42C25]' : 'text-pink-500'} size={32} />
              {isCompatibility
                ? (isKo ? '2. 전생의 인연 & 카르마 매트릭스' : '2. Past Life Connection & Karmic Destiny')
                : (isKo ? '2. 히든 카르마 & 재물·연애 심층 매트릭스' : '2. Hidden Karma, Wealth & Love Matrix')}
            </h3>
            <div className={`prose max-w-none prose-headings:font-black prose-headings:mt-8 prose-headings:mb-3 prose-p:leading-relaxed ${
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
              <Activity className={isHanji ? 'text-[#B42C25]' : 'text-blue-400'} size={32} /> {displayYear} Energy Flow (Heatmap)
            </h3>
            <div className={`p-6 sm:p-8 rounded-3xl border ${isHanji ? 'bg-white border-[#DFD2B8]' : 'bg-zinc-800/30 border-zinc-700/50'}`}>
              <div className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-4 mb-6">
                {(() => {
                  let hash = 0;
                  const dob = (typeof window !== 'undefined' ? localStorage.getItem('userDob') : null) || '1995-10-15';
                  for (let i = 0; i < dob.length; i++) hash = dob.charCodeAt(i) + ((hash << 5) - hash);
                  let seed = Math.abs(hash);
                  let monthsData = [];
                  if (plan === 'q4') {
                    const mNames = isKo ? ['10월', '11월', '12월'] : ['Oct', 'Nov', 'Dec'];
                    monthsData = mNames.map((m, i) => ({ m, y: 2026, idx: i + 9 }));
                  } else if (plan === 'bundle') {
                    const m26Names = isKo ? ['26년 10월', '11월', '12월'] : ['Oct 26', 'Nov 26', 'Dec 26'];
                    const m27Names = isKo ? ['27년 1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'] : ['Jan 27', 'Feb 27', 'Mar 27', 'Apr 27', 'May 27', 'Jun 27', 'Jul 27', 'Aug 27', 'Sep 27', 'Oct 27', 'Nov 27', 'Dec 27'];
                    monthsData = [...m26Names.map((m, i) => ({ m, y: 2026, idx: i + 9 })), ...m27Names.map((m, i) => ({ m, y: 2027, idx: i }))];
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

        {/* 1:1 VIP Saju Master Follow-Up Q&A with Human CS Safety Routing */}
        <section className={`p-6 sm:p-8 rounded-3xl border shadow-2xl ${isHanji ? 'bg-white border-[#DFD2B8]' : 'bg-gradient-to-b from-zinc-900 to-black border-yellow-500/30'}`}>
          <div className="flex items-center gap-3 mb-4">
            <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${isHanji ? 'bg-[#B42C25]/10 border-[#B42C25]/30' : 'bg-yellow-500/20 border-yellow-500/40'}`}>
              <MessageSquare className={isHanji ? 'text-[#B42C25]' : 'text-yellow-400'} size={20} />
            </div>
            <div>
              <h3 className={`text-xl font-black ${isHanji ? 'text-[#1D1A16]' : 'text-white'}`}>
                {isKo ? '1:1 VIP 사주 마스터 심층 문답' : '1:1 VIP Saju Master Follow-Up Consultation'}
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
                  dob: localStorage.getItem("userDob") || "1995-10-15",
                  archetype: reportData?.archetype,
                  poeticHook: reportData?.poeticHook,
                  elementalBalance: reportData?.elementalBalance,
                  sajuChart: reportData?.sajuChart,
                },
              }),
            });
            const blob = await res.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'K_Oracle_Saju_Report.pdf';
            a.click();
            window.URL.revokeObjectURL(url);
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
