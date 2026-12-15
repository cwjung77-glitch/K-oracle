"use client";
import { idolsDB } from '../../data/idols';
import { getSajuFromDate } from '../../utils/zodiac';
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Heart, Sparkles, RefreshCw, Star, Download, Share2, Trophy, Target, Search, Lock, BookmarkPlus, Trash2, Compass, Image as ImageIcon } from 'lucide-react';
import { toPng } from 'html-to-image';
import HolographicTalismanCard from '../ui/HolographicTalismanCard';
import { trackEvent } from '../../utils/analytics';

function extractElementFromStem(stemStr = '') {
  if (stemStr.includes('Wood')) return 'Wood';
  if (stemStr.includes('Fire')) return 'Fire';
  if (stemStr.includes('Earth')) return 'Earth';
  if (stemStr.includes('Metal')) return 'Metal';
  if (stemStr.includes('Water')) return 'Water';
  return 'Fire';
}

function computePairCompatibility(userDob, userSaju, targetName, targetDob) {
  const targetSaju = getSajuFromDate(targetDob, '12:00', { useTrueSolarTime: false, useYajasi: true });
  const elements = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];

  let myElem = userSaju ? extractElementFromStem(userSaju.day.stem) : 'Fire';
  let theirElem = targetSaju ? extractElementFromStem(targetSaju.day.stem) : 'Water';

  let userHash = 0;
  for (let i = 0; i < (userDob || '').length; i++) userHash = userDob.charCodeAt(i) + ((userHash << 5) - userHash);
  userHash = Math.abs(userHash);

  let idolHash = 0;
  const targetStr = (targetName || '') + (targetDob || '');
  for (let i = 0; i < targetStr.length; i++) idolHash = targetStr.charCodeAt(i) + ((idolHash << 5) - idolHash);
  idolHash = Math.abs(idolHash);

  if (!userSaju) myElem = elements[userHash % 5];
  if (!targetSaju) theirElem = elements[idolHash % 5];

  const elementCycle = { Wood: 0, Fire: 1, Earth: 2, Metal: 3, Water: 4 };
  const myIndex = elementCycle[myElem];
  const theirIndex = elementCycle[theirElem];

  let baseScore = 76;
  let relationship = 'Balanced Harmony';

  if (myIndex === theirIndex) {
    baseScore = 84;
    relationship = 'Similar Souls';
  } else if ((myIndex + 1) % 5 === theirIndex || (theirIndex + 1) % 5 === myIndex) {
    baseScore = 93;
    relationship = 'Destined Supporters';
  } else {
    baseScore = 74;
    relationship = 'Magnetic Polarity';
  }

  const combinedHash = Math.abs(userHash ^ idolHash);
  const variance = (combinedHash % 11) - 4;
  const score = Math.min(99, Math.max(62, baseScore + variance));

  return { score, relationship, myElem, theirElem, targetSaju, combinedHash };
}

export default function SajuCompatibility({ onUnlockPremium }) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const [userName, setUserName] = useState('');
  const [dob, setDob] = useState('');
  const [time, setTime] = useState('12:00');
  const [timeUnknown, setTimeUnknown] = useState(false);
  const [gender, setGender] = useState('female');

  // Benchmarked from /v23/ & /v33/ & ShMjK-Emhc8: Manseryeok Precision Controls + Oracle Voice Persona + Fixed-Choice Safe Focus Topic + Multi-Profile Local Archive
  const [useTrueSolarTime, setUseTrueSolarTime] = useState(true);
  const [useYajasi, setUseYajasi] = useState(true);
  const [persona, setPersona] = useState('royal');
  const [focusTopic, setFocusTopic] = useState('chem_romance');
  const [savedProfiles, setSavedProfiles] = useState([]);

  const [matchType, setMatchType] = useState('idol');
  const [customName, setCustomName] = useState('');
  const [customDob, setCustomDob] = useState('');
  const [customTime, setCustomTime] = useState('12:00');
  const [customTimeUnknown, setCustomTimeUnknown] = useState(false);
  const [customGender, setCustomGender] = useState('male');

  const [searchQuery, setSearchQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [quickPickGroup, setQuickPickGroup] = useState('TOP');
  const searchRef = useRef(null);
  const [selectedIdol, setSelectedIdol] = useState(idolsDB[0]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setUserName(localStorage.getItem('userName') || '');
      setDob(localStorage.getItem('userDob') || '');
      setTime(localStorage.getItem('userTime') || '12:00');
      setGender(localStorage.getItem('userGender') || 'female');
      setUseTrueSolarTime(localStorage.getItem('useTrueSolarTime') !== 'false');
      setUseYajasi(localStorage.getItem('useYajasi') !== 'false');
      setPersona(localStorage.getItem('oraclePersona') || 'royal');
      const savedFocus = localStorage.getItem('oracleFocusTopic');
      const validChemTopics = ['chem_romance', 'chem_soulmate', 'chem_tension', 'chem_timing'];
      setFocusTopic(validChemTopics.includes(savedFocus) ? savedFocus : 'chem_romance');

      try {
        const stored = JSON.parse(localStorage.getItem('kOracleProfiles') || '[]');
        if (Array.isArray(stored)) setSavedProfiles(stored);
      } catch (e) {}

      const params = new URLSearchParams(window.location.search);
      const partnerName = params.get('partnerName');
      const partnerDob = params.get('partnerDob');
      const autoDob = params.get('userDob');
      if (autoDob) {
        setDob(autoDob);
        localStorage.setItem('userDob', autoDob);
      }
      if (partnerName) {
        const matched = idolsDB.find(
          (i) => i.name.toLowerCase() === partnerName.toLowerCase() || i.name.toLowerCase().includes(partnerName.toLowerCase())
        );
        if (matched) {
          setSelectedIdol(matched);
          setMatchType('idol');
          localStorage.setItem('idolName', matched.name);
        } else if (partnerDob) {
          setMatchType('custom');
          setCustomName(partnerName);
          setCustomDob(partnerDob);
          localStorage.setItem('idolName', partnerName);
        }
      }
    }
  }, []);

  useEffect(() => {
    if (dob) localStorage.setItem('userDob', dob);
    if (userName) localStorage.setItem('userName', userName);
  }, [dob, userName]);

  const handleSaveProfile = () => {
    if (!userName.trim() || !dob) {
      alert('Enter a name and birth date first to save to your Cosmic Archive.');
      return;
    }
    const newProfile = {
      id: `${userName.trim()}_${dob}`,
      name: userName.trim(),
      dob,
      time: timeUnknown ? 'Unknown' : time,
      gender,
    };
    const updated = [newProfile, ...savedProfiles.filter((p) => p.id !== newProfile.id)].slice(0, 8);
    setSavedProfiles(updated);
    localStorage.setItem('kOracleProfiles', JSON.stringify(updated));
  };

  const handleLoadProfile = (profile) => {
    setUserName(profile.name);
    setDob(profile.dob);
    if (profile.time === 'Unknown') {
      setTimeUnknown(true);
    } else {
      setTimeUnknown(false);
      setTime(profile.time || '12:00');
    }
    setGender(profile.gender || 'female');
  };

  const handleDeleteProfile = (id) => {
    const updated = savedProfiles.filter((p) => p.id !== id);
    setSavedProfiles(updated);
    localStorage.setItem('kOracleProfiles', JSON.stringify(updated));
  };

  const filteredIdols = useMemo(() => {
    if (!searchQuery) return idolsDB.slice(0, 8);
    return idolsDB.filter((idol) => idol.name.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 8);
  }, [searchQuery]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) setIsDropdownOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const [isDownloading, setIsDownloading] = useState(false);
  const [isDownloadingSquare, setIsDownloadingSquare] = useState(false);

  const exportCardById = async (elementId, filename, bgHex, setBusy) => {
    const card = document.getElementById(elementId);
    if (!card) return;
    setBusy(true);
    try {
      // Offscreen cards are already full-HD 1080px wide; pixelRatio 1 avoids 4.5MB server limits & renders crisply
      const dataUrl = await toPng(card, {
        cacheBust: true,
        pixelRatio: 1,
        backgroundColor: bgHex,
        style: { transform: 'scale(1)', transformOrigin: 'top left' },
      });

      // Direct client-side Blob download (instant, zero Vercel 4.5MB payload failures)
      const blob = await (await fetch(dataUrl)).blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename.replace(/\.jpg$/i, '.png');
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    } catch (err) {
      console.error('Card export error:', err);
      alert("Failed to download image. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadImage = () =>
    exportCardById('ig-story-card', `k-oracle-story-${(userName || 'match').replace(/\s+/g, '-')}.jpg`, '#09090b', setIsDownloading);

  const handleDownloadSquareFolio = () =>
    exportCardById('square-folio-card', `k-oracle-myeongsik-${(userName || 'folio').replace(/\s+/g, '-')}.jpg`, '#FAF4E8', setIsDownloadingSquare);

  const runCompatibilityForTarget = (targetObj, isInstantSwitch = false) => {
    const effectiveName = userName || 'VIP Explorer';
    if (!dob) {
      alert("Please enter your birth date.");
      return;
    }
    if (!userName) setUserName(effectiveName);

    if (!isInstantSwitch) setLoading(true);
    localStorage.setItem('userDob', dob);
    localStorage.setItem('userTime', timeUnknown ? 'Unknown' : time);
    localStorage.setItem('userGender', gender);
    localStorage.setItem('userName', effectiveName);
    localStorage.setItem('useTrueSolarTime', String(useTrueSolarTime));
    localStorage.setItem('useYajasi', String(useYajasi));
    localStorage.setItem('oraclePersona', persona);
    localStorage.setItem('oracleFocusTopic', focusTopic);

    const targetName = targetObj.name;
    const targetDob = targetObj.dob;
    localStorage.setItem('idolName', targetName);

    const userSaju = getSajuFromDate(dob, timeUnknown ? 'Unknown' : time, { useTrueSolarTime, useYajasi });
    const pair = computePairCompatibility(dob, userSaju, targetName, targetDob);
    const { score, relationship, myElem, theirElem, targetSaju, combinedHash } = pair;

    const targetGroup = targetName.match(/\((.*?)\)/)?.[1] || '';
    let groupLeaderboard = [];
    if (matchType === 'idol' && targetGroup) {
      const groupMembers = idolsDB.filter((i) => {
        const g = i.name.match(/\((.*?)\)/)?.[1] || '';
        return g.toLowerCase() === targetGroup.toLowerCase();
      });
      if (groupMembers.length > 1) {
        groupLeaderboard = groupMembers
          .map((member) => {
            const mPair = computePairCompatibility(dob, userSaju, member.name, member.dob);
            return {
              idol: member,
              memberName: member.name.split(' (')[0],
              score: mPair.score,
              elem: mPair.theirElem,
              dayMaster: mPair.targetSaju?.day?.stem || mPair.theirElem,
              relationship: mPair.relationship,
            };
          })
          .sort((a, b) => b.score - a.score);
      }
    }

    const descriptions = {
      'Similar Souls': `Both of you resonate on the ${myElem} frequency (${userSaju?.day?.stem || myElem} & ${targetSaju?.day?.stem || theirElem}). In Korean Saju, this Mirror Pillar bond creates effortless telepathy and unshakeable emotional comfort.`,
      'Destined Supporters': `A true Generating Cycle (상생)! Your ${userSaju?.day?.stem || myElem} Day Master and their ${targetSaju?.day?.stem || theirElem} Day Master feed each other's aura—creating soulmate-level inspiration, luck, and protection.`,
      'Magnetic Polarity': `Your ${userSaju?.day?.stem || myElem} energy and their ${targetSaju?.day?.stem || theirElem} energy form a high-voltage Yin-Yang attraction. What begins as thrilling contrast matures into an addictive, unforgettable bond.`,
      'Balanced Harmony': `Your Four Pillars weave together with natural grace. Your ${myElem} core and their ${theirElem} essence balance each other's blind spots.`,
    };

    const dynamics = {
      chemistry: score >= 85 ? 'High natural chemistry — magnetic attraction' : score >= 75 ? 'Good chemistry with growing spark' : 'Moderate — builds deeply over time',
      communication: score >= 80 ? 'Deep intuitive telepathy' : score >= 70 ? 'Natural flow with playful banter' : 'Moderate — sparks through curiosity',
      passion: score >= 88 ? 'Strong volcanic intensity' : score >= 75 ? 'Good warm energy exchange' : 'Moderate steady flame',
      trust: score >= 85 ? 'High unshakable foundation' : score >= 72 ? 'Good solid ground' : 'Moderate — grows stronger together',
    };

    const talismans = [
      { text: '천생연분', en: 'Soulmate', desc: 'A match made in heaven', tier: 'high' },
      { text: '백년해로', en: 'Eternal Bond', desc: 'Lifelong harmony together', tier: 'high' },
      { text: '최애등극', en: 'Ultimate Bias', desc: 'An undeniable magnetic attraction', tier: 'high' },
      { text: '성덕인증', en: 'Lucky Fan', desc: 'A dreamlike connection bringing joy', tier: 'high' },
      { text: '운명공동', en: 'Shared Destiny', desc: 'Your paths are cosmically intertwined', tier: 'high' },
      { text: '찰떡궁합', en: 'Perfect Match', desc: 'Fitting together like puzzle pieces', tier: 'high' },
      { text: '비익연리', en: 'Twin Flames', desc: 'Two souls sharing one destiny', tier: 'high' },
      { text: '월하빙인', en: 'Red Thread', desc: 'Bound by the invisible thread of fate', tier: 'high' },
      { text: '이심전심', en: 'Telepathy', desc: 'Understanding without speaking', tier: 'mid' },
      { text: '환상호흡', en: 'Dream Team', desc: 'Perfect synergy in everything you do', tier: 'mid' },
      { text: '상호보완', en: 'Mutual Synergy', desc: 'Balancing each other flawlessly', tier: 'mid' },
      { text: '전생인연', en: 'Past Life', desc: 'Lovers or best friends in a past life', tier: 'mid' },
      { text: '음양조화', en: 'Yin & Yang', desc: 'Perfect elemental balance', tier: 'mid' },
      { text: '자석끌림', en: 'Magnetic', desc: 'Opposites attracting fiercely', tier: 'mid' },
      { text: '일취월장', en: 'Growing Together', desc: 'Inspiring each other to evolve', tier: 'low' },
      { text: '덕질만렙', en: 'Max Devotion', desc: 'Unwavering loyalty and admiration', tier: 'low' },
      { text: '광클성공', en: 'Perfect Timing', desc: 'Meeting at the right cosmic moment', tier: 'low' },
      { text: '평안무사', en: 'Peaceful', desc: 'A calm relationship free of drama', tier: 'low' },
    ];

    const targetTier = score >= 88 ? 'high' : score >= 75 ? 'mid' : 'low';
    const validTalismans = talismans.filter((t) => t.tier === targetTier);

    const applyResult = () => {
      setResult({
        score,
        relationship,
        summary: descriptions[relationship],
        userElement: myElem,
        theirElement: theirElem,
        userSaju,
        targetSaju,
        groupName: targetGroup,
        groupLeaderboard,
        dynamics,
        talisman: validTalismans[combinedHash % validTalismans.length] || talismans[0],
      });
      setStep(2);
      setLoading(false);
    };

    if (isInstantSwitch) applyResult();
    else setTimeout(applyResult, 1100);
  };

  const handleMatch = () => {
    if (!dob || !userName) {
      alert("Please enter your name and birth date.");
      return;
    }
    if (matchType === 'idol' && !selectedIdol) {
      alert("Please select an idol.");
      return;
    }
    trackEvent('free_saju_start', {
      match_type: matchType,
      partner: matchType === 'idol' ? selectedIdol?.name : 'custom',
      persona,
      focus_topic: focusTopic,
    });
    if (matchType === 'custom' && (!customDob || !customName)) {
      alert("Please enter their name and birth date.");
      return;
    }
    const targetPerson = matchType === 'idol' ? selectedIdol : { name: customName, dob: customDob };
    runCompatibilityForTarget(targetPerson, false);
  };

  const handleShareGroupLeaderboardX = () => {
    if (!result || !result.groupLeaderboard?.length) return;
    const top3 = result.groupLeaderboard
      .slice(0, 3)
      .map((m, idx) => `${idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'} ${m.memberName} (${m.score}%)`)
      .join('\n');
    const text = `🔮 My ${result.groupName} Saju Soulmate Ranking (${result.userSaju?.day?.stem || result.userElement} Day Master):\n${top3}\n\nCheck your K-Pop bias destiny chart:`;
    const url = `https://www.thekoracle.com/?partnerName=${encodeURIComponent(selectedIdol?.name || '')}`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank');
  };

  const userElement = result?.userElement || 'Fire';
  const isUltraRare = result?.score >= 90;
  const currentYear = new Date().getFullYear();

  const getGroupColors = (group) => {
    if (!group) return { bg: 'from-pink-500/20 to-orange-500/20', border: 'border-pink-500/30', text: 'text-pink-400' };
    const g = group.toUpperCase();
    if (g.includes('BTS')) return { bg: 'from-purple-500/20 to-fuchsia-500/20', border: 'border-purple-500/30', text: 'text-purple-400' };
    if (g.includes('BLACKPINK')) return { bg: 'from-pink-500/20 to-rose-500/20', border: 'border-pink-500/30', text: 'text-pink-400' };
    if (g.includes('SEVENTEEN')) return { bg: 'from-rose-400/20 to-blue-400/20', border: 'border-rose-400/30', text: 'text-rose-400' };
    if (g.includes('NCT') || g.includes('WAYV')) return { bg: 'from-green-500/20 to-emerald-500/20', border: 'border-green-500/30', text: 'text-green-400' };
    if (g.includes('ATEEZ')) return { bg: 'from-amber-500/20 to-orange-600/20', border: 'border-amber-500/30', text: 'text-amber-400' };
    return { bg: 'from-pink-500/20 to-orange-500/20', border: 'border-pink-500/30', text: 'text-pink-400' };
  };

  const selectedGroup = selectedIdol?.name ? (selectedIdol.name.match(/\((.*?)\)/)?.[1] || '') : '';
  const selectedIdolName = selectedIdol?.name ? selectedIdol.name.split(' (')[0] : '';
  const groupColors = getGroupColors(selectedGroup);

  return (
    <div className="w-full max-w-4xl mx-auto glass-panel rounded-3xl p-6 sm:p-8 md:p-10 relative mt-8">
      <div className="relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 text-zinc-300 text-sm font-bold border border-zinc-700/50 mb-4">
            <Compass size={16} className="text-yellow-400" /> Korean Manseryeok Precision Engine
          </div>
          <h2 className="text-4xl font-black tracking-tight">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-500 drop-shadow-md">Saju Compatibility</span>
          </h2>
          <p className="text-zinc-400 mt-2">Decode your authentic Four Pillars synergy, 1:1 Joseon Myeongsik card &amp; full group ranking.</p>
        </div>

        {loading ? (
          <div className="py-32 flex flex-col items-center justify-center space-y-8 animate-in fade-in duration-700">
            <div className="relative w-32 h-32 flex items-center justify-center">
              <div className="absolute inset-0 border-t-2 border-l-2 border-violet-500 rounded-full animate-spin"></div>
              <div className="absolute inset-2 border-b-2 border-r-2 border-fuchsia-500 rounded-full animate-[spin_2s_linear_reverse]"></div>
              <Sparkles size={24} className="text-white animate-pulse" />
            </div>
            <div className="text-center">
              <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-pink-400 mb-2 animate-pulse">Calculating Manseryeok Pillars...</h3>
              <p className="text-zinc-400 text-sm tracking-widest uppercase">Applying 24 Solar Terms &amp; True Solar Time</p>
            </div>
          </div>
        ) : step === 1 ? (
          <div className="space-y-6 animate-in fade-in duration-500">
            {/* NEW FEATURE (/v23/ Stage 9): Multi-Profile Cosmic Archive (서고 보관함) */}
            {savedProfiles.length > 0 && (
              <div className="bg-black/50 border border-white/10 rounded-2xl p-4 text-left">
                <div className="text-[11px] font-bold uppercase tracking-widest text-yellow-400 mb-2.5 flex items-center gap-1.5">
                  <BookmarkPlus size={14} /> Cosmic Profile Archive (서고 보관함 • Click to Load)
                </div>
                <div className="flex flex-wrap gap-2">
                  {savedProfiles.map((p) => (
                    <div key={p.id} className="inline-flex items-center gap-1.5 bg-zinc-900 border border-white/10 rounded-full pl-3 pr-1.5 py-1 text-xs">
                      <button
                        type="button"
                        onClick={() => handleLoadProfile(p)}
                        className="font-bold text-zinc-200 hover:text-yellow-400 transition-colors"
                      >
                        {p.name} <span className="text-zinc-500 font-mono">({p.dob})</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProfile(p.id)}
                        className="p-1 text-zinc-500 hover:text-red-400 transition-colors"
                        aria-label={`Remove ${p.name}`}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col md:flex-row items-stretch justify-center gap-6 relative">
              {/* Left Card: My Profile */}
              <div className="flex-1 flex flex-col bg-black/40 border border-white/10 p-6 rounded-2xl relative overflow-hidden text-left">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-violet-500 to-fuchsia-500"></div>
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-xl font-black text-white flex items-center gap-2"><Target size={20} className="text-violet-400" /> My Profile</h3>
                  <button
                    type="button"
                    onClick={handleSaveProfile}
                    className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-violet-500/15 hover:bg-violet-500/30 text-violet-300 border border-violet-500/30 flex items-center gap-1 transition-colors"
                  >
                    <BookmarkPlus size={12} /> Save Profile
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-1.5">Name</label>
                    <input type="text" value={userName} onChange={(e) => setUserName(e.target.value)} className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-violet-500 transition-colors" placeholder="e.g. Sarah" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-1.5">Birth Date</label>
                    <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-violet-500 transition-colors [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-1.5">Birth Time</label>
                    <input type="time" value={time} onChange={(e) => setTime(e.target.value)} disabled={timeUnknown} className={`w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-violet-500 transition-colors [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert ${timeUnknown ? 'opacity-40 cursor-not-allowed' : ''}`} />
                    <label className="flex items-center gap-2 mt-2 cursor-pointer">
                      <input type="checkbox" checked={timeUnknown} onChange={(e) => setTimeUnknown(e.target.checked)} className="w-4 h-4 rounded border-zinc-600 bg-zinc-900 accent-violet-500 cursor-pointer" />
                      <span className="text-zinc-400 text-xs">I don&apos;t know my birth time</span>
                    </label>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-1.5">Gender</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button type="button" onClick={() => setGender('female')} className={`py-2.5 rounded-xl border font-bold text-sm transition-all ${gender === 'female' ? 'bg-violet-600/20 border-violet-500 text-violet-300' : 'bg-zinc-900 border-white/5 text-zinc-400'}`}>Female</button>
                      <button type="button" onClick={() => setGender('male')} className={`py-2.5 rounded-xl border font-bold text-sm transition-all ${gender === 'male' ? 'bg-violet-600/20 border-violet-500 text-violet-300' : 'bg-zinc-900 border-white/5 text-zinc-400'}`}>Male</button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-center -my-4 md:my-0 md:-mx-4 z-10 relative">
                <div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-zinc-950 border-[4px] border-zinc-900 flex items-center justify-center shadow-xl">
                  <span className="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-br from-pink-400 to-orange-400">&amp;</span>
                </div>
              </div>

              {/* Right Card: Match With */}
              <div className="flex-1 flex flex-col bg-black/40 border border-white/10 p-6 rounded-2xl relative overflow-hidden text-left">
                <div className="absolute top-0 right-0 w-full h-1 bg-gradient-to-r from-pink-500 to-orange-500"></div>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-black text-white flex items-center gap-2"><Star size={20} className="text-pink-400" /> Match With</h3>
                  <div className="flex bg-zinc-900 rounded-lg p-1">
                    <button type="button" onClick={() => setMatchType('idol')} className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${matchType === 'idol' ? 'bg-zinc-700 text-white' : 'text-zinc-500'}`}>Idol</button>
                    <button type="button" onClick={() => setMatchType('custom')} className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${matchType === 'custom' ? 'bg-zinc-700 text-white' : 'text-zinc-500'}`}>Custom</button>
                  </div>
                </div>

                {matchType === 'idol' ? (
                  <div className="space-y-4 flex-1 flex flex-col">
                    <div className="relative" ref={searchRef}>
                      <div className="relative">
                        <Search className="absolute left-3 top-3 text-zinc-500" size={18} />
                        <input type="text" placeholder="Search 500+ K-Pop Idols or Groups..." value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setIsDropdownOpen(true); }} onFocus={() => setIsDropdownOpen(true)} className="w-full bg-zinc-900 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white focus:outline-none focus:border-pink-500 transition-colors" />
                      </div>
                      {isDropdownOpen && (
                        <div className="absolute top-full left-0 right-0 mt-2 bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-2xl z-50 max-h-60 overflow-y-auto">
                          {filteredIdols.map((idol) => (
                            <div key={idol.id} onMouseDown={(e) => { e.preventDefault(); setSelectedIdol(idol); setIsDropdownOpen(false); setSearchQuery(''); }} className="px-4 py-3 hover:bg-zinc-800 cursor-pointer flex justify-between items-center transition-colors border-b border-zinc-800/50 last:border-0">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-zinc-700 to-zinc-800 flex items-center justify-center text-xs font-bold border border-zinc-600">{idol.name.charAt(0)}</div>
                                <div>
                                  <div className="text-white font-bold text-sm">{idol.name}</div>
                                  <div className="text-zinc-500 text-xs">{idol.dob}</div>
                                </div>
                              </div>
                              {selectedIdol?.id === idol.id && <Heart size={14} className="text-pink-500 fill-pink-500" />}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* 1-Click Group Tabs + Member Quick-Pick Chips (87 Top Global K-Pop Idols) */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                          🔥 1-Click Idol Quick-Pick
                        </span>
                        <span className="text-[10px] text-zinc-500">Pick group &rarr; tap member</span>
                      </div>

                      {/* Group Filter Pills */}
                      <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                        {[
                          { id: 'TOP', label: '🔥 Top' },
                          { id: 'BTS', label: 'BTS' },
                          { id: 'BLACKPINK', label: 'BLACKPINK' },
                          { id: 'IVE', label: 'IVE' },
                          { id: 'NewJeans', label: 'NewJeans' },
                          { id: 'aespa', label: 'aespa' },
                          { id: 'Stray Kids', label: 'Stray Kids' },
                          { id: 'SEVENTEEN', label: 'SEVENTEEN' },
                          { id: 'ENHYPEN', label: 'ENHYPEN' },
                          { id: 'LE SSERAFIM', label: 'LE SSERAFIM' },
                          { id: 'TWICE', label: 'TWICE' },
                          { id: 'ILLIT', label: 'ILLIT' },
                          { id: 'BABYMONSTER', label: 'BABYMONSTER' },
                          { id: 'XG', label: 'XG' },
                        ].map((g) => (
                          <button
                            key={g.id}
                            type="button"
                            onClick={() => setQuickPickGroup(g.id)}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-black whitespace-nowrap border transition-all shrink-0 ${
                              quickPickGroup === g.id
                                ? 'bg-violet-600/30 border-violet-400 text-white'
                                : 'bg-zinc-950/80 border-white/10 text-zinc-400 hover:text-zinc-200'
                            }`}
                          >
                            {g.label}
                          </button>
                        ))}
                      </div>

                      {/* Member 1-Click Chips */}
                      <div className="flex flex-wrap gap-1.5">
                        {(() => {
                          const topDefaults = [
                            'Jungkook (BTS)',
                            'Jimin (BTS)',
                            'V (BTS)',
                            'Jennie (BLACKPINK)',
                            'Wonyoung (IVE)',
                            'Liz (IVE)',
                            'Karina (aespa)',
                            'Hinata (XG)',
                            'Felix (Stray Kids)',
                            'Hanni (NewJeans)',
                            'Sunoo (ENHYPEN)',
                            'Wonhee (ILLIT)',
                          ];
                          const list =
                            quickPickGroup === 'TOP'
                              ? topDefaults.map((n) => idolsDB.find((i) => i.name === n)).filter(Boolean)
                              : idolsDB.filter((i) => i.name.endsWith(`(${quickPickGroup})`));

                          return list.map((idol) => {
                            const shortName = idol.name.replace(/\s*\([^)]+\)$/, '');
                            const groupTag = quickPickGroup === 'TOP' ? ` · ${(idol.name.match(/\(([^)]+)\)/)?.[1] || '').replace('BLACKPINK', 'BP').replace('Stray Kids', 'SKZ').replace('NewJeans', 'NJ')}` : '';
                            const isActive = selectedIdol?.name === idol.name;
                            return (
                              <button
                                key={idol.name}
                                type="button"
                                onClick={() => {
                                  setSelectedIdol(idol);
                                  setIsDropdownOpen(false);
                                  setSearchQuery('');
                                  trackEvent('idol_quick_pick', { idol_name: idol.name, group_tab: quickPickGroup });
                                }}
                                className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all ${
                                  isActive
                                    ? 'bg-pink-500/20 border-pink-400 text-pink-200 shadow-[0_0_12px_rgba(236,72,153,0.3)]'
                                    : 'bg-zinc-900/90 border-white/10 text-zinc-400 hover:border-pink-500/40 hover:text-white'
                                }`}
                              >
                                {shortName}{groupTag}
                              </button>
                            );
                          });
                        })()}
                      </div>
                    </div>

                    <div className="flex-1 flex flex-col items-center justify-center bg-zinc-900/50 rounded-xl border border-dashed border-zinc-700 p-4 mt-1">
                      {selectedIdol && (
                        <div className="text-center">
                          <div className={`w-16 h-16 mx-auto rounded-full bg-gradient-to-br ${groupColors.bg} border ${groupColors.border} flex items-center justify-center mb-3`}>
                            <Star size={24} className={groupColors.text} />
                          </div>
                          <div className="text-xl font-black text-white mb-1">{selectedIdolName}</div>
                          <div className={`text-sm font-bold ${groupColors.text}`}>{selectedGroup}</div>
                          <div className="text-xs text-zinc-500 mt-1 font-mono">{selectedIdol.dob}</div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-1.5">Their Name</label>
                      <input type="text" value={customName} onChange={(e) => setCustomName(e.target.value)} className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-pink-500" placeholder="e.g. Michael" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-1.5">Their Birth Date</label>
                      <input type="date" value={customDob} onChange={(e) => setCustomDob(e.target.value)} className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-pink-500 [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-1.5">Their Birth Time</label>
                      <input type="time" value={customTime} onChange={(e) => setCustomTime(e.target.value)} disabled={customTimeUnknown} className={`w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-pink-500 [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert ${customTimeUnknown ? 'opacity-40 cursor-not-allowed' : ''}`} />
                      <label className="flex items-center gap-2 mt-2 cursor-pointer">
                        <input type="checkbox" checked={customTimeUnknown} onChange={(e) => setCustomTimeUnknown(e.target.checked)} className="w-4 h-4 rounded accent-pink-500 cursor-pointer" />
                        <span className="text-zinc-400 text-xs">I don&apos;t know their birth time</span>
                      </label>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* NEW BENCHMARKED BAR (/v23/ + /v33/): Manseryeok Precision Options + Oracle Voice Selector */}
            <div className="bg-black/45 border border-white/10 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 text-left">
              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-widest text-zinc-400">Traditional Manseryeok Precision (정밀 만세력 옵션)</div>
                <div className="flex flex-wrap gap-4 text-xs text-zinc-300">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useTrueSolarTime}
                      onChange={(e) => setUseTrueSolarTime(e.target.checked)}
                      className="accent-yellow-400 w-3.5 h-3.5"
                    />
                    <span>True Solar Time (-30m 진태양시)</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useYajasi}
                      onChange={(e) => setUseYajasi(e.target.checked)}
                      className="accent-yellow-400 w-3.5 h-3.5"
                    />
                    <span>Night Rat Hour (야자시 적용)</span>
                  </label>
                </div>
              </div>

              <div className="space-y-1.5 w-full lg:w-auto">
                <div className="text-[11px] font-bold uppercase tracking-widest text-zinc-400">Oracle Reading Voice (해석 인물 · 말투)</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'royal', label: '👑 Royal Joseon', img: '/images/report/persona-royal.jpg' },
                    { id: 'cheongdam', label: '🔮 Cheongdam', img: '/images/report/persona-cheongdam.jpg' },
                    { id: 'genz', label: '⚡ Gen-Z Bestie', img: '/images/report/persona-genz.jpg' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setPersona(opt.id);
                        localStorage.setItem('oraclePersona', opt.id);
                      }}
                      className={`px-2.5 py-2 rounded-xl text-[11px] font-bold border transition-all flex items-center justify-center gap-1.5 ${
                        persona === opt.id
                          ? 'bg-yellow-500/20 border-yellow-400 text-yellow-300 shadow-[0_0_15px_rgba(234,179,8,0.2)]'
                          : 'bg-zinc-900 border-white/10 text-zinc-400 hover:text-white'
                      }`}
                    >
                      <img src={opt.img} alt={opt.label} className="w-5 h-5 rounded-full object-cover border border-white/20 shrink-0" />
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Chemistry-Specific Fixed-Choice Focus Selector (Tailors VIP AI Chemistry Report) */}
            <div className="bg-black/45 border border-white/10 rounded-2xl p-4 sm:p-5 text-left space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-[11px] font-bold uppercase tracking-widest text-zinc-400">
                  Chemistry Reading Focus (궁합 핵심 분석 포커스 · 선택 시 VIP 결과지 맞춤 반영)
                </div>
                <span className="text-[10px] font-mono text-emerald-400/90">Optional • Tailors your VIP report</span>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                {[
                  { id: 'chem_romance', icon: '💘', label: 'Romantic Chemistry', sub: '로맨틱 케미 · 애정 시너지' },
                  { id: 'chem_soulmate', icon: '✨', label: 'Past-Life Soulmate', sub: '전생 인연 · 귀인 소울메이트' },
                  { id: 'chem_tension', icon: '🔥', label: 'Attraction & Tension', sub: '끌림과 밀당 · 갈등 해소법' },
                  { id: 'chem_timing', icon: '📅', label: '2026-27 Peak Timing', sub: '2026~27 핵심 인연 타이밍' },
                ].map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => {
                      setFocusTopic(chip.id);
                      localStorage.setItem('oracleFocusTopic', chip.id);
                    }}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      focusTopic === chip.id
                        ? 'bg-violet-600/25 border-violet-400 text-white shadow-[0_0_15px_rgba(139,92,246,0.25)]'
                        : 'bg-zinc-900/80 border-white/10 text-zinc-400 hover:border-white/25 hover:text-zinc-200'
                    }`}
                  >
                    <div className="text-xs font-black flex items-center gap-1.5">
                      <span>{chip.icon}</span>
                      <span>{chip.label}</span>
                    </div>
                    <div className="text-[10px] text-zinc-400 mt-0.5">{chip.sub}</div>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleMatch}
              className="w-full py-5 rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 hover:opacity-90 text-white font-black text-xl transition-all shadow-[0_0_40px_rgba(217,70,239,0.3)] hover:scale-[1.01] flex items-center justify-center gap-3"
            >
              <Sparkles size={24} className="animate-pulse" /> Analyze Cosmic Connection
            </button>
          </div>
        ) : result && (
          <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-700">
            {/* Exact Manseryeok Pillar Comparison Banner */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-zinc-900/70 border border-violet-500/20 p-5 rounded-2xl text-left">
              <div className="flex items-center gap-3 bg-black/50 p-4 rounded-xl border border-white/5">
                <div className="w-10 h-10 rounded-full bg-violet-500/20 border border-violet-500/40 flex items-center justify-center text-violet-300 font-bold">
                  {result.userSaju?.day?.hanja || '命'}
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-widest text-zinc-400">{userName || 'You'}&apos;s Day Master</div>
                  <div className="text-sm font-black text-white">{result.userSaju ? `${result.userSaju.day.stem} / ${result.userSaju.day.branch}` : `${result.userElement} Element`}</div>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-black/50 p-4 rounded-xl border border-white/5">
                <div className="w-10 h-10 rounded-full bg-pink-500/20 border border-pink-500/40 flex items-center justify-center text-pink-300 font-bold">
                  {result.targetSaju?.day?.hanja || '緣'}
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-widest text-zinc-400">{matchType === 'idol' ? selectedIdolName : customName}&apos;s Day Master</div>
                  <div className="text-sm font-black text-white">{result.targetSaju ? `${result.targetSaju.day.stem} / ${result.targetSaju.day.branch}` : `${result.theirElement} Element`}</div>
                </div>
              </div>
            </div>

            {/* Massive Score Section */}
            <div className="bg-black/50 border border-white/10 p-8 rounded-3xl relative overflow-hidden flex flex-col items-center justify-center text-center">
              <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-widest mb-4">Cosmic Resonance • {result.relationship}</h3>
              <div className="relative w-48 h-48 mb-6 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90 absolute inset-0" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="6" />
                  <circle cx="50" cy="50" r="45" fill="none" stroke="url(#gradient)" strokeWidth="6" strokeDasharray="283" strokeDashoffset={283 - (283 * result.score) / 100} strokeLinecap="round" className="transition-all duration-1000 ease-out" />
                  <defs>
                    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#8b5cf6" />
                      <stop offset="100%" stopColor="#ec4899" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="flex flex-col items-center justify-center bg-black/40 rounded-full w-36 h-36 backdrop-blur-sm border border-white/5">
                  <span className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-400">{result.score}%</span>
                </div>
              </div>

              <h2 className="text-3xl font-black text-white mb-2">
                {result.score >= 90 ? 'Soulmate Level 🔮' : result.score >= 80 ? 'Perfect Match 💖' : result.score >= 70 ? 'Great Synergy ✨' : 'Magnetic Polarity 🌟'}
              </h2>
              <p className="text-zinc-300 max-w-lg mx-auto leading-relaxed">{result.summary}</p>
            </div>

            {/* Group Bias Chemistry Leaderboard */}
            {result.groupLeaderboard && result.groupLeaderboard.length > 1 && (
              <div className="bg-gradient-to-b from-zinc-900/90 to-black border border-violet-500/30 rounded-3xl p-6 sm:p-8 text-left">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 border-b border-white/10 pb-4">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-yellow-400 mb-1">
                      <Trophy size={14} /> Viral Fandom Ranking
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black text-white">
                      Your <span className="text-violet-400">{result.groupName}</span> All-Member Chemistry Ranking
                    </h3>
                  </div>
                  <button
                    onClick={handleShareGroupLeaderboardX}
                    className="px-4 py-2.5 rounded-xl bg-[#1DA1F2]/20 hover:bg-[#1DA1F2] text-[#1DA1F2] hover:text-white border border-[#1DA1F2]/40 font-bold text-xs flex items-center justify-center gap-2 transition-all shrink-0"
                  >
                    <Share2 size={14} /> Share My {result.groupName} Top 3 on X
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {result.groupLeaderboard.map((item, idx) => {
                    const isCurrent = selectedIdol?.id === item.idol.id;
                    const rankBadge = idx === 0 ? '🥇 #1 Soulmate' : idx === 1 ? '🥈 #2' : idx === 2 ? '🥉 #3' : `#${idx + 1}`;
                    return (
                      <button
                        key={item.idol.id}
                        onClick={() => {
                          setSelectedIdol(item.idol);
                          runCompatibilityForTarget(item.idol, true);
                        }}
                        className={`p-3.5 rounded-2xl border flex items-center justify-between transition-all text-left ${
                          isCurrent
                            ? 'bg-gradient-to-r from-violet-600/30 to-pink-600/30 border-pink-500'
                            : 'bg-zinc-900/60 hover:bg-zinc-800 border-white/5'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className={`text-xs font-black px-2.5 py-1 rounded-lg ${idx === 0 ? 'bg-yellow-500 text-black' : 'bg-zinc-800 text-zinc-300'}`}>
                            {rankBadge}
                          </span>
                          <div>
                            <div className="font-bold text-white text-sm">{item.memberName}</div>
                            <div className="text-[11px] text-zinc-400">{item.dayMaster} • {item.relationship}</div>
                          </div>
                        </div>
                        <div className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-violet-300 to-pink-400">
                          {item.score}%
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 3D Holographic Talisman Card */}
            <div className="bg-zinc-950 rounded-3xl p-6 border border-white/10 text-center">
              <div className="text-zinc-400 font-bold text-xs uppercase tracking-[0.3em] mb-4">My Cosmic Soulmate Talisman</div>
              <div className="flex justify-center mb-4">
                <HolographicTalismanCard
                  element={result.userElement}
                  talisman={result.talisman}
                  userName={userName ? userName.toUpperCase() : "YOU"}
                  partnerName={matchType === 'idol' ? selectedIdol?.name : customName}
                  userDayMaster={result.userSaju?.day?.stem || result.userElement}
                  partnerDayMaster={result.targetSaju?.day?.stem || result.theirElement}
                  score={result.score}
                  isLegendary={result.score >= 95}
                  editionLabel={`K-ORACLE // ${currentYear} COLLECTION`}
                  size="normal"
                />
              </div>
            </div>

            {/* Teaser Blur UI */}
            <div className="relative mt-8 mb-6 p-6 sm:p-8 rounded-3xl border border-white/5 bg-zinc-900/50 overflow-hidden text-left">
              <div className="blur-[6px] select-none opacity-40">
                <h3 className="text-xl font-bold mb-3 text-pink-400">Deep Cosmic Chemistry &amp; Past Life Karma</h3>
                <p className="mb-2 text-zinc-300 leading-relaxed">The interaction between your core elements creates a dynamic flow of energy. However, in the upcoming 2027 cycle, there is a hidden clash that unlocks your biggest turning point...</p>
              </div>
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-t from-zinc-950 via-zinc-950/80 to-transparent pt-10">
                <Lock size={34} className="text-fuchsia-500 mb-3 animate-pulse" />
                <h4 className="text-lg sm:text-xl font-black text-white mb-4 text-center px-4">Unlock Your Full 2026-2027 Relationship &amp; Past-Life Karma Report</h4>
                <button
                  onClick={() => {
                    try {
                      localStorage.setItem('idolName', matchType === 'idol' ? selectedIdol.name : customName);
                    } catch (e) {}
                    if (onUnlockPremium) onUnlockPremium();
                  }}
                  className="w-[90%] max-w-sm py-4 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-black rounded-2xl text-lg flex items-center justify-center gap-2 transition-all shadow-[0_0_30px_rgba(168,85,247,0.4)]"
                >
                  <Lock size={18} /> Unlock Deep Report ($4.99)
                </button>
              </div>
            </div>

            {/* Dual Viral Share Exports: 1:1 Joseon Folio Card (X/IG Feed) + 9:16 IG Story Card */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                onClick={handleDownloadSquareFolio}
                disabled={isDownloadingSquare}
                className="py-4 rounded-2xl bg-[#FAF4E8] text-[#1D1A16] border-2 border-[#B42C25] font-black text-sm flex items-center justify-center gap-2 hover:bg-white transition-all disabled:opacity-50 shadow-lg"
              >
                {isDownloadingSquare ? "Rendering..." : <><ImageIcon size={18} className="text-[#B42C25]" /> 1:1 Joseon Card (X/IG)</>}
              </button>
              <button
                onClick={handleDownloadImage}
                disabled={isDownloading}
                className="py-4 rounded-2xl bg-zinc-100 text-zinc-900 font-black text-sm flex items-center justify-center gap-2 hover:bg-white transition-all disabled:opacity-50"
              >
                {isDownloading ? "Generating..." : <><Download size={18} /> 9:16 Story Card</>}
              </button>
              <button
                onClick={() => { setStep(1); setSearchQuery(''); setIsDropdownOpen(false); }}
                className="py-4 rounded-2xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all font-bold text-sm"
              >
                Try Another Match
              </button>
            </div>

            {/* UPGRADED MUSEUM-GRADE 1080x1080 1:1 Joseon Royal Folio Card (조선 궁중 명리 화첩) */}
            <div className="fixed top-0 left-[-9999px] z-[-10] pointer-events-none">
              <div
                id="square-folio-card"
                className="w-[1080px] h-[1080px] bg-[#F8F1E1] text-[#1C1915] flex flex-col justify-between relative overflow-hidden border-[18px] border-[#181A24]"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 20% 20%, rgba(212,162,60,0.09) 0%, transparent 45%), radial-gradient(circle at 82% 80%, rgba(180,44,37,0.08) 0%, transparent 48%)',
                }}
              >
                {/* Delicate Obangsaek (오방색) Top & Bottom Ceremonial Silk Trim */}
                <div className="w-full h-3 flex relative z-20">
                  <div className="flex-1 bg-[#1E2E52]" />
                  <div className="flex-1 bg-[#B42C25]" />
                  <div className="flex-1 bg-[#D4A23C]" />
                  <div className="flex-1 bg-[#2E6F64]" />
                  <div className="flex-1 bg-[#181A24]" />
                </div>

                {/* Inner Double Hairline Gold Frame + 4 Traditional Corner Ornaments */}
                <div className="absolute inset-8 border border-[#CBB894] pointer-events-none z-10" />
                <div className="absolute inset-10 border border-[#DFD2B7] pointer-events-none z-10" />
                <div className="absolute top-8 left-8 w-10 h-10 border-t-[4px] border-l-[4px] border-[#B42C25] z-20" />
                <div className="absolute top-8 right-8 w-10 h-10 border-t-[4px] border-r-[4px] border-[#B42C25] z-20" />
                <div className="absolute bottom-8 left-8 w-10 h-10 border-b-[4px] border-l-[4px] border-[#B42C25] z-20" />
                <div className="absolute bottom-8 right-8 w-10 h-10 border-b-[4px] border-r-[4px] border-[#B42C25] z-20" />

                {/* Subtle Korean Sumukhwa Ink-Wash Misty Mountain & Celestial Compass Watermark */}
                <svg className="absolute bottom-12 left-0 w-full h-[340px] opacity-[0.07] pointer-events-none z-0" viewBox="0 0 1080 340" preserveAspectRatio="none">
                  <path d="M0,340 L0,230 Q140,120 290,210 T590,170 T890,220 L1080,150 L1080,340 Z" fill="#1C1915" />
                  <path d="M0,340 L0,270 Q210,190 420,255 T820,215 L1080,260 L1080,340 Z" fill="#2E6F64" />
                </svg>
                <svg className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] opacity-[0.06] pointer-events-none z-0" viewBox="0 0 200 200">
                  <circle cx="100" cy="100" r="92" fill="none" stroke="#1C1915" strokeWidth="1" strokeDasharray="4 4" />
                  <circle cx="100" cy="100" r="72" fill="none" stroke="#B42C25" strokeWidth="0.9" />
                  <circle cx="100" cy="100" r="46" fill="none" stroke="#1C1915" strokeWidth="0.7" />
                </svg>

                {/* Main Content Canvas */}
                <div className="flex-1 px-16 py-12 flex flex-col justify-between relative z-20">
                  {/* Editorial Royal Scroll Header (Distinctly Korean Hangul + English) */}
                  <div className="flex justify-between items-center gap-6 border-b-2 border-[#D4C3A1] pb-7">
                    <div className="min-w-0">
                      <div className="flex items-center gap-3 text-base font-mono tracking-[0.25em] text-[#B42C25] font-bold uppercase whitespace-nowrap">
                        <span>서울 사주 화첩</span>
                        <span className="text-[#C5B18B]">•</span>
                        <span>K-ORACLE SEOUL</span>
                      </div>
                      <div className="text-[44px] font-serif font-black tracking-tight mt-2 text-[#181A24] leading-tight">
                        {(userName || 'YOU').toUpperCase()}{' '}
                        <span className="text-[#B42C25] font-sans font-light mx-1">×</span>{' '}
                        {matchType === 'idol' ? selectedIdolName : customName}
                      </div>
                    </div>

                    {/* Authentic Korean Hangul Vermilion Seal (서울 천명) */}
                    <div className="w-24 h-24 rounded-lg bg-[#B42C25] p-1.5 shadow-md shrink-0">
                      <div className="w-full h-full rounded border-2 border-[#FAF4E8]/75 flex flex-col items-center justify-center text-[#FAF4E8] font-serif font-black text-[26px] leading-[1.1] tracking-widest">
                        <span>서울</span>
                        <span>천명</span>
                      </div>
                    </div>
                  </div>

                  {/* Center Spread: Left Royal Medallion + Right Traditional Ledger */}
                  <div className="my-auto grid grid-cols-12 gap-10 items-center py-6">
                    {/* Left: Traditional Circular Seal Medallion + Brush Talisman */}
                    <div className="col-span-6 bg-[#FFFDF8]/90 border-2 border-[#D4C3A1] p-9 flex flex-col items-center text-center relative shadow-sm">
                      <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-[#C5B18B]" />
                      <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-[#C5B18B]" />
                      <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-[#C5B18B]" />
                      <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-[#C5B18B]" />

                      <div className="text-sm font-mono font-bold uppercase tracking-[0.22em] text-[#7A6D5B] mb-5 whitespace-nowrap">
                        COSMIC RESONANCE • 인연 지수
                      </div>

                      {/* Circular Ink & Gold Ring Medallion */}
                      <div className="w-60 h-60 rounded-full border-[3px] border-[#B42C25] p-2.5 flex items-center justify-center mb-5 bg-[#FAF3E4]">
                        <div className="w-full h-full rounded-full border border-dashed border-[#C5B18B] flex flex-col items-center justify-center">
                          <div className="text-[104px] leading-none font-serif font-black text-[#B42C25]">
                            {result.score}
                            <span className="text-5xl">%</span>
                          </div>
                          <div className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-[#6E6254] mt-1">
                            {result.relationship}
                          </div>
                        </div>
                      </div>

                      <div className="w-28 h-[2px] bg-[#D4A23C] mb-5" />

                      <div className="text-5xl font-serif font-black text-[#181A24] tracking-[0.15em]">
                        {result.talisman.text}
                      </div>
                      <div className="text-lg font-bold uppercase tracking-[0.2em] text-[#B42C25] mt-2">
                        {result.talisman.en}
                      </div>
                      <div className="text-sm text-[#6E6254] mt-1">
                        {result.talisman.desc}
                      </div>
                    </div>

                    {/* Right: Traditional Korean Saju Ledger */}
                    <div className="col-span-6 space-y-5">
                      <div className="bg-[#FFFDF8]/90 border-2 border-[#D4C3A1] p-6 flex items-center gap-5">
                        <div className="w-20 h-20 bg-[#B42C25] text-[#FAF4E8] font-serif font-black text-4xl flex items-center justify-center shrink-0 border-2 border-[#8E1E19]">
                          {result.userSaju?.day?.hanja || '명'}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-mono font-bold uppercase tracking-[0.16em] text-[#7A6D5B] whitespace-nowrap">
                            MY DAY PILLAR • 나의 일주
                          </div>
                          <div className="text-3xl font-serif font-black text-[#181A24] mt-1.5 whitespace-nowrap">
                            {result.userSaju?.day?.stem || result.userElement}
                          </div>
                          <div className="text-base font-bold text-[#6E6254] mt-0.5">
                            {result.userSaju?.day?.branch || ''}
                          </div>
                        </div>
                      </div>

                      <div className="bg-[#FFFDF8]/90 border-2 border-[#D4C3A1] p-6 flex items-center gap-5">
                        <div className="w-20 h-20 bg-[#1E2E52] text-[#FAF4E8] font-serif font-black text-4xl flex items-center justify-center shrink-0 border-2 border-[#121D36]">
                          {result.targetSaju?.day?.hanja || '연'}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-mono font-bold uppercase tracking-[0.16em] text-[#7A6D5B] whitespace-nowrap">
                            PARTNER PILLAR • 상대 일주
                          </div>
                          <div className="text-3xl font-serif font-black text-[#181A24] mt-1.5 whitespace-nowrap">
                            {result.targetSaju?.day?.stem || result.theirElement}
                          </div>
                          <div className="text-base font-bold text-[#6E6254] mt-0.5">
                            {result.targetSaju?.day?.branch || ''}
                          </div>
                        </div>
                      </div>

                      {result.groupLeaderboard?.length > 1 ? (
                        <div className="bg-[#181A24] text-[#FAF4E8] border-2 border-[#D4A23C] p-6 relative">
                          <div className="text-xs font-mono font-bold uppercase tracking-[0.24em] text-[#E5B85B] mb-3 border-b border-white/15 pb-2">
                            TOP 3 SYNERGY IN {result.groupName}
                          </div>
                          <div className="space-y-2">
                            {result.groupLeaderboard.slice(0, 3).map((m, i) => (
                              <div key={m.idol.id} className="flex justify-between items-center text-2xl font-serif font-bold">
                                <span>{i + 1}. {m.memberName}</span>
                                <span className="text-[#E5B85B] font-mono">{m.score}%</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="bg-[#181A24] text-[#FAF4E8] border-2 border-[#D4A23C] p-6">
                          <div className="text-xs font-mono font-bold uppercase tracking-[0.24em] text-[#E5B85B] mb-2">
                            KOREAN MANSERYEOK VERIFICATION
                          </div>
                          <div className="text-lg font-serif text-[#FAF4E8]/90 leading-relaxed">
                            Calculated via 24 Solar Terms &amp; Korean True Solar Time (-30m) Precision Engine.
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Bottom Traditional Book Colophon */}
                  <div className="flex justify-between items-center border-t-2 border-[#D4C3A1] pt-6 text-xl font-mono font-bold text-[#6E6254]">
                    <span className="tracking-wider">VERIFIED BY KOREAN MANSERYEOK • 24절기</span>
                    <span className="text-[#B42C25] text-2xl">◆</span>
                    <span className="text-[#181A24] tracking-[0.18em]">WWW.THEKORACLE.COM</span>
                  </div>
                </div>

                {/* Bottom Obangsaek Trim */}
                <div className="w-full h-3 flex relative z-20">
                  <div className="flex-1 bg-[#181A24]" />
                  <div className="flex-1 bg-[#2E6F64]" />
                  <div className="flex-1 bg-[#D4A23C]" />
                  <div className="flex-1 bg-[#B42C25]" />
                  <div className="flex-1 bg-[#1E2E52]" />
                </div>
              </div>
            </div>

            {/* Offscreen 1080x1920 9:16 IG Story Card — 1:1 Luxury Match with Live 3D Holographic Talisman Card */}
            <div className="fixed top-0 left-[-9999px] z-[-10] pointer-events-none">
              {(() => {
                const storyThemes = {
                  Fire: { hanja: '火', label: 'FIRE • 丙丁火', border: 'from-amber-300 via-red-500 to-yellow-500', bg: 'from-[#1a0707] via-[#0d0505] to-[#050505]', accent: '#fcd34d', ring: '#f59e0b', glow: 'rgba(239,68,68,0.28)' },
                  Water: { hanja: '水', label: 'WATER • 壬癸水', border: 'from-cyan-200 via-blue-500 to-indigo-500', bg: 'from-[#061220] via-[#050911] to-[#050505]', accent: '#67e8f9', ring: '#38bdf8', glow: 'rgba(59,130,246,0.28)' },
                  Wood: { hanja: '木', label: 'WOOD • 甲乙木', border: 'from-emerald-200 via-green-500 to-amber-400', bg: 'from-[#061a11] via-[#050e0a] to-[#050505]', accent: '#6ee7b7', ring: '#34d399', glow: 'rgba(16,185,129,0.28)' },
                  Metal: { hanja: '金', label: 'METAL • 庚辛金', border: 'from-white via-zinc-300 to-violet-400', bg: 'from-[#14141d] via-[#0a0a0f] to-[#050505]', accent: '#e4e4e7', ring: '#d4d4d8', glow: 'rgba(196,181,253,0.28)' },
                  Earth: { hanja: '土', label: 'EARTH • 戊己土', border: 'from-yellow-200 via-amber-500 to-yellow-700', bg: 'from-[#1c1506] via-[#0e0b04] to-[#050505]', accent: '#fde047', ring: '#eab308', glow: 'rgba(234,179,8,0.32)' },
                };
                const st = storyThemes[userElement] || storyThemes.Earth;
                return (
                  <div
                    id="ig-story-card"
                    className="w-[1080px] h-[1920px] pt-14 pb-16 px-14 bg-[#07070a] flex flex-col items-center justify-between relative overflow-hidden"
                    style={{ backgroundImage: `radial-gradient(circle at 50% 48%, ${st.glow} 0%, transparent 55%)` }}
                  >
                    {/* Header Pair Banner */}
                    <div className="relative z-10 w-full text-center mt-4">
                      <div className="text-zinc-400 font-bold mb-5 uppercase tracking-[0.35em] text-3xl">MY COSMIC SOULMATE TALISMAN</div>
                      <div className="text-[48px] font-black text-white bg-black/75 py-6 px-10 rounded-[2.5rem] border border-amber-400/25 shadow-2xl flex flex-col items-center justify-center gap-1 w-[920px] mx-auto">
                        <span>{userName ? userName.toUpperCase() : "ME"} ❤️ {matchType === 'idol' ? selectedIdol.name : customName}</span>
                        <span className="text-2xl font-mono text-amber-300/90 tracking-widest uppercase">
                          {result.score}% COSMIC RESONANCE • {result.relationship}
                        </span>
                      </div>
                    </div>

                    {/* Exact 1:1 Holographic Talisman Card Visual */}
                    <div className="relative z-10 my-6">
                      <div className={`p-[6px] rounded-[4.2rem] bg-gradient-to-br ${st.border} shadow-[0_0_90px_rgba(234,179,8,0.35)]`}>
                        <div className={`w-[580px] h-[1080px] rounded-[3.9rem] bg-gradient-to-b ${st.bg} flex flex-col items-center justify-between relative overflow-hidden px-10 py-12`}>
                          {/* Inner thin metallic hairline frame */}
                          <div className="absolute inset-6 rounded-[2.8rem] border border-amber-300/25 pointer-events-none" />

                          {/* 4 Traditional Gold Corner L-Brackets */}
                          <div className="absolute top-10 left-10 w-10 h-10 border-t-[4px] border-l-[4px] rounded-tl-md" style={{ borderColor: st.ring }} />
                          <div className="absolute top-10 right-10 w-10 h-10 border-t-[4px] border-r-[4px] rounded-tr-md" style={{ borderColor: st.ring }} />
                          <div className="absolute bottom-10 left-10 w-10 h-10 border-b-[4px] border-l-[4px] rounded-bl-md" style={{ borderColor: st.ring }} />
                          <div className="absolute bottom-10 right-10 w-10 h-10 border-b-[4px] border-r-[4px] rounded-br-md" style={{ borderColor: st.ring }} />

                          {/* Subtle Diagonal Holographic Sheen */}
                          <div
                            className="absolute inset-0 pointer-events-none opacity-25"
                            style={{ background: 'linear-gradient(125deg, transparent 20%, rgba(255,255,255,0.22) 45%, rgba(253,224,71,0.18) 52%, transparent 72%)' }}
                          />

                          {/* Celestial Sacred Geometry Circle Watermark */}
                          <svg className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[430px] h-[430px] opacity-20 pointer-events-none" viewBox="0 0 200 200">
                            <circle cx="100" cy="100" r="88" fill="none" stroke={st.ring} strokeWidth="0.9" strokeDasharray="3 4" />
                            <circle cx="100" cy="100" r="68" fill="none" stroke={st.ring} strokeWidth="0.8" />
                            <polygon points="100,18 171,141 29,141" fill="none" stroke={st.ring} strokeWidth="0.8" />
                            <polygon points="100,182 29,59 171,59" fill="none" stroke={st.ring} strokeWidth="0.8" />
                          </svg>

                          {/* Top Element Label & Hanja Crest */}
                          <div className="relative z-10 flex flex-col items-center mt-4">
                            <div className="text-zinc-400 font-mono text-2xl tracking-[0.3em] uppercase mb-5">{st.label}</div>
                            <div className="text-7xl font-serif font-black" style={{ color: st.accent }}>{st.hanja}</div>
                          </div>

                          {/* Center Vertical Golden Calligraphy + Crimson Seal Stamp */}
                          <div className="relative z-10 flex items-center justify-center my-auto">
                            <div
                              className="text-[124px] font-serif font-black flex flex-col items-center leading-[1.08] tracking-tight"
                              style={{ color: st.accent, textShadow: `0 0 36px ${st.glow}` }}
                            >
                              {result.talisman.text.split('').map((char, i) => (<span key={i}>{char}</span>))}
                            </div>
                            {/* Red Korean Hangul Seal Stamp (서울 천명) */}
                            <div className="absolute -right-20 bottom-6 w-20 h-20 rounded-xl bg-[#B42C25] border-2 border-red-300/60 shadow-[0_0_25px_rgba(180,44,37,0.65)] flex flex-col items-center justify-center text-[#FAF4E8] font-serif font-black text-2xl leading-tight">
                              <span>서울</span>
                              <span>천명</span>
                            </div>
                          </div>

                          {/* Bottom Divider + Title + Edition */}
                          <div className="relative z-10 w-full flex flex-col items-center text-center mb-2">
                            <div className="w-36 h-[2px] mb-5 opacity-70" style={{ backgroundColor: st.ring }} />
                            <div className="font-black text-3xl tracking-[0.22em] uppercase mb-2" style={{ color: st.accent }}>
                              {result.talisman.en}
                            </div>
                            <div className="text-zinc-300 text-xl tracking-wider uppercase mb-5">{result.talisman.desc}</div>
                            <div className="text-zinc-500 font-mono text-lg tracking-[0.25em] uppercase">
                              K-ORACLE // 2027 COLLECTION
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Footer URL Pill */}
                    <div className="relative z-10 text-center mb-4">
                      <div className="w-fit mx-auto bg-zinc-900/90 border border-amber-400/30 text-amber-200 py-5 px-14 rounded-full font-mono font-bold text-3xl tracking-[0.2em]">
                        WWW.THEKORACLE.COM
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
