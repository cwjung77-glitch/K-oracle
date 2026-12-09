"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { Sparkles, Heart, ArrowRight } from 'lucide-react';
import { getSajuFromDate } from '@/utils/zodiac';
import { trackEvent } from '@/utils/analytics';

const GENERATES = {
  Wood: 'Fire',
  Fire: 'Earth',
  Earth: 'Metal',
  Metal: 'Water',
  Water: 'Wood',
};

const CONTROLS = {
  Wood: 'Earth',
  Earth: 'Water',
  Water: 'Fire',
  Fire: 'Metal',
  Metal: 'Wood',
};

function computeQuickMatch(userDob, idolDob, idolElement) {
  const userSaju = getSajuFromDate(userDob);
  if (!userSaju) return null;

  const myElem = userSaju.day.element || 'Earth';
  const theirElem = idolElement || 'Fire';

  let baseScore = 78;
  let badge = 'Cosmic Resonance';
  let summary = `Your ${myElem} Day Master meets ${theirElem} energy with intriguing balance and steady curiosity.`;

  if (GENERATES[myElem] === theirElem) {
    baseScore = 91;
    badge = 'Destined Supporters (상생)';
    summary = `Your ${myElem} energy naturally fuels their ${theirElem} aura — you bring out their brightest confidence and effortless warmth.`;
  } else if (GENERATES[theirElem] === myElem) {
    baseScore = 93;
    badge = 'Soul Nourishers (상생)';
    summary = `Their ${theirElem} Day Master directly energizes your ${myElem} core — being around them feels inspiring, protective, and uplifting.`;
  } else if (myElem === theirElem) {
    baseScore = 86;
    badge = 'Mirror Twin Flames (비화)';
    summary = `Sharing the same ${myElem} core element creates instant telepathic understanding — you finish each other's thoughts before speaking.`;
  } else if (CONTROLS[myElem] === theirElem || CONTROLS[theirElem] === myElem) {
    baseScore = 76;
    badge = 'Magnetic Polarity (상극 끌림)';
    summary = `${myElem} and ${theirElem} create electric push-pull chemistry — high spark, intense curiosity, and unforgettable tension.`;
  }

  const hash = (userDob + idolDob).split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const variance = (hash % 9) - 3;
  const score = Math.min(99, Math.max(68, baseScore + variance));

  return {
    score,
    badge,
    summary,
    myElem,
    myHanja: userSaju.day.hanja,
    myStem: userSaju.day.stem,
  };
}

export default function IdolQuickMatchWidget({ member, group, idolDob, idolElement, idolDayHanja }) {
  const [userDob, setUserDob] = useState('');
  const [matchResult, setMatchResult] = useState(null);

  const handleQuickCheck = (e) => {
    e.preventDefault();
    if (!userDob) return;
    const res = computeQuickMatch(userDob, idolDob, idolElement);
    if (!res) return;
    setMatchResult(res);
    try {
      localStorage.setItem('userDob', userDob);
    } catch {}
    trackEvent('idol_quick_match', {
      idol_name: member,
      idol_group: group,
      score: res.score,
      my_element: res.myElem,
    });
  };

  return (
    <section className="mb-14 bg-gradient-to-br from-violet-950/50 via-zinc-900/90 to-black p-6 sm:p-8 rounded-3xl border border-violet-500/30 shadow-[0_0_40px_rgba(139,92,246,0.12)]">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-violet-300 mb-2">
        <Sparkles size={14} className="text-yellow-400" />
        <span>Instant 3-Second Free Chemistry Check</span>
      </div>
      <h3 className="text-2xl sm:text-3xl font-black text-white mb-2">
        Check Your Saju Chemistry with {member}
      </h3>
      <p className="text-sm text-zinc-400 mb-5">
        Enter just your birth date below to reveal your live Five-Element resonance score with {member} ({idolDayHanja} • {idolElement}).
      </p>

      <form onSubmit={handleQuickCheck} className="flex flex-col sm:flex-row gap-3">
        <input
          type="date"
          value={userDob}
          onChange={(e) => setUserDob(e.target.value)}
          required
          aria-label="Your Birth Date"
          className="flex-1 bg-black/70 border border-white/15 rounded-xl px-4 py-3.5 text-white text-sm focus:outline-none focus:border-violet-400 [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert"
        />
        <button
          type="submit"
          className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 hover:opacity-95 text-white font-black text-sm tracking-wide transition-all shadow-lg flex items-center justify-center gap-2 shrink-0"
        >
          <Heart size={16} className="fill-white" />
          <span>Reveal Free Score</span>
        </button>
      </form>

      {matchResult && (
        <div className="mt-6 p-5 sm:p-6 rounded-2xl bg-black/70 border border-yellow-500/40 animate-in fade-in duration-300">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div>
              <span className="inline-block px-2.5 py-1 rounded-full bg-yellow-500/15 border border-yellow-500/30 text-yellow-300 text-[11px] font-bold uppercase tracking-wider mb-2">
                {matchResult.badge}
              </span>
              <div className="text-sm text-zinc-300">
                Your Day Master: <strong className="text-white">{matchResult.myHanja} — {matchResult.myStem}</strong>
              </div>
            </div>
            <div className="text-left sm:text-right">
              <div className="text-4xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-pink-400 to-violet-400">
                {matchResult.score}%
              </div>
              <div className="text-[11px] text-zinc-400 uppercase tracking-widest font-bold">Cosmic Resonance</div>
            </div>
          </div>

          <p className="text-sm sm:text-base text-zinc-200 leading-relaxed mt-4 mb-5">
            {matchResult.summary}
          </p>

          <Link
            href={`/?partnerName=${encodeURIComponent(member)}&partnerDob=${idolDob}&userDob=${encodeURIComponent(userDob)}`}
            onClick={() => trackEvent('idol_quick_match_cta_click', { idol_name: member, score: matchResult.score })}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-yellow-500 hover:bg-yellow-400 text-black font-black text-sm transition-all shadow-lg"
          >
            <span>Open Full Chemistry Card &amp; 3D Amulet with {member}</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      )}
    </section>
  );
}
