"use client";

import { t } from '../../locales/i18n';
import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Shirt, Scissors, ShoppingBag, Download, Star, Sparkles, Check, X,
  AlertCircle, MessageSquare, Send, Palette, Sun, Moon, Type, Volume2,
  VolumeX, CheckSquare, Square, Image as ImageIcon, Share2, BookOpen
} from 'lucide-react';
import { toPng } from 'html-to-image';
import CosmicLoader from '../ui/CosmicLoader';

const FALLBACK_EXTRAS = {
  wardrobe: {
    dos: [
      'Structured tailoring and high-clarity fabrics near the collar line',
      'Signature seasonal accent tones that harmonize with your natural melanin contrast',
      'Clean metallic hardware aligned with your cool/warm skin undertone',
    ],
    donts: [
      'Muddy, overly desaturated tones that drain facial luminosity',
      'Harsh contrasting shades that create dark shadows under the eyes',
      'Clashing metallic finishes right next to your jawline',
    ],
  },
  hair: {
    targetShade: 'Cheongdam Signature Gloss Ash / Espresso',
    bleachLevel: 'Level 5-7 (Customized Undertone Balance)',
    tonerFormula: '6.11 Cool Ash + Pearl Gloss Veil (10 Vol)',
  },
  moodScores: [82, 88, 92, 74, 86],
};

const BEAUTY_SEVEN_DAY_ROUTINE = [
  { day: 1, icon: '🧴', en: 'Swap heavy matte primer for sheer undertone-matched tone-up base', ko: '탁한 베이스 대신 피부 톤에 맞는 맑은 톤업 글래스 베이스로 교체', whyEn: 'Prevents midday gray oxidation and doubles natural cheek glow.', whyKo: '오후 다크닝을 막고 본연의 피부 투명도를 2배 끌어올립니다.' },
  { day: 2, icon: '💄', en: 'Test your 2-step Cheongdam blurred gradient lip combo', ko: '청담 2-스텝 오버립 베이스 + 포인트 틴트 그라데이션 적용', whyEn: 'Harmonizes lip contrast directly with your seasonal melanin depth.', whyKo: '입술 대비감을 계절 톤에 맞춰 얼굴 윤곽을 즉각 정돈합니다.' },
  { day: 3, icon: '💍', en: 'Audit jewelry near your collarbone (keep only your winning metal)', ko: '얼굴 가까이 닿는 귀걸이·목걸이 금속 톤(실버/골드) 정리하기', whyEn: 'The right metallic reflection instantly erases under-eye shadows.', whyKo: '맞는 금속 반사광만 착용해도 다크서클과 칙칙함이 사라집니다.' },
  { day: 4, icon: '👚', en: 'Pull 3 "Best Palette" tops to the front of your closet', ko: '옷장 맨 앞에 나의 베스트 컬러 상의 3벌 전면 배치하기', whyEn: 'Upper-body color governs 80% of camera & first-impression radiance.', whyKo: '상의 컬러가 첫인상과 사진 발색의 80%를 결정합니다.' },
  { day: 5, icon: '👁️', en: 'Soften brow shade to match your exact undertone temperature', ko: '눈썹 컬러를 피부 온도감(애쉬/웜 브라운)에 맞춰 부드럽게 정돈', whyEn: 'Instantly lifts the eye area without adding heavy eyeliner.', whyKo: '진한 아이라인 없이도 이목구비가 또렷하고 세련되게 살아납니다.' },
  { day: 6, icon: '💇', en: 'Save your Salon Hair Formula Card before your next dye visit', ko: '다음 미용실 방문용 헤어 염색·토너 포뮬러 카드 폰에 저장하기', whyEn: 'Guarantees zero unwanted brassiness or harsh root contrast.', whyKo: '붉은기·노란기 실패 없이 청담 샵 퀄리티 염색을 그대로 재현합니다.' },
  { day: 7, icon: '📸', en: 'Take a natural window-light selfie wearing your top Best Shade', ko: '베스트 컬러 상의 + 추천 립 착용 후 자연광 셀카 기록 남기기', whyEn: 'Locks in your visual benchmark for effortless future shopping.', whyKo: '나만의 인생 톤 기준을 완성해 앞으로의 쇼핑 실패를 0%로 줄입니다.' },
];

const MOOD_LABELS = [
  { key: 'lovely', en: 'Lovely', ko: '러블리' },
  { key: 'chic', en: 'Chic', ko: '시크' },
  { key: 'elegant', en: 'Elegant', ko: '우아함' },
  { key: 'natural', en: 'Natural', ko: '내추럴' },
  { key: 'glamorous', en: 'Glamorous', ko: '글래머러스' },
];

export default function BeautyDeepDiveReport({ lang = "en" }) {
  const isKo = lang === 'ko';
  const [userPalette, setUserPalette] = useState([]);
  const [userTone, setUserTone] = useState("Winter Cool Clear");
  const [isGenerating, setIsGenerating] = useState(true);
  const [reportData, setReportData] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  // Cheongdam Atelier 2.0 UX Controls: Ivory Magazine vs Midnight Glam + Aa+ Large Text + Voice Greeting + 7-Day Checks + Card Save
  const [editorialTheme, setEditorialTheme] = useState('ivory');
  const [largeText, setLargeText] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const audioRef = useRef(null);
  const [isSavingCard, setIsSavingCard] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [completedDays, setCompletedDays] = useState([]);

  // VIP Stylist Concierge Chat State
  const [chatMessages, setChatMessages] = useState([
    {
      role: 'stylist',
      text: isKo
        ? '안녕하세요, VIP 고객님! 청담 퍼스널컬러 수석 디렉터 소라입니다. 분석된 리포트를 바탕으로 립 제품 추천, 염색 컬러, 코디 조합 등 궁금한 점을 편하게 물어보세요. (결제·환불 문의는 사람 담당자에게 즉시 연결됩니다.)'
        : 'Welcome to the Cheongdam VIP Styling Lounge! I am Director Sora. Ask me anything about your 12-season makeup shades, salon hair formula, jewelry metals, or outfit combinations.',
    },
  ]);
  const [chatInput, setChatInput] = useState('');

  useEffect(() => {
    try {
      const stored = localStorage.getItem('k_vibe_user_palette');
      if (stored) setUserPalette(JSON.parse(stored));
      const savedTone = localStorage.getItem('userPersonalColor');
      if (savedTone) setUserTone(savedTone);
      const savedChecks = JSON.parse(localStorage.getItem('kOracleBeauty7DayChecks') || '[]');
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

  const toggleGlowDay = (dayNum) => {
    const updated = completedDays.includes(dayNum)
      ? completedDays.filter((d) => d !== dayNum)
      : [...completedDays, dayNum];
    setCompletedDays(updated);
    try {
      localStorage.setItem('kOracleBeauty7DayChecks', JSON.stringify(updated));
    } catch {}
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

    const src = isKo ? '/audio/beauty-sora-ko.wav?v=2' : '/audio/beauty-sora-en.wav?v=2';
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
          const text = isKo
            ? `안녕하세요, 청담 수석 디렉터 소라입니다. 당신의 ${userTone} 퍼스널컬러에 완벽히 맞춘 9색 팔레트와 살롱 헤어 포뮬러를 준비했습니다.`
            : `Welcome to Cheongdam Atelier. I am Director Sora. Your bespoke ${userTone} nine-pan palette, makeup blueprint, and salon hair formula are ready.`;
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(text);
          utter.lang = isKo ? 'ko-KR' : 'en-US';
          utter.rate = 0.98;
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

  const fetchReport = async () => {
    setIsGenerating(true);
    const tone = (typeof window !== "undefined" ? localStorage.getItem("userPersonalColor") : null) || "Winter Cool Clear";
    setUserTone(tone);
    const cacheKey = `beauty_v3_${lang}_${tone}`;
    const cached = typeof window !== "undefined" ? localStorage.getItem(cacheKey) : null;

    if (cached && cached !== "undefined") {
      try {
        const data = JSON.parse(cached);
        if (data && data.reportText) {
          setErrorMsg("");
          setReportData({
            ...FALLBACK_EXTRAS,
            ...data,
            wardrobe: data.wardrobe || FALLBACK_EXTRAS.wardrobe,
            hair: data.hair || FALLBACK_EXTRAS.hair,
            moodScores: Array.isArray(data.moodScores) && data.moodScores.length >= 5 ? data.moodScores : FALLBACK_EXTRAS.moodScores,
          });
          setIsGenerating(false);
          return;
        }
      } catch (e) {}
    }

    try {
      const res = await fetch('/api/generate-beauty', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tone, lang }),
      });
      const json = await res.json();
      const payload = json.data || json;

      if (json.success && payload && payload.reportText) {
        const normalized = {
          ...FALLBACK_EXTRAS,
          ...payload,
          wardrobe: payload.wardrobe || FALLBACK_EXTRAS.wardrobe,
          hair: payload.hair || FALLBACK_EXTRAS.hair,
          moodScores: Array.isArray(payload.moodScores) && payload.moodScores.length >= 5 ? payload.moodScores : FALLBACK_EXTRAS.moodScores,
        };
        setReportData(normalized);
        localStorage.setItem(cacheKey, JSON.stringify(normalized));

        try {
          const historyStr = localStorage.getItem('kOracleHistory') || '[]';
          let history = JSON.parse(historyStr);
          const orderId = localStorage.getItem('kOracleOrderId') || `KO-${Date.now().toString(36).toUpperCase()}`;
          localStorage.setItem('kOracleOrderId', orderId);
          const newEntry = {
            type: 'beauty',
            orderId,
            lang,
            tone,
            dob: localStorage.getItem("userDob") || '',
            name: `${tone} Beauty Masterplan`,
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
        if (json.isRateLimit) {
          setErrorMsg(isKo ? "우주의 에너지가 폭주하고 있습니다! 1분 뒤에 아래 버튼을 눌러 다시 시도해주세요." : "The cosmos is overwhelmed! Please wait 1 minute and try again below.");
        } else {
          setErrorMsg("Report generation failed. Please try again.");
        }
      }
    } catch (err) {
      console.error("Failed to fetch beauty report", err);
      setErrorMsg("Network error. Please check your connection.");
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [lang]);

  const handleStylistAsk = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const q = chatInput.trim();
    setChatMessages((prev) => [...prev, { role: 'user', text: q }]);
    setChatInput('');

    const qLower = q.toLowerCase();
    const isWarm = userTone.toUpperCase().includes('WARM') || userTone.toUpperCase().includes('SPRING') || userTone.toUpperCase().includes('AUTUMN');
    let answer = '';

    // Human CS Escalation Safety Guard
    const CS_ESCALATION_REGEX = /(refund|cancel|billing|payment|charged|receipt|invoice|gumroad|support|human|error|bug|broken|환불|결제|취소|영수증|오류|에러|고객센터|상담원)/i;
    if (CS_ESCALATION_REGEX.test(q)) {
      answer = isKo
        ? '결제, 환불, 취소 및 기술 오류 문의는 AI가 아닌 K-Oracle 전담 운영팀이 직접 처리합니다. 이메일(koraclesupport@gmail.com)로 결제 영수증과 함께 연락주시면 영업일 기준 24시간 내에 신속히 안내해 드립니다.'
        : 'Billing, refund, cancellation, and technical error requests are handled directly by our human support team — never by AI. Please email koraclesupport@gmail.com with your Gumroad receipt and our team will assist you within 24 business hours.';
    } else if (qLower.includes('lip') || qLower.includes('틴트') || qLower.includes('립')) {
      answer = isWarm
        ? `For your ${userTone} profile, avoid blue-based fuchsias. Layer a sheer peach-beige base across the lip line and tap a glazed coral-fig or terracotta-rose tint (like Rom&nd Juicy Lasting Tint #09 Litchi Coral or #23 Nucadamia) at the inner center.`
        : `For your ${userTone} profile, avoid orange or warm brick shades. Apply a cool mauve-rose blur base and layer a high-gloss berry or plum tint (like Rom&nd #25 Bare Grape or Clio #04 Plum Noir) in the center for instant skin brightening.`;
    } else if (qLower.includes('hair') || qLower.includes('염색') || qLower.includes('머리')) {
      answer = `Your optimal salon formula is "${reportData?.hair?.targetShade || FALLBACK_EXTRAS.hair.targetShade}" at ${reportData?.hair?.bleachLevel || FALLBACK_EXTRAS.hair.bleachLevel} using ${reportData?.hair?.tonerFormula || FALLBACK_EXTRAS.hair.tonerFormula}. Ask your stylist to keep root warmth aligned with your undertone so your jawline looks sharper.`;
    } else if (qLower.includes('gold') || qLower.includes('silver') || qLower.includes('주얼리') || qLower.includes('악세사리') || qLower.includes('jewelry')) {
      answer = isWarm
        ? `14K/18K Champagne Gold, Warm Rose Gold, and creamy pearl hardware harmonize best with your ${userTone} skin luminosity. Avoid icy chrome silver near your face.`
        : `925 Sterling Silver, Platinum, White Gold, and icy crystal accents immediately sharpen and brighten your ${userTone} complexion. Keep yellow gold away from your collarbones.`;
    } else {
      answer = isWarm
        ? `As a ${userTone} muse, your key Cheongdam secret is warm luminance and golden harmony. Anchor your daily look with warm ivory, camel, or peach-coral tones near the face, and finish with a dewy apricot-rose cheek glow.`
        : `As a ${userTone} muse, your key Cheongdam secret is crisp clarity and cool-toned contrast. Anchor your look with optic white, cool lavender, charcoal, or icy berry accents near the face, and keep your base semi-glow with zero yellow oxidation.`;
    }

    setTimeout(() => {
      setChatMessages((prev) => [...prev, { role: 'stylist', text: answer }]);
    }, 450);
  };

  if (isGenerating || !reportData) {
    return (
      <div className="w-full bg-[#0a0a0a] rounded-[2rem] border border-pink-500/30 shadow-[0_0_100px_rgba(236,72,153,0.1)] overflow-hidden">
        {!errorMsg ? (
          <CosmicLoader isBeauty={true} lang={lang} />
        ) : (
          <div className="flex flex-col items-center justify-center mx-auto gap-6 max-w-md text-center px-4 py-20">
            <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mb-2 text-red-500">
              <AlertCircle size={32} />
            </div>
            <p className="text-xl font-bold text-zinc-300">{errorMsg}</p>
            <button onClick={fetchReport} className="px-8 py-4 bg-pink-500 text-white font-bold rounded-xl hover:bg-pink-600 transition-colors shadow-[0_0_20px_rgba(236,72,153,0.4)]">
              Retry Generation (Already Paid)
            </button>
          </div>
        )}
      </div>
    );
  }

  const extractedHexes = [...(reportData.reportText || '').matchAll(/\[HEX:\s*(#[0-9A-Fa-f]{6})\]/g)].map((m) => m[1]);
  const activeSwatches = userPalette.length > 0
    ? userPalette.slice(0, 9)
    : extractedHexes.length > 0
    ? extractedHexes.slice(0, 9).map((hex, i) => ({ hex, name: `Shade ${i + 1}` }))
    : [
        { hex: '#E6E6FA', name: 'Icy Lavender' },
        { hex: '#F5F5F5', name: 'Optic White' },
        { hex: '#0F52BA', name: 'Royal Sapphire' },
        { hex: '#DC143C', name: 'Velvet Crimson' },
        { hex: '#4B0082', name: 'Deep Indigo' },
        { hex: '#C71585', name: 'Berry Plum' },
        { hex: '#50C878', name: 'Cool Emerald' },
        { hex: '#191970', name: 'Midnight Navy' },
        { hex: '#111111', name: 'Obsidian Black' },
      ];

  const cleanedReportText = (reportData.reportText || 'Styling report is ready.')
    .replace(/\[MOOD_SCORES:[^\]]+\]/gi, '')
    .replace(/\[CATEGORY:\s*(.*?)\]/gi, '\n### ✨ $1\n')
    .replace(/\[HEX:\s*(#[0-9A-Fa-f]{6})\]/gi, '`$1`');

  const wardrobeDos = reportData.wardrobe?.dos || FALLBACK_EXTRAS.wardrobe.dos;
  const wardrobeDonts = reportData.wardrobe?.donts || FALLBACK_EXTRAS.wardrobe.donts;
  const hairInfo = reportData.hair || FALLBACK_EXTRAS.hair;
  const moodScores = reportData.moodScores || FALLBACK_EXTRAS.moodScores;
  const isIvory = editorialTheme === 'ivory';
  const proseSizeClass = largeText ? 'prose-lg sm:prose-xl leading-loose' : 'prose-base sm:prose-lg leading-relaxed';

  const handleSaveSalonCard = async () => {
    const el = document.getElementById('cheongdam-salon-card');
    if (!el) return;
    setIsSavingCard(true);
    try {
      const dataUrl = await toPng(el, { cacheBust: true, pixelRatio: 1, backgroundColor: '#FBF8F3' });
      const blob = await (await fetch(dataUrl)).blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `k-oracle-cheongdam-${userTone.toLowerCase().replace(/\s+/g, '-')}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      console.error('Salon card save error:', err);
      alert('Failed to save card. Try again.');
    } finally {
      setIsSavingCard(false);
    }
  };

  return (
    <div
      className={`w-full rounded-[2.5rem] overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-1000 text-left transition-colors duration-500 ${
        isIvory
          ? 'bg-[#FBF8F3] text-[#1E1A1D] border-2 border-[#E4D5D0] shadow-[0_24px_90px_rgba(157,23,77,0.12)]'
          : 'bg-[#0a0a0c] text-white border border-pink-500/25 shadow-2xl'
      }`}
    >
      {/* Top Rose-Gold & Celadon Couture Ribbon */}
      <div className="h-2 w-full bg-gradient-to-r from-[#2E6F64] via-[#C88EA7] to-[#9D174D]" />

      {/* Utility Bar: Ivory Magazine vs Midnight Glam + Aa+ + Voice Greeting */}
      <div className={`py-4 px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 ${isIvory ? 'bg-[#1E1A1D] text-[#FBF8F3]' : 'bg-zinc-950 text-white border-b border-white/10'}`}>
        <div className="flex items-center gap-2 font-black text-xs sm:text-sm tracking-widest uppercase">
          <Star size={15} className="text-pink-400" />
          <span>CHEONGDAM ATELIER • {userTone}</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <div className="inline-flex rounded-full p-0.5 border bg-zinc-900 border-zinc-700">
            <button
              type="button"
              onClick={() => setEditorialTheme('ivory')}
              className={`px-3 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 transition-all ${isIvory ? 'bg-[#FBF8F3] text-[#9D174D]' : 'text-zinc-400 hover:text-white'}`}
            >
              <Sun size={12} /> Ivory 매거진
            </button>
            <button
              type="button"
              onClick={() => setEditorialTheme('dark')}
              className={`px-3 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 transition-all ${!isIvory ? 'bg-pink-500 text-white' : 'text-zinc-400 hover:text-white'}`}
            >
              <Moon size={12} /> Midnight
            </button>
          </div>

          <button
            type="button"
            onClick={() => setLargeText((v) => !v)}
            className={`px-3 py-1.5 rounded-full text-[11px] font-bold border flex items-center gap-1 ${largeText ? 'bg-pink-500 text-white border-pink-400' : 'bg-zinc-900 text-zinc-200 border-zinc-700'}`}
          >
            <Type size={12} /> {largeText ? 'Aa+ ON' : 'Aa+'}
          </button>

          <button
            type="button"
            onClick={handlePlayGreeting}
            className={`px-3 py-1.5 rounded-full text-[11px] font-bold border flex items-center gap-1 ${isSpeaking ? 'bg-emerald-500 text-black border-emerald-400 animate-pulse' : 'bg-zinc-900 text-zinc-200 border-zinc-700'}`}
          >
            {isSpeaking ? <VolumeX size={12} /> : <Volume2 size={12} />}
            <span>{isSpeaking ? (isKo ? '중지' : 'Stop') : (isKo ? '디렉터 인사' : 'Director Voice')}</span>
          </button>
        </div>
      </div>

      {/* Cheongdam Director Portrait Cover Header */}
      <div className={`px-6 sm:px-10 py-9 border-b ${isIvory ? 'bg-[#F5EFE9] border-[#E4D5D0]' : 'bg-gradient-to-br from-pink-950/50 via-purple-950/30 to-black border-white/10'}`}>
        <div className="flex flex-col md:flex-row items-center gap-6 md:gap-8">
          <button
            type="button"
            onClick={handlePlayGreeting}
            className="group relative shrink-0 focus:outline-none"
            title="Click to hear Director Sora greeting"
          >
            <div className={`w-28 h-28 sm:w-36 sm:h-36 rounded-t-full rounded-b-2xl overflow-hidden border-2 shadow-xl transition-transform group-hover:scale-[1.03] ${isIvory ? 'border-[#2E6F64]' : 'border-pink-400/50'}`}>
              <img src="/images/report/persona-cheongdam.jpg" alt="Cheongdam Director Sora" className="w-full h-full object-cover" />
            </div>
            <span className="absolute -bottom-2 -right-2 w-9 h-9 rounded-full bg-[#9D174D] text-white border-2 border-[#FBF8F3] flex items-center justify-center shadow-lg">
              {isSpeaking ? <VolumeX size={15} /> : <Volume2 size={15} />}
            </span>
          </button>

          <div className="flex-1 text-center md:text-left space-y-2">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <span className={`px-3 py-1 rounded-lg text-xs font-black tracking-widest uppercase ${isIvory ? 'bg-[#2E6F64] text-[#FBF8F3]' : 'bg-pink-500/20 text-pink-300 border border-pink-500/40'}`}>
                청담 아틀리에 • VIP
              </span>
              <span className={`text-xs font-mono uppercase tracking-wider ${isIvory ? 'text-[#6E5C63]' : 'text-zinc-400'}`}>
                12-Season Personal Color • {userTone}
              </span>
            </div>
            <h2 className={`text-3xl sm:text-4xl font-serif font-black tracking-tight ${isIvory ? 'text-[#1E1A1D]' : 'text-white'}`}>
              {t('beauty_blueprint', lang) || 'Cheongdam K-Beauty Masterplan'}
            </h2>
            <p className={`text-sm sm:text-base italic font-serif ${isIvory ? 'text-[#4E4046]' : 'text-zinc-300'}`}>
              &ldquo;{isKo ? '당신의 피부 톤과 이목구비 대비감을 가장 투명하게 밝혀주는 청담 1:1 스타일링 처방서입니다.' : 'Your bespoke Seoul celebrity color dossier—engineered for camera-ready skin clarity and effortless luxury.'}&rdquo;
            </p>
          </div>
        </div>

        {/* Chapter Jump Bar */}
        <div className="mt-6 pt-4 border-t border-dashed border-current/15 flex flex-wrap gap-2 items-center">
          <span className={`text-[11px] font-bold uppercase tracking-widest mr-1 flex items-center gap-1 ${isIvory ? 'text-[#7A666E]' : 'text-zinc-400'}`}>
            <BookOpen size={12} /> Chapters:
          </span>
          {[
            { id: 'b-palette', label: isKo ? '1. 9색 팔레트 & 무드' : '1. 9-Pan & Mood' },
            { id: 'b-analysis', label: isKo ? '2. 청담 디렉터 분석' : '2. Director Analysis' },
            { id: 'b-wardrobe', label: isKo ? '3. 옷장 & 헤어 포뮬러' : '3. Wardrobe & Hair' },
            { id: 'b-routine', label: isKo ? '4. 7일 글로우업' : '4. 7-Day Glow-Up' },
            { id: 'b-qa', label: isKo ? '5. 1:1 스타일리스트' : '5. 1:1 Stylist Q&A' },
          ].map((c) => (
            <a
              key={c.id}
              href={`#${c.id}`}
              className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${isIvory ? 'bg-white border-[#E4D5D0] text-[#3A2E33] hover:border-[#9D174D] hover:text-[#9D174D]' : 'bg-zinc-900 border-white/10 text-zinc-300 hover:border-pink-400'}`}
            >
              {c.label}
            </a>
          ))}
        </div>
      </div>

      <div className="p-6 sm:p-10 space-y-12">
        {/* 1. Unlocked 9-Pan Palette + 5-Axis Aesthetic Mood Chart */}
        <section id="b-palette" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className={`lg:col-span-7 p-6 sm:p-7 rounded-3xl border ${isIvory ? 'bg-white border-[#E4D5D0]' : 'bg-zinc-900/60 border-pink-500/20'}`}>
            <h3 className={`text-lg sm:text-xl font-black mb-5 flex items-center gap-2.5 ${isIvory ? 'text-[#1E1A1D]' : 'text-white'}`}>
              <Palette className={isIvory ? 'text-[#9D174D]' : 'text-pink-400'} size={22} />
              Unlocked 9-Pan Aura Swatches ({userTone})
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {activeSwatches.map((swatch, idx) => (
                <div key={idx} className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl border ${isIvory ? 'bg-[#FBF8F3] border-[#EAE0DA]' : 'bg-black/40 border-white/5'}`}>
                  <div className="w-12 h-12 rounded-full border-2 border-white shadow-md" style={{ backgroundColor: swatch.hex }} />
                  <span className={`text-[11px] font-bold text-center leading-tight ${isIvory ? 'text-[#2B2226]' : 'text-zinc-200'}`}>{swatch.name}</span>
                  <span className={`text-[10px] font-mono ${isIvory ? 'text-[#7A666E]' : 'text-zinc-500'}`}>{swatch.hex}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 5-Axis Aesthetic Mood Balance Chart (Previously unused moodScores!) */}
          <div className={`lg:col-span-5 p-6 sm:p-7 rounded-3xl border flex flex-col justify-between ${isIvory ? 'bg-white border-[#E4D5D0]' : 'bg-zinc-900/60 border-pink-500/20'}`}>
            <div>
              <h3 className={`text-lg sm:text-xl font-black mb-1 ${isIvory ? 'text-[#1E1A1D]' : 'text-white'}`}>
                {isKo ? '5축 아우라 무드 밸런스' : '5-Axis Aesthetic Mood Profile'}
              </h3>
              <p className={`text-xs mb-6 ${isIvory ? 'text-[#7A666E]' : 'text-zinc-400'}`}>
                {isKo ? '당신의 퍼스널컬러가 가장 강하게 발산하는 이미지 점수' : 'Your signature visual impressions ranked by Cheongdam styling index'}
              </p>

              <div className="space-y-4">
                {MOOD_LABELS.map((m, idx) => {
                  const val = Math.min(100, Math.max(20, Number(moodScores[idx]) || 75));
                  return (
                    <div key={m.key} className="space-y-1">
                      <div className="flex justify-between text-xs font-bold">
                        <span className={isIvory ? 'text-[#3A2E33]' : 'text-zinc-300'}>{isKo ? m.ko : m.en}</span>
                        <span className={`font-mono ${isIvory ? 'text-[#9D174D]' : 'text-pink-400'}`}>{val}%</span>
                      </div>
                      <div className={`h-2.5 w-full rounded-full overflow-hidden ${isIvory ? 'bg-[#F0E6E2]' : 'bg-black'}`}>
                        <div
                          className={`h-full rounded-full transition-all duration-1000 ${isIvory ? 'bg-gradient-to-r from-[#2E6F64] to-[#9D174D]' : 'bg-gradient-to-r from-pink-500 to-purple-400'}`}
                          style={{ width: `${val}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Save Salon Reference Card + Share on X */}
            <div className="mt-6 pt-4 border-t border-current/10 flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                disabled={isSavingCard}
                onClick={handleSaveSalonCard}
                className={`flex-1 py-2.5 px-3 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 transition-colors ${isIvory ? 'bg-[#9D174D] hover:bg-[#831843] text-white' : 'bg-pink-600 hover:bg-pink-500 text-white'}`}
              >
                <ImageIcon size={14} /> {isSavingCard ? 'Saving...' : (isKo ? '미용실·올영 카드 저장' : 'Save 1:1 Salon Card')}
              </button>
              <button
                type="button"
                onClick={() => {
                  const text = `My Cheongdam 12-Season Personal Color is ${userTone}! ✨ Got my exact 9-pan palette & salon hair formula on K-Oracle.`;
                  window.open(`https://x.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent('https://www.thekoracle.com/?tab=beauty')}&hashtags=KOracle,KBeauty,PersonalColor`, '_blank', 'noopener,noreferrer');
                }}
                className={`py-2.5 px-3.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 border ${isIvory ? 'bg-[#1E1A1D] text-white border-[#1E1A1D]' : 'bg-zinc-800 text-zinc-200 border-white/10'}`}
              >
                <Share2 size={14} /> X
              </button>
            </div>
          </div>
        </section>

        {/* 2. Cheongdam Director Analysis */}
        <section id="b-analysis" className={`p-6 sm:p-8 rounded-3xl border ${isIvory ? 'bg-white border-[#E4D5D0]' : 'bg-zinc-900/50 border-pink-500/30'}`}>
          <h3 className={`text-2xl font-serif font-black mb-6 flex items-center gap-3 ${isIvory ? 'text-[#1E1A1D]' : 'text-white'}`}>
            <Sparkles className={isIvory ? 'text-[#9D174D]' : 'text-pink-400'} size={26} />
            {t('cheongdam_analysis', lang) || 'Cheongdam Director Analysis'}
          </h3>
          <div className={`prose max-w-none ${proseSizeClass} prose-headings:font-black prose-headings:mt-8 prose-headings:pb-2 ${isIvory ? 'prose-stone prose-headings:text-[#9D174D] prose-headings:border-b prose-headings:border-[#E4D5D0] prose-strong:text-[#1E1A1D]' : 'prose-invert prose-pink prose-headings:text-pink-400 prose-headings:border-b prose-headings:border-pink-500/20 prose-p:text-zinc-300 prose-strong:text-white'}`}>
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{cleanedReportText}</ReactMarkdown>
          </div>
        </section>

        {/* 3. Wardrobe Do's & Don'ts + Salon Hair Dye Formula */}
        <section id="b-wardrobe" className="space-y-8">
          <div>
            <div className="flex items-center gap-3 mb-5">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center border ${isIvory ? 'bg-[#2E6F64]/10 border-[#2E6F64]/30' : 'bg-blue-500/15 border-blue-500/30'}`}>
                <Shirt className={isIvory ? 'text-[#2E6F64]' : 'text-blue-400'} size={22} />
              </div>
              <h3 className={`text-2xl font-serif font-black ${isIvory ? 'text-[#1E1A1D]' : 'text-white'}`}>Wardrobe &amp; Fabric Guide</h3>
            </div>
            <div className="grid md:grid-cols-2 gap-5">
              <div className={`p-6 rounded-2xl border ${isIvory ? 'bg-white border-[#D6E5E1]' : 'bg-zinc-900/50 border-zinc-800'}`}>
                <h4 className={`font-black uppercase tracking-wider text-xs mb-4 flex items-center gap-2 ${isIvory ? 'text-[#2E6F64]' : 'text-emerald-400'}`}>
                  <Check size={15} /> Do&apos;s (Best Matches)
                </h4>
                <ul className={`space-y-3.5 text-sm sm:text-base ${isIvory ? 'text-[#3A2E33]' : 'text-zinc-300'}`}>
                  {wardrobeDos.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="text-emerald-600 font-black mt-0.5">✓</span>
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className={`p-6 rounded-2xl border ${isIvory ? 'bg-white border-[#EDD3DB]' : 'bg-zinc-900/50 border-zinc-800'}`}>
                <h4 className={`font-black uppercase tracking-wider text-xs mb-4 flex items-center gap-2 ${isIvory ? 'text-[#B42C25]' : 'text-red-400'}`}>
                  <X size={15} /> Don&apos;ts (Avoid Near Face)
                </h4>
                <ul className={`space-y-3.5 text-sm sm:text-base ${isIvory ? 'text-[#3A2E33]' : 'text-zinc-300'}`}>
                  {wardrobeDonts.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="text-red-500 font-black mt-0.5">✕</span>
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Salon Hair Color Spec Card */}
          <div>
            <div className="flex items-center gap-3 mb-5">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center border ${isIvory ? 'bg-[#9D174D]/10 border-[#9D174D]/30' : 'bg-pink-500/15 border-pink-500/30'}`}>
                <Scissors className={isIvory ? 'text-[#9D174D]' : 'text-pink-400'} size={22} />
              </div>
              <h3 className={`text-2xl font-serif font-black ${isIvory ? 'text-[#1E1A1D]' : 'text-white'}`}>Salon Hair Color Formula</h3>
            </div>
            <div className={`p-6 sm:p-8 rounded-2xl border flex flex-col md:flex-row items-center gap-8 ${isIvory ? 'bg-white border-[#E4D5D0]' : 'bg-gradient-to-r from-zinc-900 to-black border-zinc-800'}`}>
              <div className="flex-1 space-y-4 w-full">
                <p className={`leading-relaxed text-sm sm:text-base ${isIvory ? 'text-[#6E5C63]' : 'text-zinc-400'}`}>
                  {isKo ? '미용실 디자이너에게 아래 염색·탈색·토너 스펙을 그대로 보여주세요.' : 'Show this exact specification card to your salon colorist for zero-brassiness undertone alignment.'}
                </p>
                <div className="space-y-3 text-sm sm:text-base">
                  <div className={`flex justify-between border-b pb-2 gap-4 ${isIvory ? 'border-[#EAE0DA]' : 'border-zinc-800'}`}>
                    <span className="text-zinc-500">Target Shade</span>
                    <span className={`font-black text-right ${isIvory ? 'text-[#1E1A1D]' : 'text-white'}`}>{hairInfo.targetShade}</span>
                  </div>
                  <div className={`flex justify-between border-b pb-2 gap-4 ${isIvory ? 'border-[#EAE0DA]' : 'border-zinc-800'}`}>
                    <span className="text-zinc-500">Bleach Level</span>
                    <span className={`font-black text-right ${isIvory ? 'text-[#1E1A1D]' : 'text-white'}`}>{hairInfo.bleachLevel}</span>
                  </div>
                  <div className="flex justify-between pb-1 gap-4">
                    <span className="text-zinc-500">Toner Formula</span>
                    <span className={`font-mono font-black text-right ${isIvory ? 'text-[#9D174D]' : 'text-pink-400'}`}>{hairInfo.tonerFormula}</span>
                  </div>
                </div>
              </div>
              <div className="w-28 h-28 rounded-full shadow-xl border-4 border-pink-400/40 shrink-0 bg-gradient-to-br from-[#2E1E28] via-[#1C1624] to-[#0E0B12] flex items-center justify-center">
                <div className="text-pink-200 text-xs font-bold text-center px-3 leading-tight">{userTone} Gloss</div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Interactive 7-Day Cheongdam Glow-Up Routine */}
        <section id="b-routine" className={`p-6 sm:p-8 rounded-3xl border ${isIvory ? 'bg-white border-[#E4D5D0]' : 'bg-zinc-900/60 border-white/10'}`}>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-current/10">
            <div>
              <h3 className={`text-xl font-serif font-black ${isIvory ? 'text-[#1E1A1D]' : 'text-white'}`}>
                {isKo ? '청담 7일 글로우업 실천표' : '7-Day Cheongdam Glow-Up Checklist'}
              </h3>
              <p className={`text-xs mt-0.5 ${isIvory ? 'text-[#7A666E]' : 'text-zinc-400'}`}>
                {isKo ? '하루 1가지씩 체크하며 내 톤에 맞는 스타일을 완성하세요' : 'Tap each styling upgrade as you complete it — saves automatically'}
              </p>
            </div>
            <span className={`px-3.5 py-1.5 rounded-full text-xs font-black ${isIvory ? 'bg-[#9D174D] text-white' : 'bg-pink-500/20 text-pink-300 border border-pink-500/40'}`}>
              {completedDays.length} / 7 {isKo ? '완료' : 'Done'}
            </span>
          </div>

          <div className="space-y-3">
            {BEAUTY_SEVEN_DAY_ROUTINE.map((r) => {
              const done = completedDays.includes(r.day);
              return (
                <button
                  key={r.day}
                  type="button"
                  onClick={() => toggleGlowDay(r.day)}
                  className={`w-full text-left p-4 rounded-2xl border flex items-start gap-4 transition-all ${
                    done
                      ? isIvory ? 'bg-[#F3ECE9] border-[#2E6F64]/40 opacity-80' : 'bg-emerald-950/30 border-emerald-500/40 opacity-85'
                      : isIvory ? 'bg-[#FBF8F3] hover:bg-[#F5EDE8] border-[#EAE0DA]' : 'bg-black/40 hover:bg-zinc-800/70 border-white/10'
                  }`}
                >
                  <div className={`mt-0.5 shrink-0 ${done ? 'text-emerald-600' : 'text-zinc-500'}`}>
                    {done ? <CheckSquare size={20} /> : <Square size={20} />}
                  </div>
                  <div className="text-2xl shrink-0 leading-none">{r.icon}</div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-[10px] font-mono font-black uppercase px-2 py-0.5 rounded ${isIvory ? 'bg-[#1E1A1D] text-white' : 'bg-zinc-800 text-zinc-300'}`}>DAY {r.day}</span>
                      <span className={`font-bold text-sm ${done ? 'line-through opacity-70' : ''} ${isIvory ? 'text-[#1E1A1D]' : 'text-white'}`}>
                        {isKo ? r.ko : r.en}
                      </span>
                    </div>
                    <p className={`text-xs mt-1 ${isIvory ? 'text-[#6E5C63]' : 'text-zinc-400'}`}>{isKo ? r.whyKo : r.whyEn}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 5. Interactive 1:1 Cheongdam Stylist VIP Concierge Q&A */}
        <section id="b-qa" className={`p-6 sm:p-8 rounded-3xl border shadow-xl ${isIvory ? 'bg-white border-[#E4D5D0]' : 'bg-gradient-to-b from-zinc-900/90 to-black border-pink-500/30'}`}>
          <div className="flex items-center gap-3 mb-4">
            <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${isIvory ? 'bg-[#9D174D]/10 border-[#9D174D]/30' : 'bg-pink-500/20 border-pink-500/40'}`}>
              <MessageSquare className={isIvory ? 'text-[#9D174D]' : 'text-pink-400'} size={20} />
            </div>
            <div>
              <h3 className={`text-xl font-black ${isIvory ? 'text-[#1E1A1D]' : 'text-white'}`}>1:1 Cheongdam Stylist VIP Concierge</h3>
              <p className={`text-xs ${isIvory ? 'text-[#7A666E]' : 'text-zinc-400'}`}>Ask follow-up questions about lip tints, hair dye, or jewelry for your {userTone} tone</p>
            </div>
          </div>

          <div className={`border rounded-2xl p-4 max-h-64 overflow-y-auto space-y-3 mb-4 ${isIvory ? 'bg-[#FBF8F3] border-[#EAE0DA]' : 'bg-black/60 border-white/5'}`}>
            {chatMessages.map((m, idx) => (
              <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  m.role === 'user'
                    ? isIvory ? 'bg-[#1E1A1D] text-white font-medium rounded-br-none' : 'bg-pink-600 text-white font-medium rounded-br-none'
                    : isIvory ? 'bg-white text-[#2B2226] border border-[#E4D5D0] rounded-bl-none' : 'bg-zinc-800/90 text-zinc-200 border border-white/10 rounded-bl-none'
                }`}>
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 mb-3">
            {['Best daily lip tint?', 'Gold or silver jewelry?', 'Salon hair dye formula?'].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setChatInput(preset)}
                className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${isIvory ? 'bg-[#FBF8F3] hover:bg-[#F1E6E2] text-[#9D174D] border-[#E4D5D0]' : 'bg-zinc-800 hover:bg-zinc-700 text-pink-300 border-pink-500/20'}`}
              >
                {preset}
              </button>
            ))}
          </div>

          <form onSubmit={handleStylistAsk} className="flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask Director Sora (e.g. Best blush shade for me?)..."
              className={`flex-1 border rounded-xl px-4 py-3 text-sm focus:outline-none ${isIvory ? 'bg-[#FBF8F3] border-[#DFD0CA] text-[#1E1A1D] focus:border-[#9D174D]' : 'bg-zinc-900 border-zinc-700 text-white focus:border-pink-500'}`}
            />
            <button type="submit" className={`px-5 py-3 font-bold rounded-xl flex items-center gap-2 text-sm transition-colors ${isIvory ? 'bg-[#9D174D] hover:bg-[#831843] text-white' : 'bg-pink-600 hover:bg-pink-500 text-white'}`}>
              <Send size={16} /> Ask
            </button>
          </form>
        </section>

        {/* VIP Shopping Cart (YesStyle Affiliate) */}
        <section>
          <div className="flex items-center gap-3 mb-5">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center border ${isIvory ? 'bg-[#2E6F64]/10 border-[#2E6F64]/30' : 'bg-green-500/15 border-green-500/30'}`}>
              <ShoppingBag className={isIvory ? 'text-[#2E6F64]' : 'text-green-400'} size={22} />
            </div>
            <h3 className={`text-2xl font-serif font-black ${isIvory ? 'text-[#1E1A1D]' : 'text-white'}`}>VIP Shopping Links (Reward Code: KVIBE777)</h3>
          </div>
          <div className="space-y-3">
            <div
              className={`p-4 rounded-xl border flex items-center justify-between transition-colors cursor-pointer ${isIvory ? 'bg-white border-[#E4D5D0] hover:border-[#9D174D]' : 'bg-zinc-900/40 border-zinc-800/50 hover:bg-zinc-800/80'}`}
              onClick={() => window.open('https://www.yesstyle.com/en/list.html?q=korean+makeup&rco=KVIBE777', '_blank')}
            >
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl ${isIvory ? 'bg-[#FBF8F3]' : 'bg-zinc-800'}`}>💄</div>
                <div>
                  <div className={`font-bold ${isIvory ? 'text-[#1E1A1D]' : 'text-white'}`}>Curated {userTone} Makeup Kit (YesStyle)</div>
                  <div className="text-zinc-500 text-xs">{t('vip_discount', lang) || 'Extra VIP discount applied with code KVIBE777'}</div>
                </div>
              </div>
              <div className="px-4 py-2 bg-emerald-500/15 text-emerald-600 rounded-lg font-bold text-xs">Shop Now</div>
            </div>
            <div
              className={`p-4 rounded-xl border flex items-center justify-between transition-colors cursor-pointer ${isIvory ? 'bg-white border-[#E4D5D0] hover:border-[#9D174D]' : 'bg-zinc-900/40 border-zinc-800/50 hover:bg-zinc-800/80'}`}
              onClick={() => window.open('https://www.yesstyle.com/en/list.html?q=korean+skincare&rco=KVIBE777', '_blank')}
            >
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl ${isIvory ? 'bg-[#FBF8F3]' : 'bg-zinc-800'}`}>✨</div>
                <div>
                  <div className={`font-bold ${isIvory ? 'text-[#1E1A1D]' : 'text-white'}`}>Cheongdam Glass-Skin Prep Essentials (YesStyle)</div>
                  <div className="text-zinc-500 text-xs">{t('vip_discount', lang) || 'Extra VIP discount applied with code KVIBE777'}</div>
                </div>
              </div>
              <div className="px-4 py-2 bg-emerald-500/15 text-emerald-600 rounded-lg font-bold text-xs">Shop Now</div>
            </div>
          </div>
        </section>

        {/* Download Upgraded 4-Page Luxury Cheongdam PDF */}
        <div className="pt-6 border-t border-current/10">
          <button
            disabled={isDownloadingPdf}
            onClick={async () => {
              setIsDownloadingPdf(true);
              try {
                const res = await fetch('/api/download-pdf', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    type: "beauty",
                    lang,
                    data: {
                      ...reportData,
                      tone: userTone,
                      palette: activeSwatches,
                      moodScores,
                      wardrobe: { dos: wardrobeDos, donts: wardrobeDonts },
                      hair: hairInfo,
                    },
                  }),
                });
                if (!res.ok) throw new Error(`PDF server error (${res.status})`);
                const blob = await res.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `K_Oracle_Cheongdam_Beauty_${userTone.replace(/\s+/g, '_')}.pdf`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                setTimeout(() => window.URL.revokeObjectURL(url), 1000);
              } catch (err) {
                console.error('Beauty PDF download error:', err);
                alert(isKo ? 'PDF 생성 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.' : 'PDF generation failed. Please try again in a moment.');
              } finally {
                setIsDownloadingPdf(false);
              }
            }}
            className={`w-full py-5 rounded-2xl font-black text-lg hover:scale-[1.01] transition-transform flex items-center justify-center gap-3 shadow-xl disabled:opacity-60 ${
              isIvory ? 'bg-[#1E1A1D] text-[#FBF8F3] hover:bg-black' : 'bg-gradient-to-r from-zinc-200 to-white text-zinc-900'
            }`}
          >
            <Download size={22} />
            {isDownloadingPdf ? 'Rendering Couture Cheongdam PDF...' : (isKo ? '6페이지 청담 매거진 VIP PDF 다운로드' : 'Download 6-Page Cheongdam Couture PDF')}
          </button>
        </div>
      </div>

      {/* Offscreen 1080x1080 1:1 Cheongdam Salon & Olive Young Reference Card */}
      <div className="fixed top-0 left-[-9999px] z-[-10] pointer-events-none">
        <div id="cheongdam-salon-card" className="w-[1080px] h-[1080px] bg-[#FBF8F3] text-[#1E1A1D] p-14 flex flex-col justify-between relative border-[16px] border-[#1E1A1D]">
          <div className="absolute inset-6 border border-[#DFD0CA] pointer-events-none" />
          <div className="flex justify-between items-center border-b-2 border-[#E4D5D0] pb-6 relative z-10">
            <div>
              <div className="text-base font-mono font-bold tracking-[0.28em] text-[#9D174D] uppercase whitespace-nowrap">
                서울 청담 퍼스널컬러 • K-ORACLE ATELIER
              </div>
              <div className="text-5xl font-serif font-black mt-2 text-[#1E1A1D]">{userTone}</div>
            </div>
            <div className="w-24 h-24 rounded-lg bg-[#2E6F64] p-1.5 shrink-0">
              <div className="w-full h-full rounded border-2 border-[#FBF8F3]/75 flex flex-col items-center justify-center text-[#FBF8F3] font-serif font-black text-2xl leading-tight">
                <span>청담</span>
                <span>진단</span>
              </div>
            </div>
          </div>

          <div className="my-auto space-y-8 relative z-10 py-6">
            <div>
              <div className="text-sm font-mono font-bold uppercase tracking-[0.25em] text-[#7A666E] mb-4">
                SIGNATURE 9-PAN AURA PALETTE
              </div>
              <div className="grid grid-cols-9 gap-3">
                {activeSwatches.map((s, i) => (
                  <div key={i} className="flex flex-col items-center bg-white border border-[#E4D5D0] rounded-2xl p-2.5">
                    <div className="w-16 h-16 rounded-full border-2 border-white shadow" style={{ backgroundColor: s.hex }} />
                    <span className="text-[11px] font-bold text-center mt-2 leading-tight">{s.name}</span>
                    <span className="text-[10px] font-mono text-[#7A666E] mt-0.5">{s.hex}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="bg-white border-2 border-[#E4D5D0] p-6">
                <div className="text-xs font-mono font-bold uppercase tracking-[0.22em] text-[#9D174D] mb-3">SALON HAIR FORMULA CARD</div>
                <div className="text-2xl font-serif font-black text-[#1E1A1D]">{hairInfo.targetShade}</div>
                <div className="text-base text-[#5E4E55] mt-2">Bleach: {hairInfo.bleachLevel}</div>
                <div className="text-base font-mono font-bold text-[#2E6F64] mt-1">Toner: {hairInfo.tonerFormula}</div>
              </div>
              <div className="bg-[#1E1A1D] text-[#FBF8F3] border-2 border-[#C88EA7] p-6">
                <div className="text-xs font-mono font-bold uppercase tracking-[0.22em] text-pink-300 mb-3">AESTHETIC MOOD INDEX</div>
                <div className="space-y-1.5 text-lg font-bold">
                  {MOOD_LABELS.slice(0, 4).map((m, idx) => (
                    <div key={m.key} className="flex justify-between">
                      <span>{m.en}</span>
                      <span className="font-mono text-pink-300">{moodScores[idx] || 80}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center border-t-2 border-[#E4D5D0] pt-6 text-xl font-mono font-bold text-[#7A666E] relative z-10">
            <span>CHEONGDAM 12-SEASON PERSONAL COLOR</span>
            <span className="text-[#1E1A1D]">WWW.THEKORACLE.COM</span>
          </div>
        </div>
      </div>
    </div>
  );
}
