'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Share2, Sparkles, Heart, ArrowRight, Check } from 'lucide-react';
import { idolsDB } from '@/data/idols';

const REACTION_OPTIONS = [
  { key: 'heart', emoji: '❤️', label: 'Love', activeRing: 'bg-red-500/20 border-red-500 border-2', hoverRing: 'group-hover:border-red-500', textColor: 'text-red-400' },
  { key: 'fire', emoji: '🔥', label: 'Accurate', activeRing: 'bg-orange-500/20 border-orange-500 border-2', hoverRing: 'group-hover:border-orange-500', textColor: 'text-orange-400' },
  { key: 'sparkle', emoji: '✨', label: 'Inspiring', activeRing: 'bg-yellow-500/20 border-yellow-500 border-2', hoverRing: 'group-hover:border-yellow-500', textColor: 'text-yellow-400' },
  { key: 'shock', emoji: '😲', label: 'Mind-blown', activeRing: 'bg-blue-500/20 border-blue-500 border-2', hoverRing: 'group-hover:border-blue-500', textColor: 'text-blue-400' },
];

export default function BlogEngagement({ title, slug }) {
  const router = useRouter();
  const [reactions, setReactions] = useState({ heart: 0, fire: 0, sparkle: 0, shock: 0 });
  const [userReaction, setUserReaction] = useState(null);
  const [isReacting, setIsReacting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [quickName, setQuickName] = useState('');
  const [quickDob, setQuickDob] = useState('');

  // Automatically detect which idol from idolsDB this blog post is about!
  const matchedIdol = useMemo(() => {
    const slugLower = (slug || '').toLowerCase();
    const titleLower = (title || '').toLowerCase();
    return (
      idolsDB.find((idol) => {
        const member = idol.name.split(' (')[0].toLowerCase().replace(/[^a-z0-9]/g, '-');
        const group = (idol.name.match(/\((.*?)\)/)?.[1] || '').toLowerCase().replace(/[^a-z0-9]/g, '-');
        return (
          (member.length >= 2 && slugLower.includes(member) && (!group || slugLower.includes(group))) ||
          (member.length >= 3 && titleLower.includes(idol.name.split(' (')[0].toLowerCase()))
        );
      }) || idolsDB[0]
    );
  }, [slug, title]);

  useEffect(() => {
    let cancelled = false;
    const savedReaction = localStorage.getItem(`reaction_real_${slug}`);
    if (savedReaction) setUserReaction(savedReaction);

    const savedName = localStorage.getItem('userName');
    const savedDob = localStorage.getItem('userDob');
    if (savedName) setQuickName(savedName);
    if (savedDob) setQuickDob(savedDob);

    if (slug) {
      fetch(`/api/reactions?slug=${encodeURIComponent(slug)}`)
        .then((res) => res.json())
        .then((data) => {
          if (!cancelled && data?.success && data?.counts) {
            setReactions(data.counts);
          }
        })
        .catch(() => {});
    }

    return () => {
      cancelled = true;
    };
  }, [slug]);

  const handleReact = async (type) => {
    if (isReacting || !slug) return;
    setIsReacting(true);

    const previousType = userReaction;
    const nextType = previousType === type ? null : type;

    // Optimistic UI update
    setUserReaction(nextType);
    setReactions((prev) => {
      const updated = { ...prev };
      if (previousType) updated[previousType] = Math.max(0, (updated[previousType] || 0) - 1);
      if (nextType) updated[nextType] = (updated[nextType] || 0) + 1;
      return updated;
    });

    try {
      if (nextType) {
        localStorage.setItem(`reaction_real_${slug}`, nextType);
      } else {
        localStorage.removeItem(`reaction_real_${slug}`);
      }

      const res = await fetch('/api/reactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, type: nextType, previousType }),
      });
      const data = await res.json();
      if (data?.success && data?.counts) {
        setReactions(data.counts);
      }
    } catch (err) {
      console.error('Reaction sync error:', err);
    } finally {
      setIsReacting(false);
    }
  };

  const handleShare = async (platform) => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    const isBeauty = (slug || '').includes('personal-color') || (slug || '').includes('beauty');
    const idolTag = (matchedIdol?.name?.split(' (')[0] || '').replace(/[^a-zA-Z0-9]/g, '');
    const hashtags = ['KOracle', 'KPOP', isBeauty ? 'KBeauty' : 'KoreanSaju', idolTag].filter(Boolean).join(',');
    const shareText = `${title} ✨`;

    if (platform === 'twitter') {
      window.open(
        `https://x.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(url)}&hashtags=${encodeURIComponent(hashtags)}`,
        '_blank',
        'noopener,noreferrer'
      );
    } else if (platform === 'facebook') {
      window.open(
        `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
        '_blank',
        'noopener,noreferrer'
      );
    } else if (platform === 'native') {
      if (typeof navigator !== 'undefined' && navigator.share) {
        try {
          await navigator.share({ title, text: shareText, url });
          return;
        } catch {
          // User canceled share sheet
          return;
        }
      }
      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
      } catch {
        alert('Link copied!');
      }
    }
  };

  const handleQuickCompatibility = (e) => {
    e.preventDefault();
    if (!quickDob) {
      alert('Please enter your birth date to test your compatibility!');
      return;
    }
    localStorage.setItem('userName', quickName || 'VIP Fan');
    localStorage.setItem('userDob', quickDob);
    localStorage.setItem('idolName', matchedIdol.name);
    localStorage.setItem('purchasedProduct', 'saju');
    router.push(`/?tab=saju&partnerName=${encodeURIComponent(matchedIdol.name)}&userDob=${encodeURIComponent(quickDob)}`);
  };

  const totalReactions = (reactions.heart || 0) + (reactions.fire || 0) + (reactions.sparkle || 0) + (reactions.shock || 0);

  return (
    <div className="py-10 mt-10 border-t border-zinc-800 space-y-10">
      {/* 3-Second Inline Idol Compatibility Funnel Widget */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-violet-950/50 via-zinc-900 to-fuchsia-950/40 border border-violet-500/40 shadow-[0_0_40px_rgba(139,92,246,0.15)]">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/20 border border-violet-500/30 text-violet-300 text-xs font-bold uppercase tracking-widest mb-2">
              <Sparkles size={13} /> 3-Second Instant Saju Match
            </div>
            <h3 className="text-2xl font-black text-white flex items-center gap-2 flex-wrap">
              Test Your Cosmic Compatibility with <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-pink-400">{matchedIdol.name}</span>
            </h3>
            <p className="text-zinc-400 text-sm mt-1">
              Enter your birth date below to calculate your Korean Four Pillars synergy &amp; full group ranking with {matchedIdol.name}.
            </p>
          </div>
        </div>

        <form onSubmit={handleQuickCompatibility} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={quickName}
            onChange={(e) => setQuickName(e.target.value)}
            placeholder="Your Name (e.g. Sarah)"
            className="px-4 py-3.5 rounded-xl bg-black/60 border border-white/10 text-white placeholder-zinc-500 text-sm focus:outline-none focus:border-violet-400"
          />
          <input
            type="date"
            value={quickDob}
            onChange={(e) => setQuickDob(e.target.value)}
            required
            className="px-4 py-3.5 rounded-xl bg-black/60 border border-white/10 text-white text-sm focus:outline-none focus:border-violet-400 [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert"
          />
          <button
            type="submit"
            className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg transition-all"
          >
            <Heart size={16} className="fill-white" /> Check Match % <ArrowRight size={16} />
          </button>
        </form>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-center gap-8">
        {/* Real Server-Backed Emoji Reactions with Zero-Hide UX */}
        <div className="flex flex-col items-center md:items-start gap-3">
          <div className="flex items-center gap-2.5">
            <span className="text-zinc-400 font-bold text-sm uppercase tracking-wider">React to this analysis</span>
            <span className="text-xs text-zinc-500">
              {totalReactions > 0 ? `• ${totalReactions.toLocaleString()} reactions` : '• Be the first to react'}
            </span>
          </div>
          <div className="flex gap-4">
            {REACTION_OPTIONS.map((opt) => {
              const count = reactions[opt.key] || 0;
              const isSelected = userReaction === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  disabled={isReacting}
                  onClick={() => handleReact(opt.key)}
                  aria-label={`React with ${opt.label}`}
                  title={isSelected ? `Remove ${opt.label}` : opt.label}
                  className={`flex flex-col items-center gap-1.5 group transition-all ${
                    isSelected ? 'scale-110' : userReaction ? 'opacity-70 hover:opacity-100 hover:scale-105' : 'hover:scale-110'
                  }`}
                >
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl transition-all ${
                      isSelected ? opt.activeRing : `bg-zinc-900 border border-zinc-800 ${opt.hoverRing}`
                    }`}
                  >
                    {opt.emoji}
                  </div>
                  {count > 0 ? (
                    <span className={`text-xs font-mono ${isSelected ? `${opt.textColor} font-bold` : 'text-zinc-400'}`}>
                      {count.toLocaleString()}
                    </span>
                  ) : (
                    <span className="text-[10px] text-zinc-600 group-hover:text-zinc-400 transition-colors">
                      {opt.label}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Enhanced Share Buttons (X with hashtags, Facebook with label, Native/Copy toast) */}
        <div className="flex flex-col items-center md:items-end gap-3">
          <span className="text-zinc-400 font-bold text-sm uppercase tracking-wider">Share with fandom</span>
          <div className="flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => handleShare('twitter')}
              aria-label="Share on X / Twitter"
              className="px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-black hover:border-zinc-500 text-zinc-200 hover:text-white transition-colors font-bold text-sm flex items-center gap-2"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
              Post on X
            </button>
            <button
              type="button"
              onClick={() => handleShare('facebook')}
              aria-label="Share on Facebook"
              className="px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-[#1877F2] hover:border-[#1877F2] text-zinc-200 hover:text-white transition-colors font-bold text-sm flex items-center gap-2"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" /></svg>
              Facebook
            </button>
            <button
              type="button"
              onClick={() => handleShare('native')}
              aria-label="Copy link or share"
              className="px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-zinc-700 text-zinc-200 hover:text-white transition-colors font-bold text-sm flex items-center gap-2"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
              {copied ? 'Copied!' : 'Share'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
