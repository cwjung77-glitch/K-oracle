"use client";

import React, { useState } from 'react';
import { BookOpen, Sparkles, Palette, Check, ShieldCheck } from 'lucide-react';

const TABS = [
  {
    id: 'hanji',
    label: 'Hanji Saju Scroll',
    sub: '2027 + 10-Yr Daewoon',
    icon: BookOpen,
  },
  {
    id: 'talisman',
    label: '3D Gold Talisman',
    sub: '1:1 Folio & 9:16 Story',
    icon: Sparkles,
  },
  {
    id: 'beauty',
    label: '6-Page Couture PDF',
    sub: 'Cheongdam 12-Season',
    icon: Palette,
  },
];

const SAMPLE_SWATCHES = [
  { hex: '#C68B59', name: 'Rich Caramel' },
  { hex: '#B38B6D', name: 'Warm Taupe' },
  { hex: '#6B705C', name: 'Olive Branch' },
  { hex: '#005F73', name: 'Deep Teal' },
  { hex: '#D4AF37', name: 'Vintage Gold' },
  { hex: '#E97451', name: 'Burnt Sienna' },
];

export default function VipDossierShowcase() {
  const [active, setActive] = useState('hanji');

  return (
    <div className="max-w-5xl mx-auto mb-16 text-left">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-300 text-[11px] font-bold tracking-[0.2em] uppercase mb-3">
          <span>Inside the VIP Dossier</span>
        </div>
        <h3 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
          Preview Your Bespoke Edition <span className="font-serif italic font-normal text-amber-200">Before You Unlock</span>
        </h3>
        <p className="text-zinc-400 text-sm sm:text-base mt-2 max-w-2xl mx-auto">
          No generic text dumps. Every K-Oracle VIP edition is typeset as an heirloom digital keepsake — readable on web, downloadable as print-ready PDF, and shareable on social.
        </p>
      </div>

      {/* Selector Tabs */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3 max-w-2xl mx-auto mb-8">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = active === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActive(tab.id)}
              className={`p-3 sm:p-4 rounded-2xl border text-left transition-all ${
                isActive
                  ? 'bg-amber-500/15 border-amber-400/60 text-white shadow-[0_0_24px_rgba(245,158,11,0.12)]'
                  : 'bg-zinc-900/60 border-white/10 text-zinc-400 hover:border-white/25 hover:text-zinc-200'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <Icon size={15} className={isActive ? 'text-amber-300' : 'text-zinc-500'} />
                <span className="text-xs sm:text-sm font-black truncate">{tab.label}</span>
              </div>
              <div className="text-[10px] sm:text-xs text-zinc-400 truncate">{tab.sub}</div>
            </button>
          );
        })}
      </div>

      {/* Interactive Preview Stage */}
      <div className="rounded-3xl border border-amber-400/20 bg-gradient-to-b from-zinc-900/80 to-black p-5 sm:p-8 shadow-2xl">
        {active === 'hanji' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Mock Hanji Scroll Card */}
            <div className="lg:col-span-7 rounded-2xl bg-[#FAF4E8] text-[#1D1A16] p-6 sm:p-7 border-2 border-[#D6C7AD] shadow-xl relative overflow-hidden">
              <div className="flex items-center justify-between border-b border-[#DFD2BA] pb-4 mb-5">
                <div className="flex items-center gap-3">
                  <img
                    src="/images/report/persona-royal.jpg"
                    alt="Master Hyeon of Bukchon"
                    className="w-11 h-11 rounded-full object-cover border-2 border-[#1E2E52]"
                  />
                  <div>
                    <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#8A7557]">
                      ROYAL MANSERYEOK EDITION • SEOUL
                    </div>
                    <div className="text-sm font-black text-[#1D1A16]">Master Hyeon of Bukchon</div>
                  </div>
                </div>
                <div className="w-10 h-10 rounded-lg bg-[#B42C25] text-[#FAF4E8] border border-[#E5A93C] flex items-center justify-center font-serif font-black text-sm shadow-sm">
                  御命
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2 mb-5 text-center">
                {[
                  { label: 'HOUR', hanja: '丙午', sub: 'Fire' },
                  { label: 'DAY', hanja: '己未', sub: 'Earth ★', highlight: true },
                  { label: 'MONTH', hanja: '丙寅', sub: 'Wood' },
                  { label: 'YEAR', hanja: '甲申', sub: 'Metal' },
                ].map((p) => (
                  <div
                    key={p.label}
                    className={`p-2.5 rounded-xl border ${
                      p.highlight
                        ? 'bg-[#1E2E52] text-[#FAF4E8] border-[#C99B3B]'
                        : 'bg-[#FFFDF8] text-[#1D1A16] border-[#E4D7BF]'
                    }`}
                  >
                    <div className="text-[9px] font-bold tracking-widest opacity-70">{p.label}</div>
                    <div className="text-lg sm:text-xl font-serif font-black my-0.5">{p.hanja}</div>
                    <div className="text-[10px] opacity-80">{p.sub}</div>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-[#FFFDF8] border border-[#E4D7BF]">
                <div className="text-[10px] font-bold uppercase tracking-widest text-[#B42C25] mb-1">
                  2027 — 2036 DAEWOON TURNING POINT
                </div>
                <p className="text-xs sm:text-sm text-[#3A332B] leading-relaxed font-serif">
                  &ldquo;Your Yin Earth Day Master enters a decade of luminous Harvest &amp; Authority. Months 4, 8, and 11 mark decisive career and financial openings — align with warm Wood and Fire timing.&rdquo;
                </p>
              </div>
            </div>

            {/* Deliverables Copy */}
            <div className="lg:col-span-5 space-y-4">
              <div className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
                Included in 2027 + 10-Yr Daewoon VIP
              </div>
              <h4 className="text-2xl font-black text-white leading-snug">
                Hanji Scroll Web Reading + Print-Ready PDF
              </h4>
              <ul className="space-y-2.5 text-sm text-zinc-300">
                {[
                  'True Solar Time (-30m) & Night Rat Hour precision',
                  '80-Year Daewoon (8 Cycles) interactive timeline',
                  'Studio AI voice greeting from Master Hyeon, Sora, or Haru',
                  '7-Day Daily Opening Ritual checklist + 1:1 Master Q&A',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check size={15} className="text-amber-400 shrink-0 mt-1" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2 flex items-center gap-2 text-xs text-zinc-500">
                <ShieldCheck size={14} className="text-emerald-400" />
                <span>One-time payment • Zero recurring subscription</span>
              </div>
            </div>
          </div>
        )}

        {active === 'talisman' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6 flex justify-center">
              <div className="w-64 rounded-[28px] bg-gradient-to-b from-[#17130B] via-[#0C0B0E] to-[#151008] border-2 border-amber-400/70 p-6 text-center shadow-[0_0_50px_rgba(245,158,11,0.22)] relative">
                <div className="text-[10px] tracking-[0.25em] text-amber-300/80 uppercase mb-3">
                  EARTH • 戊己土
                </div>
                <div className="font-serif text-4xl font-black text-transparent bg-clip-text bg-gradient-to-b from-amber-200 via-yellow-400 to-amber-600 leading-tight tracking-widest my-4">
                  일<br />취<br />월<br />장
                </div>
                <div className="inline-block px-2 py-1 rounded bg-[#B42C25] text-[#FAF4E8] text-[10px] font-serif font-bold border border-amber-300/50 mb-4">
                  天命之印
                </div>
                <div className="text-xs font-black tracking-[0.18em] text-amber-300 uppercase">
                  GROWING TOGETHER
                </div>
                <div className="text-[10px] text-zinc-400 mt-1">K-ORACLE // 2027 COLLECTION</div>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <div className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
                Collectible Digital Keepsake
              </div>
              <h4 className="text-2xl font-black text-white leading-snug">
                Interactive 3D Holographic Talisman + SNS Cards
              </h4>
              <ul className="space-y-2.5 text-sm text-zinc-300">
                {[
                  '360° interactive holographic gold foil talisman tailored to your Day Master',
                  '1-Click export as 9:16 Instagram/TikTok Story Wallpaper',
                  'Authentic Korean Hangul 1:1 Joseon Folio Card (서울 사주 화첩)',
                  'Includes your personal Lucky Direction & Daily Power Hour',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check size={15} className="text-amber-400 shrink-0 mt-1" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {active === 'beauty' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Mock Cheongdam Ivory Couture PDF Spread */}
            <div className="lg:col-span-7 rounded-2xl bg-[#FBF8F3] text-[#1E1A1D] p-6 sm:p-7 border-2 border-[#E2D6C8] shadow-xl">
              <div className="flex items-center justify-between border-b border-[#E6DACB] pb-4 mb-5">
                <div className="flex items-center gap-3">
                  <img
                    src="/images/report/persona-cheongdam.jpg"
                    alt="Director Sora of Cheongdam"
                    className="w-11 h-11 rounded-full object-cover border-2 border-[#2E6F64]"
                  />
                  <div>
                    <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#2E6F64]">
                      CHEONGDAM ATELIER • 6-PAGE COUTURE PDF
                    </div>
                    <div className="text-sm font-black text-[#1E1A1D]">Director Sora • Autumn Warm</div>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#9D174D]/10 text-[#9D174D] text-[10px] font-bold uppercase tracking-wider">
                  12-Season VIP
                </span>
              </div>

              <div className="text-[10px] font-bold uppercase tracking-widest text-[#7A6F67] mb-2.5">
                SIGNATURE 6-COLOR AURA SWATCHES (EXACT HEX)
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-5">
                {SAMPLE_SWATCHES.map((sw) => (
                  <div key={sw.hex} className="text-center">
                    <div
                      className="w-full h-10 rounded-lg border border-black/10 shadow-inner mb-1"
                      style={{ backgroundColor: sw.hex }}
                    />
                    <div className="text-[9px] font-bold text-[#1E1A1D] truncate">{sw.name}</div>
                    <div className="text-[8px] font-mono text-[#7A6F67]">{sw.hex}</div>
                  </div>
                ))}
              </div>

              <div className="p-3.5 rounded-xl bg-white border border-[#E6DACB] flex items-center justify-between text-xs">
                <div>
                  <div className="text-[9px] font-bold uppercase tracking-widest text-[#9D174D]">SALON HAIR FORMULA CARD</div>
                  <div className="font-bold text-[#1E1A1D] mt-0.5">Chestnut Espresso Gloss • Level 6 • 10 Vol</div>
                </div>
                <span className="text-[10px] font-mono text-[#2E6F64] font-bold">PAGE 04 / 06</span>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="text-xs font-bold uppercase tracking-[0.2em] text-pink-300">
                Cheongdam K-Beauty VIP ($9.99)
              </div>
              <h4 className="text-2xl font-black text-white leading-snug">
                6-Page Vogue-Style Ivory Lookbook PDF
              </h4>
              <ul className="space-y-2.5 text-sm text-zinc-300">
                {[
                  'Exact 12-season facial undertone diagnosis & celebrity twin',
                  'Unlocked 9-Pan Aura Palette with HEX codes & Avoid list',
                  'K-Beauty Olive Young / Sephora makeup & lip tint recipe',
                  'Printable Salon Hair Dye & Toner Formula Card + 1:1 Stylist Q&A',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check size={15} className="text-pink-400 shrink-0 mt-1" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
