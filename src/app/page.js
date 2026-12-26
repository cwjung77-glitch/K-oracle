"use client";
import { t } from '../locales/i18n';
import LanguageSwitcher from '../components/ui/LanguageSwitcher';
import React, { useState, useEffect } from 'react';
import SajuCompatibility from '../components/features/SajuCompatibility';
import PersonalColor from '../components/features/PersonalColor';
import CheckoutModal from '../components/features/CheckoutModal';
import DeepDiveReport from '../components/features/DeepDiveReport';
import BeautyDeepDiveReport from '../components/features/BeautyDeepDiveReport';
import DailyFortune from '../components/features/DailyFortune';
import VipDossierShowcase from '../components/features/VipDossierShowcase';

import LoginModal from '../components/features/LoginModal';
import Link from 'next/link';
import { Sparkles, Moon, Palette, Zap, Lock, Mail, User, BookOpen, X, KeyRound } from 'lucide-react';

export default function OracleLanding() {
  const [activeTab, setActiveTab] = useState('saju');
  const [showCheckout, setShowCheckout] = useState(false);
  const [hasPaid, setHasPaid] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('bundle');
  const [showLogin, setShowLogin] = useState(false);
  const [showVault, setShowVault] = useState(false);
  const [lookupOrderId, setLookupOrderId] = useState('');
  const [lookupMsg, setLookupMsg] = useState('');
  const [lang, setLang] = useState('en');
  const [logoClicks, setLogoClicks] = useState(0);
  const [showKo, setShowKo] = useState(false);
  const [recentHistory, setRecentHistory] = useState([]);
  const [resetKey, setResetKey] = useState(0);
  const [selectedHeroPersona, setSelectedHeroPersona] = useState('royal');
  const [subStatus, setSubStatus] = useState('idle'); // idle | loading | success | already | error
  const [subMessage, setSubMessage] = useState('');

  useEffect(() => {
    try {
      const hist = JSON.parse(localStorage.getItem('kOracleHistory') || '[]');
      setRecentHistory(hist);
    } catch (e) {}
  }, [hasPaid]);

  const handleLogoClick = () => {
    if (hasPaid) {
      if (
        window.confirm(
          lang === "ko"
            ? "PDF 마스터플랜을 다운로드하셨나요? 지금 메인으로 돌아가면 화면이 초기화됩니다. (최근 열람 기록에서 언제든 다시 열 수 있습니다)"
            : "Did you download your PDF Masterplan? Returning to home will reset the view (you can reopen it anytime from Recent Readings)."
        )
      ) {
        localStorage.removeItem("hasPaid");
        setHasPaid(false);
        setResetKey((k) => k + 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else {
      setResetKey((k) => k + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setLogoClicks((p) => p + 1);
    if (logoClicks + 1 >= 5) setShowKo(true);
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedLang = localStorage.getItem('kOracleLang');
      if (savedLang) setLang(savedLang);

      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab');
      const partnerNameParam = params.get('partnerName');
      const purchased = localStorage.getItem('purchasedProduct');

      if (tabParam && ['saju', 'beauty', 'daily'].includes(tabParam)) {
        setActiveTab(tabParam);
        localStorage.setItem('purchasedProduct', tabParam);
      } else if (partnerNameParam) {
        setActiveTab('saju');
        localStorage.setItem('purchasedProduct', 'saju');
      } else if (purchased && ['saju', 'beauty', 'daily'].includes(purchased)) {
        setActiveTab(purchased);
      }

      if (localStorage.getItem('hasPaid') === 'true') {
        setHasPaid(true);
        setTimeout(() => {
          document.getElementById('premium-report')?.scrollIntoView({ behavior: 'smooth' });
        }, 500);
      }
    }
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  return (
    <div className="relative min-h-screen bg-[#050505] text-white aurora-bg font-sans selection:bg-zinc-100 selection:text-black pb-24 overflow-x-hidden">
      {/* Neo-Joseon Luxury Ambient Aurora + Seoul Moonlight Glow */}
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[70%] bg-purple-600/20 blur-[150px] rounded-full mix-blend-screen animate-pulse pointer-events-none" style={{ animationDuration: '8s' }} />
      <div className="absolute top-[-5%] right-[-5%] w-[45%] h-[55%] bg-amber-500/10 blur-[150px] rounded-full mix-blend-screen animate-pulse pointer-events-none" style={{ animationDuration: '12s', animationDelay: '2s' }} />
      <div className="absolute bottom-[-20%] left-[10%] w-[70%] h-[60%] bg-pink-600/15 blur-[150px] rounded-full mix-blend-screen animate-pulse pointer-events-none" style={{ animationDuration: '10s', animationDelay: '4s' }} />

      {/* Stardust Effect */}
      <div className="absolute inset-0 opacity-[0.2] pointer-events-none mix-blend-screen" style={{ backgroundImage: 'radial-gradient(circle at center, #ffffff 1px, transparent 1px)', backgroundSize: '48px 48px' }} />
      <div className="absolute inset-0 opacity-[0.1] pointer-events-none mix-blend-screen" style={{ backgroundImage: 'radial-gradient(circle at center, #ffffff 1.5px, transparent 1.5px)', backgroundSize: '72px 72px', backgroundPosition: '36px 36px' }} />

      {/* Ultra-Subtle Hanok Changsal (Korean Window Lattice) Micro-Texture */}
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, #e5c27a 1px, transparent 1px), linear-gradient(to bottom, #e5c27a 1px, transparent 1px), linear-gradient(45deg, transparent 48.5%, #e5c27a 49.5%, #e5c27a 50.5%, transparent 51.5%)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Navbar */}
      <nav className="fixed w-full top-0 z-50 border-b border-white/5 bg-[#050505]/60 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-4 sm:gap-8 flex-shrink-0">
            <div className="text-[17px] sm:text-xl md:text-2xl font-black tracking-widest cursor-pointer whitespace-nowrap flex items-center gap-2" onClick={handleLogoClick}>
              <span className="w-6 h-6 rounded-full bg-[#B42C25] border border-amber-300/60 text-[#FAF4E8] font-serif text-xs flex items-center justify-center">命</span>
              <span><span className="text-amber-300">K</span>-ORACLE</span>
            </div>
            <nav className="flex items-center gap-3 sm:gap-6">
              <Link href="/idols" className="text-xs sm:text-sm font-bold text-amber-300 hover:text-amber-200 transition-colors">Idols</Link>
              <Link href="/blog" className="text-xs sm:text-sm font-bold text-zinc-400 hover:text-white transition-colors">Journal</Link>
              <Link href="/about" className="hidden sm:inline text-xs sm:text-sm font-bold text-zinc-400 hover:text-amber-200 transition-colors">Maison</Link>
            </nav>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            <button
              type="button"
              onClick={() => {
                setLookupMsg('');
                setShowVault(true);
              }}
              className="px-2.5 sm:px-3.5 py-1.5 flex items-center gap-1.5 text-[10px] sm:text-xs font-bold tracking-wide bg-zinc-900/90 text-amber-300 border border-amber-400/40 rounded-full hover:bg-amber-400/15 transition-colors whitespace-nowrap"
              title={lang === 'ko' ? '내가 구매한 리포트 열기' : 'Open My Purchased Reports'}
            >
              <BookOpen size={13} />
              <span className="hidden md:inline">{lang === 'ko' ? '구매한 리포트' : 'My Reports'}</span>
              {recentHistory.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-amber-400 text-black text-[10px] font-black">{recentHistory.length}</span>
              )}
            </button>
            <LanguageSwitcher lang={lang} setLang={setLang} showKo={showKo} />
            <button
              onClick={() => setShowLogin(true)}
              className="w-8 h-8 sm:w-auto sm:h-auto sm:px-5 sm:py-2 flex items-center justify-center text-[10px] sm:text-xs font-bold tracking-widest bg-white text-black rounded-full hover:bg-zinc-200 transition-colors uppercase whitespace-nowrap"
            >
              <span className="hidden sm:inline">VIP Sync</span>
              <User size={14} className="sm:hidden" />
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-24 md:pt-36 pb-16 px-6 max-w-5xl mx-auto text-center z-10">
        {/* 2027 New Year Daewoon Peak Announcement Ribbon (Editorial Champagne Gold) */}
        <a
          href="#premium-report"
          className="inline-flex flex-wrap items-center justify-center gap-2.5 px-4 py-2 rounded-full bg-zinc-950/80 border border-amber-400/35 hover:border-amber-300 text-xs font-semibold text-amber-200/95 mb-6 transition-all shadow-[0_0_24px_rgba(245,158,11,0.12)]"
        >
          <span className="tracking-wide">2027 Red Goat (<span className="font-serif">丁未</span>) New Year Saju &amp; 10-Yr Daewoon Edition</span>
          <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-black font-black text-[10px] uppercase tracking-wider">Early Bird $11.99 &rarr;</span>
        </a>

        {/* 85:15 Neo-Joseon Crimson Seal Badge */}
        <div className="inline-flex items-center gap-2.5 pl-2 pr-4 py-1.5 rounded-full bg-black/55 border border-amber-400/25 text-zinc-200 text-[11px] sm:text-xs font-mono tracking-widest uppercase mb-8 backdrop-blur-md shadow-[0_0_24px_rgba(234,179,8,0.1)]">
          <span className="w-6 h-6 rounded-full bg-[#B42C25] border border-amber-300/60 text-[#FAF4E8] font-serif font-black text-xs flex items-center justify-center shadow-inner">
            命
          </span>
          <span>SEOUL EDITION • KOREAN SAJU &amp; K-BEAUTY</span>
        </div>

        <h1 className="text-[11vw] sm:text-6xl md:text-8xl font-black leading-[1.1] tracking-tighter mb-7">
          <span className="block text-zinc-300 font-serif italic font-medium">Decode Your</span>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-500 drop-shadow-lg">Destiny</span>
          <span className="text-zinc-600 font-sans font-light mx-1 sm:mx-4">&amp;</span>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-pink-300 to-indigo-400 drop-shadow-lg">Aura</span>
        </h1>

        <p className="text-base sm:text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto leading-relaxed mb-9 font-light tracking-wide">
          <strong className="text-zinc-200 font-medium">K-Oracle Seoul</strong>: Authentic Joseon Four Pillars (<span className="font-serif text-amber-200/90">四柱八字</span>) meets modern K-Pop compatibility &amp; Cheongdam 12-season personal color.
        </p>

        {/* Benchmarked Trust & Validation Proof Bar */}
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5 max-w-3xl mx-auto mb-10 p-3 sm:p-4 rounded-2xl bg-zinc-900/60 border border-amber-400/15 backdrop-blur-md text-xs sm:text-sm text-zinc-300 shadow-[0_0_25px_rgba(139,92,246,0.08)]">
          <div className="flex items-center gap-2 text-amber-300 font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            <span>24 Solar Terms • True Solar Time (-30m)</span>
          </div>
          <span className="text-zinc-600 hidden sm:inline">&bull;</span>
          <div className="text-zinc-400">
            <strong className="text-white">80-Year Daewoon</strong> &amp; Hanji Editorial Scroll
          </div>
          <span className="text-zinc-600 hidden sm:inline">&bull;</span>
          <div className="text-violet-300 font-medium">
            500+ K-Pop Idols • 12 Languages
          </div>
        </div>

        {/* 85:15 Neo-Joseon Signature: Interactive 3 Seoul Oracle Masters Arched Preview Strip */}
        <div className="max-w-3xl mx-auto mb-10">
          <div className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.22em] text-amber-200/75 mb-3">
            Choose Your Seoul Oracle Master • 한국 오리지널 3인 해석자
          </div>
          <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
            {[
              {
                id: 'royal',
                seal: '御命',
                name: 'Royal Joseon',
                sub: 'Court Astronomer',
                img: '/images/report/persona-royal.jpg',
                ring: 'border-amber-400/70 bg-amber-500/10 shadow-[0_0_24px_rgba(234,179,8,0.18)]',
              },
              {
                id: 'cheongdam',
                seal: '玄機',
                name: 'Cheongdam',
                sub: 'Luxury Director',
                img: '/images/report/persona-cheongdam.jpg',
                ring: 'border-emerald-400/70 bg-emerald-500/10 shadow-[0_0_24px_rgba(16,185,129,0.18)]',
              },
              {
                id: 'genz',
                seal: '星書',
                name: 'Seoul Bestie',
                sub: 'K-Pop Oracle',
                img: '/images/report/persona-genz.jpg',
                ring: 'border-fuchsia-400/70 bg-fuchsia-500/10 shadow-[0_0_24px_rgba(217,70,239,0.2)]',
              },
            ].map((m) => {
              const isSelected = selectedHeroPersona === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setSelectedHeroPersona(m.id);
                    try {
                      localStorage.setItem('oraclePersona', m.id);
                    } catch {}
                    setActiveTab('saju');
                    localStorage.setItem('purchasedProduct', 'saju');
                    setHasPaid(false);
                    setResetKey((k) => k + 1);
                  }}
                  className={`group p-2.5 sm:p-3.5 rounded-2xl border backdrop-blur-md transition-all flex flex-col sm:flex-row items-center gap-2 sm:gap-3 text-center sm:text-left ${
                    isSelected
                      ? m.ring
                      : 'bg-zinc-900/55 border-white/10 hover:border-amber-300/40 hover:bg-zinc-900/80'
                  }`}
                >
                  <div className="relative shrink-0">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-t-full rounded-b-xl overflow-hidden border border-amber-300/40 shadow-md">
                      <img src={m.img} alt={m.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    </div>
                    <span className="absolute -bottom-1 -right-1 px-1 py-0.2 rounded bg-[#B42C25] text-[#FAF4E8] font-serif text-[9px] font-black border border-amber-300/60">
                      {m.seal}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-black text-white truncate">{m.name}</div>
                    <div className="text-[10px] sm:text-xs text-zinc-400 truncate">{m.sub}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Recent History */}
        {!hasPaid && recentHistory.length > 0 && (
          <div className="w-full max-w-md mx-auto mb-6">
            <h3 className="text-zinc-300 font-bold text-sm mb-3 flex items-center gap-2 justify-center">
              <Sparkles size={14} /> {lang === "ko" ? "최근 열람 기록" : "Recent VIP Readings"}
            </h3>
            <div className="space-y-2">
              {recentHistory.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    if (item.type === 'saju') {
                      const parts = (item.cacheKey || '').split('_');
                      localStorage.setItem('purchasedPlan', item.plan || parts[1] || 'bundle');
                      if (item.dob || parts[2]) localStorage.setItem('userDob', item.dob || parts[2]);
                      if (item.name || parts[3]) localStorage.setItem('userName', item.name || parts[3]);
                      localStorage.setItem('idolName', item.idolName || parts[4] || '');
                      setActiveTab('saju');
                      localStorage.setItem('purchasedProduct', 'saju');
                    } else {
                      if (item.tone) localStorage.setItem('userPersonalColor', item.tone);
                      if (item.dob) localStorage.setItem('userDob', item.dob);
                      setActiveTab('beauty');
                      localStorage.setItem('purchasedProduct', 'beauty');
                    }
                    localStorage.setItem('hasPaid', 'true');
                    setHasPaid(true);
                  }}
                  className="w-full bg-zinc-900/80 hover:bg-zinc-800 border border-white/5 rounded-xl p-3 flex items-center justify-between transition-colors text-left"
                >
                  <div>
                    <div className="font-bold text-zinc-200 text-sm">
                      {item.type === "saju" && item.plan === "compatibility"
                        ? `${item.name} ❤️ ${item.idolName}`
                        : item.name}
                    </div>
                    <div className="text-xs text-zinc-500 capitalize">
                      {item.type === 'saju' ? (item.plan === 'compatibility' ? 'Cosmic Chemistry' : 'Saju Masterplan') : 'K-Beauty Masterplan'}
                    </div>
                  </div>
                  <div className="text-xs text-zinc-500">{item.date}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Daily Fortune Standalone Banner */}
        <div className="max-w-sm mx-auto mb-6">
          <button
            onClick={() => {
              setActiveTab('daily');
              localStorage.setItem('purchasedProduct', 'daily');
              setHasPaid(false);
              setResetKey((k) => k + 1);
            }}
            className={`w-full py-4 rounded-2xl font-black flex items-center justify-center gap-3 text-lg transition-all duration-300 shadow-xl ${
              activeTab === 'daily'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-[0_0_30px_rgba(16,185,129,0.5)] border border-emerald-400'
                : 'bg-zinc-900 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-900/30 hover:border-emerald-500/60 hover:text-emerald-200'
            }`}
          >
            <Zap size={22} className={activeTab === 'daily' ? 'text-emerald-100 animate-pulse' : 'text-emerald-400'} />
            {t('free_daily_fortune', lang)}
          </button>
        </div>

        {/* Custom Tab Switcher */}
        <div className="grid grid-cols-2 bg-black/50 p-1.5 rounded-2xl border border-white/10 shadow-[0_0_30px_rgba(0,0,0,0.5)] backdrop-blur-lg w-full max-w-sm mx-auto">
          <button
            onClick={() => {
              setActiveTab('saju');
              localStorage.setItem('purchasedProduct', 'saju');
              setHasPaid(false);
              setResetKey((k) => k + 1);
            }}
            className={`w-full py-3 sm:py-4 rounded-xl font-bold flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-3 text-xs sm:text-base transition-all duration-300 ${
              activeTab === 'saju'
                ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-[0_0_20px_rgba(168,85,247,0.4)] border border-violet-500/50'
                : 'text-zinc-500 hover:text-white border border-transparent hover:bg-white/5'
            }`}
          >
            <Moon size={20} className={activeTab === 'saju' ? 'text-zinc-200' : ''} />
            <span className="tracking-wide">{t('k_astrology', lang) || 'K-ASTROLOGY'}</span>
          </button>
          <button
            onClick={() => {
              setActiveTab('beauty');
              localStorage.setItem('purchasedProduct', 'beauty');
              setHasPaid(false);
              setResetKey((k) => k + 1);
            }}
            className={`w-full py-3 sm:py-4 rounded-xl font-bold flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-3 text-xs sm:text-base transition-all duration-300 ${
              activeTab === 'beauty'
                ? 'bg-gradient-to-r from-pink-500/90 to-blue-500/90 text-white shadow-[0_0_20px_rgba(236,72,153,0.3)] border border-pink-500/50'
                : 'text-zinc-500 hover:text-white border border-transparent hover:bg-white/5'
            }`}
          >
            <Palette size={20} className={activeTab === 'beauty' ? 'text-pink-200' : ''} />
            <span className="tracking-wide">{t('k_beauty', lang) || 'K-BEAUTY'}</span>
          </button>
        </div>
      </section>

      {/* Active Feature Area */}
      <section className="px-6 relative">
        <div className="max-w-4xl mx-auto">
          {activeTab === 'daily' && (
            <DailyFortune
              key={`daily-${resetKey}`}
              lang={lang}
              hasPaid={hasPaid}
              onGoToPremium={() => {
                setSelectedPlan('daily');
                setShowCheckout(true);
              }}
            />
          )}
          {activeTab === 'saju' && (
            <SajuCompatibility
              key={`saju-${resetKey}`}
              onUnlockPremium={() => {
                setSelectedPlan('compatibility');
                setShowCheckout(true);
              }}
            />
          )}
          {activeTab === 'beauty' && (
            <PersonalColor
              key={`beauty-${resetKey}`}
              onUnlockPremium={() => setShowCheckout(true)}
            />
          )}
        </div>
      </section>

      {/* Monetization / Upsell Section */}
      {activeTab !== 'daily' && (
        <section className="mt-32 border-t border-white/5 bg-zinc-950/50 py-24 px-6 relative" id="premium-report">
          {!hasPaid ? (
            <div className="text-center w-full max-w-5xl mx-auto">
              {/* Stage 1 Luxury Addition: Real Interactive VIP Dossier Preview Before Checkout */}
              <VipDossierShowcase />

              {activeTab === 'saju' ? (
                <div className="max-w-5xl mx-auto w-full px-4">
                  <h2 className="text-3xl md:text-5xl font-black mb-4 tracking-tight">
                    {t('choose_destiny', lang) || 'Choose Your'}{' '}
                    <span className="font-serif italic font-normal text-amber-200">
                      {t('destiny_plan', lang) || 'Destiny Edition'}
                    </span>
                  </h2>
                  <p className="text-zinc-400 mb-12 text-lg">
                    {t('select_cosmic', lang) || 'Select the cosmic blueprint that guides your future. 90% of our VIPs choose the Bundle.'}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                    {/* Tier 1: Quick-Start & Chemistry ($4.99) */}
                    <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 flex flex-col hover:border-zinc-400/30 transition-colors">
                      <h3 className="text-2xl font-black text-zinc-100">{t('q4_finale', lang) || 'Quick-Start & Chemistry'}</h3>
                      <p className="text-zinc-500 text-sm mt-2 mb-6">{t('nav_3_months', lang) || 'Year-end reset + 1:1 Chemistry.'}</p>
                      <div className="text-4xl font-black mb-6 text-zinc-100"><span className="text-2xl text-zinc-500 mr-1">$</span>4.99</div>
                      <ul className="space-y-3 mb-8 text-sm text-zinc-400 flex-grow">
                        <li className="flex gap-2 items-start"><Zap size={14} className="text-zinc-300 flex-shrink-0 mt-1" /> Exact 4 Pillars &amp; 5 Elements</li>
                        <li className="flex gap-2 items-start"><Zap size={14} className="text-zinc-300 flex-shrink-0 mt-1" /> Dec Reset + Q1 2027 Forecast</li>
                        <li className="flex gap-2 items-start"><Zap size={14} className="text-zinc-300 flex-shrink-0 mt-1" /> 1:1 Idol / Partner Chemistry</li>
                        <li className="flex gap-2 items-start text-zinc-600 line-through decoration-zinc-700 mt-2"><Zap size={14} className="text-zinc-700 flex-shrink-0 mt-1" /> 10-Year Daewoon Timeline</li>
                        <li className="flex gap-2 items-start text-zinc-600 line-through decoration-zinc-700"><Zap size={14} className="text-zinc-700 flex-shrink-0 mt-1" /> 3D Holographic 2027 Amulet</li>
                      </ul>
                      <button onClick={() => { setSelectedPlan("q4"); setShowCheckout(true); }} className="w-full py-3 rounded-xl border border-zinc-700 hover:bg-zinc-800 transition-colors font-bold text-zinc-300">{t('select_plan', lang) || 'Select Plan'}</button>
                    </div>

                    {/* Tier 3: 2027 + 10-Yr Daewoon VIP (Most Popular — Champagne Gold Luxury Card) */}
                    <div className="bg-gradient-to-b from-amber-950/25 via-zinc-900/90 to-black border-2 border-amber-400/70 rounded-2xl p-6 flex flex-col relative transform md:-translate-y-4 shadow-[0_0_50px_rgba(245,158,11,0.14)] z-10">
                      <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-amber-400 text-black text-xs font-black px-4 py-1 rounded-full whitespace-nowrap tracking-wider">{t('most_popular', lang) || 'MOST POPULAR'}</div>
                      <h3 className="text-3xl font-black text-white drop-shadow-md">{t('vip_masterplan', lang) || '2027 + 10-Yr Daewoon VIP'}</h3>
                      <p className="text-amber-300/90 font-bold text-xs mt-2 mb-3 tracking-[0.15em] uppercase">{t('ult_15_months', lang) || 'THE ULTIMATE 80-YEAR LIFE MASTERPLAN'}</p>
                      <div className="flex items-baseline gap-2.5 mb-2">
                        <div className="text-5xl font-black text-amber-200 drop-shadow-md"><span className="text-3xl text-amber-400/80 mr-1">$</span>11.99</div>
                        <span className="text-lg font-bold text-zinc-500 line-through">$29.99</span>
                      </div>
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-bold mb-5 w-fit">
                        Best Value • Only +$2 more than 2027 Full Year
                      </div>
                      <ul className="space-y-3 mb-8 text-sm text-zinc-200 flex-grow">
                        <li className="flex gap-2 items-start"><Zap size={16} className="text-amber-300 flex-shrink-0 mt-0.5" /> Full 2027 + 10-Year Daewoon (8 Cycles)</li>
                        <li className="flex gap-2 items-start font-semibold text-white"><Zap size={16} className="text-emerald-400 flex-shrink-0 mt-0.5" /> Hanji Scroll VIP PDF &amp; 7-Day Rituals</li>
                        <li className="flex gap-2 items-start font-semibold text-white"><Zap size={16} className="text-emerald-400 flex-shrink-0 mt-0.5" /> 50+ Masters Validation (0% Contradiction)</li>
                        <li className="flex gap-2 items-start"><Zap size={16} className="text-zinc-300 flex-shrink-0 mt-0.5" /> Deep Love, Wealth &amp; Karma Matrix</li>
                        <li className="flex gap-2 items-start"><Zap size={16} className="text-zinc-300 flex-shrink-0 mt-0.5" /> K-Beauty Luck Rx + 1:1 Master Q&amp;A</li>
                        <li className="flex gap-2 items-start font-bold text-amber-200 mt-3 border border-amber-400/25 p-2.5 rounded-lg bg-amber-950/25"><Zap size={16} className="text-amber-400 flex-shrink-0 mt-0.5" /> Exclusive 3D Holographic 2027 Amulet</li>
                      </ul>
                      <button onClick={() => { setSelectedPlan("bundle"); setShowCheckout(true); }} className="w-full py-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black tracking-wide transition-colors shadow-[0_0_30px_rgba(245,158,11,0.3)]">{t('unlock_masterplan', lang) || 'Unlock Masterplan'}</button>
                    </div>

                    {/* Tier 2: 2027 Full Year ($9.99) */}
                    <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 flex flex-col hover:border-zinc-400/30 transition-colors">
                      <h3 className="text-2xl font-black text-zinc-100">{t('full_year', lang) || '2027 Full Year'}</h3>
                      <p className="text-zinc-500 text-sm mt-2 mb-6">{t('prep_new_year', lang) || 'Complete 12-month 2027 forecast.'}</p>
                      <div className="text-4xl font-black mb-6 text-zinc-100"><span className="text-2xl text-zinc-500 mr-1">$</span>9.99</div>
                      <ul className="space-y-3 mb-8 text-sm text-zinc-400 flex-grow">
                        <li className="flex gap-2 items-start"><Zap size={14} className="text-zinc-300 flex-shrink-0 mt-1" /> 12-Month 2027 Energy Heatmap</li>
                        <li className="flex gap-2 items-start"><Zap size={14} className="text-zinc-300 flex-shrink-0 mt-1" /> Deep Love &amp; Wealth Matrix</li>
                        <li className="flex gap-2 items-start text-white font-bold mt-2"><Zap size={14} className="text-fuchsia-400 flex-shrink-0 mt-1" /> Comprehensive PDF Download</li>
                        <li className="flex gap-2 items-start text-zinc-600 line-through decoration-zinc-700 mt-2"><Zap size={14} className="text-zinc-700 flex-shrink-0 mt-1" /> 10-Yr Daewoon &amp; 3D Amulet</li>
                      </ul>
                      <button onClick={() => { setSelectedPlan("fullyear"); setShowCheckout(true); }} className="w-full py-3 rounded-xl border border-zinc-700 hover:bg-zinc-800 transition-colors font-bold text-zinc-300">{t('select_plan', lang) || 'Select Plan'}</button>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <h2 className="text-3xl md:text-5xl font-black mb-4">
                    {t('unlock_your', lang) || 'Unlock Your'}{' '}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-blue-500 drop-shadow-md">
                      {t('beauty_blueprint_title', lang) || 'Beauty Blueprint'}
                    </span>
                  </h2>
                  <p className="text-pink-300 font-medium tracking-wide mb-6 text-lg">
                    {t('get_personalized', lang) || 'Get your personalized Cheongdam styling masterplan, including exact wardrobe color matching, salon hair dye formula, and 1:1 VIP Stylist Q&A.'}
                  </p>

                  <div className="max-w-2xl mx-auto mb-10 bg-black/40 border border-pink-500/20 rounded-2xl p-6 md:p-8 text-left shadow-[0_0_20px_rgba(236,72,153,0.05)]">
                    <div className="flex justify-between items-end border-b border-pink-500/10 pb-4 mb-4">
                      <div>
                        <div className="text-sm text-pink-400 font-bold tracking-widest uppercase mb-1">Premium PDF + Web Report</div>
                        <h3 className="text-2xl font-black text-white">{t('full_analysis', lang) || 'Full Personal Color Analysis'}</h3>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-zinc-500 line-through mb-1">$29.99</div>
                        <div className="text-3xl font-black text-white">$9.99</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 mt-6">
                      {[
                        'Exact 12-Season Classification',
                        'Unlocked 9-Pan Aura Swatches',
                        'Cheongdam Makeup & Lip Blueprint',
                        'Salon Hair Dye & Bleach Formula',
                        'Wardrobe Do’s & Don’ts Guide',
                        '1:1 Cheongdam Stylist VIP Concierge',
                      ].map((item, i) => (
                        <div key={i} className="flex items-center gap-3 text-sm md:text-base text-zinc-300 font-medium">
                          <svg className="w-5 h-5 text-pink-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                          </svg>
                          {item}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button
                      onClick={() => setShowCheckout(true)}
                      className="px-10 py-5 rounded-2xl bg-gradient-to-r from-pink-600 to-blue-600 hover:from-pink-500 hover:to-blue-500 text-white font-black text-xl transition-all shadow-[0_0_40px_rgba(236,72,153,0.5)] flex items-center justify-center gap-3 transform hover:scale-105"
                    >
                      <Lock size={18} /> Unlock Premium Report ($9.99)
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="max-w-4xl mx-auto">
              {activeTab === 'saju' ? <DeepDiveReport lang={lang} /> : activeTab === 'beauty' ? <BeautyDeepDiveReport lang={lang} /> : null}
            </div>
          )}
        </section>
      )}

      {/* Retention: Monthly Seoul Oracle Brief Newsletter */}
      <section className="py-20 px-6 relative z-10 max-w-4xl mx-auto text-center border-t border-white/5">
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-b from-zinc-900/80 to-black border border-violet-500/20 backdrop-blur-xl shadow-[0_0_50px_rgba(139,92,246,0.1)]">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-500/10 text-violet-300 text-xs font-bold border border-violet-500/20 mb-4 tracking-widest uppercase">
            <Sparkles size={14} /> The K-Oracle Seoul Brief
          </div>
          <h2 className="text-3xl sm:text-4xl font-black mb-3 text-white">Never Miss Your Cosmic Shifts</h2>
          <p className="text-zinc-400 max-w-xl mx-auto mb-8 text-sm sm:text-base leading-relaxed">
            Sent once a month on the 1st: Seoul Five-Element energy shifts, trending K-Pop idol compatibility drops, and Cheongdam K-Beauty picks.
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const email = e.target.elements.email.value?.trim();
              if (!email) return;
              setSubStatus('loading');
              setSubMessage('');
              try {
                const res = await fetch('/api/subscribe', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ email, lang, source: 'home_seoul_brief' }),
                });
                const data = await res.json();
                if (!res.ok || !data.success) {
                  setSubStatus('error');
                  setSubMessage(data.error || (lang === 'ko' ? '올바른 이메일 주소를 입력해 주세요.' : 'Please enter a valid email address.'));
                  return;
                }
                if (data.alreadySubscribed) {
                  setSubStatus('already');
                  setSubMessage(lang === 'ko' ? '이미 Seoul Brief 구독자입니다! 매월 1일 서울 오행 브리핑으로 찾아뵙겠습니다.' : 'You are already on the Seoul Brief list — look for us on the 1st of next month!');
                } else {
                  setSubStatus('success');
                  setSubMessage(lang === 'ko' ? '구독이 완료되었습니다! 매월 1일, 서울 오행 브리핑과 아이돌 궁합 스포트라이트를 보내드립니다.' : 'You are in! Your next K-Oracle Seoul Brief arrives on the 1st of the month.');
                }
                e.target.reset();
              } catch {
                setSubStatus('error');
                setSubMessage(lang === 'ko' ? '일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.' : 'Temporary connection error. Please try again in a moment.');
              }
            }}
            className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
          >
            <input
              type="email"
              name="email"
              required
              disabled={subStatus === 'loading'}
              placeholder="Enter your email address..."
              className="flex-grow px-5 py-3.5 rounded-xl bg-zinc-800/80 border border-zinc-700 text-white placeholder-zinc-500 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={subStatus === 'loading'}
              className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-bold text-sm tracking-wide transition-all shadow-lg shrink-0 disabled:opacity-60"
            >
              {subStatus === 'loading' ? (lang === 'ko' ? '등록 중...' : 'Joining...') : 'Join Free'}
            </button>
          </form>
          {subMessage && (
            <div className={`mt-4 max-w-md mx-auto px-4 py-2.5 rounded-xl text-xs font-semibold border ${
              subStatus === 'error'
                ? 'bg-red-950/50 border-red-500/30 text-red-300'
                : 'bg-emerald-950/50 border-emerald-500/30 text-emerald-300'
            }`}>
              {subMessage}
            </div>
          )}
          <p className="text-zinc-600 text-xs mt-4">1 email per month (1st of every month). Zero spam • 1-click unsubscribe anytime.</p>
        </div>
      </section>

      {/* Footer Section */}
      <footer className="mt-20 border-t border-white/10 bg-black py-16 px-6 relative z-10">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex flex-col items-center md:items-start">
            <span className="text-2xl font-black tracking-widest text-zinc-100 drop-shadow-md">K-ORACLE</span>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-6 mt-4 mb-2 text-zinc-400 text-sm font-semibold">
              <Link href="/about" className="hover:text-amber-300 transition-colors">About the Maison</Link>
              <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-white transition-colors">Terms &amp; Refund Policy</Link>
              <Link href="/contact" className="hover:text-white transition-colors">Contact &amp; Human Support</Link>
            </div>
            <p className="text-zinc-500 text-sm mt-2">&copy; {new Date().getFullYear()} K-Oracle. All rights reserved.</p>
            <p className="text-zinc-500 text-xs mt-1 max-w-md text-center md:text-left leading-relaxed">
              Automated AI-generated digital cultural entertainment reports (not live human counseling). One-time payments processed securely via Gumroad. Does not constitute financial, legal, or medical advice.
            </p>
          </div>

          <div className="flex flex-col items-center md:items-end text-sm text-zinc-400">
            <p className="mb-2">Need help decoding your destiny?</p>
            <a href="mailto:koraclesupport@gmail.com" className="text-fuchsia-400 hover:text-fuchsia-300 transition-colors font-bold flex items-center gap-2 bg-fuchsia-400/10 px-4 py-2 rounded-full border border-fuchsia-400/30">
              <Mail size={16} /> koraclesupport@gmail.com
            </a>
          </div>
        </div>
      </footer>

      <CheckoutModal
        isOpen={showCheckout}
        onClose={() => setShowCheckout(false)}
        activeTab={activeTab}
        selectedPlan={selectedPlan}
        onSuccess={() => {
          setShowCheckout(false);
          setHasPaid(true);
          setTimeout(() => {
            document.getElementById('premium-report')?.scrollIntoView({ behavior: 'smooth' });
          }, 100);
        }}
      />

      <LoginModal
        isOpen={showLogin}
        onClose={() => setShowLogin(false)}
      />

      {/* NEW BENCHMARKED FEATURE (ShMjK-Emhc8): Purchased Report Recovery Vault (내가 구매한 리포트 · 주문번호 복구) */}
      {showVault && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-[#121216] border border-amber-400/30 shadow-2xl p-6 sm:p-8 text-left relative animate-in fade-in zoom-in-95 duration-200">
            <button
              type="button"
              onClick={() => setShowVault(false)}
              className="absolute top-5 right-5 p-2 rounded-full bg-zinc-900 text-zinc-400 hover:text-white transition-colors"
              aria-label="Close vault"
            >
              <X size={18} />
            </button>

            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-400/40 flex items-center justify-center text-amber-300">
                <BookOpen size={18} />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-black text-white">
                  {lang === 'ko' ? '내가 구매한 리포트 보관함' : 'My Purchased Reports Vault'}
                </h3>
                <p className="text-xs text-zinc-400">
                  {lang === 'ko' ? '이 기기에 저장된 VIP 풀이서 재열람 및 주문번호 복구' : 'Reopen saved VIP scrolls on this device or recover via Order ID'}
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-2.5 max-h-56 overflow-y-auto">
              {recentHistory.length > 0 ? (
                recentHistory.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      if (item.type === 'saju') {
                        const parts = (item.cacheKey || '').split('_');
                        localStorage.setItem('purchasedPlan', item.plan || parts[1] || 'bundle');
                        if (item.dob || parts[2]) localStorage.setItem('userDob', item.dob || parts[2]);
                        if (item.name || parts[3]) localStorage.setItem('userName', item.name || parts[3]);
                        if (item.persona) localStorage.setItem('oraclePersona', item.persona);
                        if (item.focusTopic) localStorage.setItem('oracleFocusTopic', item.focusTopic);
                        localStorage.setItem('idolName', item.idolName || parts[4] || '');
                        setActiveTab('saju');
                        localStorage.setItem('purchasedProduct', 'saju');
                      } else {
                        if (item.tone) localStorage.setItem('userPersonalColor', item.tone);
                        if (item.dob) localStorage.setItem('userDob', item.dob);
                        setActiveTab('beauty');
                        localStorage.setItem('purchasedProduct', 'beauty');
                      }
                      localStorage.setItem('hasPaid', 'true');
                      setHasPaid(true);
                      setShowVault(false);
                      setTimeout(() => {
                        document.getElementById('premium-report')?.scrollIntoView({ behavior: 'smooth' });
                      }, 300);
                    }}
                    className="w-full p-3.5 rounded-2xl bg-zinc-900/90 hover:bg-zinc-800 border border-white/10 flex items-center justify-between gap-3 transition-colors text-left"
                  >
                    <div>
                      <div className="text-sm font-black text-white">
                        {item.type === 'saju' && item.plan === 'compatibility'
                          ? `${item.name} ❤️ ${item.idolName}`
                          : item.name}
                      </div>
                      <div className="text-[11px] text-zinc-400 mt-0.5 flex items-center gap-2">
                        <span>{item.type === 'saju' ? 'VIP Saju Scroll' : 'K-Beauty Masterplan'}</span>
                        {item.orderId && <span className="font-mono text-amber-300/90">• {item.orderId}</span>}
                      </div>
                    </div>
                    <span className="text-xs font-bold text-amber-300 shrink-0">{lang === 'ko' ? '열기 →' : 'Open →'}</span>
                  </button>
                ))
              ) : (
                <div className="p-4 rounded-2xl bg-zinc-900/60 border border-white/5 text-xs text-zinc-400 leading-relaxed">
                  {lang === 'ko'
                    ? '이 브라우저에 저장된 구매 리포트가 아직 없습니다. 다른 기기에서 결제하셨다면 아래 주문번호/영수증 복구를 이용하세요.'
                    : 'No VIP reports saved in this browser yet. If you purchased on another device, enter your Order ID or Gumroad receipt below.'}
                </div>
              )}
            </div>

            {/* Order Number Recovery Lookup ("주문번호로 열기") */}
            <div className="mt-5 pt-5 border-t border-white/10">
              <label className="block text-[11px] font-bold uppercase tracking-widest text-zinc-400 mb-2 flex items-center gap-1.5">
                <KeyRound size={12} className="text-amber-300" />
                {lang === 'ko' ? '주문번호로 열기 (KO-... 또는 Gumroad 영수증 번호)' : 'Open by Order ID (KO-... or Gumroad Receipt #)'}
              </label>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const code = lookupOrderId.trim();
                  if (!code) return;
                  const match = recentHistory.find(
                    (h) => (h.orderId && h.orderId.toLowerCase() === code.toLowerCase()) || (h.name && h.name.toLowerCase() === code.toLowerCase())
                  );
                  if (match) {
                    if (match.type === 'saju') {
                      localStorage.setItem('purchasedPlan', match.plan || 'bundle');
                      if (match.dob) localStorage.setItem('userDob', match.dob);
                      if (match.name) localStorage.setItem('userName', match.name);
                      setActiveTab('saju');
                      localStorage.setItem('purchasedProduct', 'saju');
                    } else {
                      if (match.tone) localStorage.setItem('userPersonalColor', match.tone);
                      setActiveTab('beauty');
                      localStorage.setItem('purchasedProduct', 'beauty');
                    }
                    localStorage.setItem('hasPaid', 'true');
                    setHasPaid(true);
                    setShowVault(false);
                    setTimeout(() => {
                      document.getElementById('premium-report')?.scrollIntoView({ behavior: 'smooth' });
                    }, 300);
                  } else {
                    setLookupMsg(
                      lang === 'ko'
                        ? `현재 기기에서 '${code}' 기록을 찾지 못했습니다. 기기를 변경하신 경우 아래 버튼으로 전담 고객센터에 영수증 이메일을 보내주시면 즉시 복구 링크를 발송해 드립니다.`
                        : `Order '${code}' was not found on this browser. Switched devices? Email your Gumroad receipt below for instant human recovery.`
                    );
                  }
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={lookupOrderId}
                  onChange={(e) => setLookupOrderId(e.target.value)}
                  placeholder="e.g. KO-M9X4K2 or Gumroad #"
                  className="flex-1 bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-xs shrink-0 transition-colors"
                >
                  {lang === 'ko' ? '열기' : 'Recover'}
                </button>
              </form>

              {lookupMsg && (
                <div className="mt-3 p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/30 text-xs text-emerald-100 space-y-2">
                  <p>{lookupMsg}</p>
                  <a
                    href={`mailto:koraclesupport@gmail.com?subject=${encodeURIComponent(`K-Oracle Report Recovery (${lookupOrderId.trim()})`)}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 text-black font-black text-[11px] hover:bg-emerald-400 transition-colors"
                  >
                    <Mail size={12} /> Request Instant Recovery (koraclesupport@gmail.com)
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
