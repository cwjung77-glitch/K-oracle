"use client";

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import {
  Lock, RefreshCw, Activity, CheckCircle2, AlertCircle, Sparkles,
  FileText, Mail, Users, Cpu, ShieldCheck, ArrowUpRight, Coffee, Terminal
} from 'lucide-react';

const ROOMS = [
  { id: 'ceo', title: '👑 대표실 (CEO Office)', x: 2, y: 2, w: 30, h: 46, border: 'border-amber-500/40', bg: 'from-amber-950/35 to-zinc-950/90', desk: { x: 14, y: 18 } },
  { id: 'saju', title: '🔮 사주·만세력팀 (Saju Lab)', x: 35, y: 2, w: 31, h: 46, border: 'border-violet-500/40', bg: 'from-violet-950/35 to-zinc-950/90', desk: { x: 48, y: 18 } },
  { id: 'beauty', title: '💄 청담 K-뷰티팀 (Atelier)', x: 68, y: 2, w: 30, h: 46, border: 'border-pink-500/40', bg: 'from-pink-950/35 to-zinc-950/90', desk: { x: 81, y: 18 } },
  { id: 'blog', title: '✍️ 12개국 블로그·SEO팀', x: 2, y: 52, w: 38, h: 46, border: 'border-emerald-500/40', bg: 'from-emerald-950/30 to-zinc-950/90', desk: { x: 18, y: 70 } },
  { id: 'qa', title: '📩 뉴스레터·신뢰QA팀', x: 42, y: 52, w: 34, h: 46, border: 'border-sky-500/40', bg: 'from-sky-950/30 to-zinc-950/90', desk: { x: 58, y: 70 } },
  { id: 'lounge', title: '🍵 한옥 탕비실', x: 78, y: 52, w: 20, h: 46, border: 'border-orange-400/35', bg: 'from-orange-950/25 to-zinc-950/90', desk: { x: 87, y: 72 } },
];

function buildInitialAgents(stats) {
  const posts = (stats?.content?.totalPosts || 4072).toLocaleString();
  const latestDate = stats?.content?.latestDate || '2026-12-11';
  const idols = stats?.content?.totalIdols || 500;
  const subs = stats?.redis?.activeSubscribers ?? 0;

  return [
    {
      id: 'haru',
      name: '하루 (Haru)',
      role: 'CEO 비서 & 브리핑',
      team: '대표실',
      room: 'ceo',
      avatar: '/images/report/persona-genz.jpg',
      color: '#F59E0B',
      homeX: 12, homeY: 22, x: 12, y: 22, vx: 0.25, vy: 0.15,
      mode: 'working',
      bubbles: ['대표님, 오늘 지표 깔끔해요!', `최신 발행: ${latestDate} 완료`, '매월 1일 뉴스레터 대기 중!'],
      endpoint: '/api/office-status',
    },
    {
      id: 'monetizer',
      name: '수익화 디렉터',
      role: '매출 · 가격 · 전환 최적화',
      team: '대표실',
      room: 'ceo',
      emoji: '💰',
      color: '#10B981',
      homeX: 22, homeY: 32, x: 22, y: 32, vx: -0.2, vy: 0.18,
      mode: 'patrolling',
      bubbles: ['2027 번들 $11.99 전환 모니터링', '3D 홀로그램 부적 업셀 가동', 'Gumroad 결제 링크 정상!'],
      endpoint: '/api/checkout',
    },
    {
      id: 'hyeon',
      name: '마스터 이현',
      role: '북촌 명리 수석 해석',
      team: '사주·만세력팀',
      room: 'saju',
      avatar: '/images/report/persona-royal.jpg',
      color: '#8B5CF6',
      homeX: 44, homeY: 20, x: 44, y: 20, vx: 0.22, vy: 0.15,
      mode: 'working',
      bubbles: ['만세력 진태양시 -30m 정밀 연산', 'Gemini 최신 Flash 엔진 가동 중', '궁합 전용 포커스 4종 반영!'],
      endpoint: '/api/generate-saju',
    },
    {
      id: 'pokedex',
      name: '도감 · 궁합 매니저',
      role: `${idols}+ 아이돌 즉석 궁합`,
      team: '사주·만세력팀',
      room: 'saju',
      emoji: '🌟',
      color: '#A855F7',
      homeX: 56, homeY: 33, x: 56, y: 33, vx: -0.24, vy: -0.14,
      mode: 'working',
      bubbles: [`아이돌 ${idols}+명 즉석 궁합 가동`, '3D 홀로그램 부적 9:16 출력 OK', '같은 그룹 멤버 순환 루프 연결!'],
      endpoint: '/idols',
    },
    {
      id: 'sora',
      name: '디렉터 소라',
      role: '청담 12계절 뷰티 수석',
      team: '청담 K-뷰티팀',
      room: 'beauty',
      avatar: '/images/report/persona-cheongdam.jpg',
      color: '#EC4899',
      homeX: 77, homeY: 21, x: 77, y: 21, vx: 0.2, vy: 0.16,
      mode: 'working',
      bubbles: ['12계절 안면부 정밀 스캔 OK', '아이보리 매거진 리포트 가동 중', '스튜디오 AI 보이스 정상 재생!'],
      endpoint: '/api/generate-beauty',
    },
    {
      id: 'pdf_artisan',
      name: '6P PDF 아트디렉터',
      role: '청담 보그 PDF 조판',
      team: '청담 K-뷰티팀',
      room: 'beauty',
      emoji: '📄',
      color: '#F43F5E',
      homeX: 88, homeY: 33, x: 88, y: 33, vx: -0.18, vy: 0.15,
      mode: 'working',
      bubbles: ['6P 아이보리 VIP PDF 808KB OK', '한글 폰트 + 초상화 임베딩 무결성!', '오류 0건 실시간 렌더링 대기'],
      endpoint: '/api/download-pdf',
    },
    {
      id: 'seo_eng',
      name: 'SEO 아키텍트',
      role: '12개국 색인 · 구조화 데이터',
      team: '12개국 블로그·SEO팀',
      room: 'blog',
      emoji: '🔍',
      color: '#10B981',
      homeX: 11, homeY: 68, x: 11, y: 68, vx: 0.28, vy: 0.14,
      mode: 'working',
      bubbles: [`총 ${posts}편 프론트매터 0 오류!`, 'hreflang 12개국 교차 링크 완료', '상단 무료 체험 훅 + 관련글 3편 ON'],
      endpoint: '/blog',
    },
    {
      id: 'viral_editor',
      name: '바이럴 카드 에디터',
      role: 'SNS 1080x1350 카드 · 번역',
      team: '12개국 블로그·SEO팀',
      room: 'blog',
      emoji: '🎨',
      color: '#34D399',
      homeX: 28, homeY: 80, x: 28, y: 80, vx: -0.25, vy: -0.16,
      mode: 'patrolling',
      bubbles: [`SNS 카드 ${stats?.content?.totalCards || 44}세트 매니페스트 최신!`, '12개 언어 매일 48편 파이프라인', '동적 OG 1200x630 이미지 정상'],
      endpoint: '/api/og',
    },
    {
      id: 'resend_mgr',
      name: '뉴스레터 매니저',
      role: 'Resend 월간 브리핑 자동화',
      team: '뉴스레터·신뢰QA팀',
      room: 'qa',
      emoji: '📩',
      color: '#38BDF8',
      homeX: 50, homeY: 68, x: 50, y: 68, vx: 0.22, vy: 0.16,
      mode: 'working',
      bubbles: [`Redis 활성 구독자 ${subs}명 안전 보관`, 'brief@thekoracle.com 인증 완료', '매월 1일 밤 11시 KST 자동 발송!'],
      endpoint: '/api/subscribe',
    },
    {
      id: 'trust_qa',
      name: '신뢰 · 결제 QA',
      role: '결제 가드 · 1-클릭 수신거부',
      team: '뉴스레터·신뢰QA팀',
      room: 'qa',
      emoji: '🛡️',
      color: '#60A5FA',
      homeX: 66, homeY: 81, x: 66, y: 81, vx: -0.2, vy: 0.14,
      mode: 'working',
      bubbles: ['환불/결제 문의 인간 CS 에스컬레이션', '과장 문구 제거 · 신뢰도 100%', 'GA4 커스텀 퍼널 이벤트 수신 중'],
      endpoint: '/api/unsubscribe',
    },
    {
      id: 'daily_bot',
      name: '오늘의 운세 요정',
      role: '매일 1초 무료 운세 · 공유카드',
      team: '한옥 탕비실',
      room: 'lounge',
      emoji: '🍵',
      color: '#FB923C',
      homeX: 86, homeY: 70, x: 86, y: 70, vx: 0.16, vy: 0.16,
      mode: 'tea',
      bubbles: ['유자차 한 잔 마시며 대기 중~', '오늘의 운세 API 초고속 응답!', '오방색 리액션 Redis 연동 OK'],
      endpoint: '/api/generate-daily',
    },
  ];
}

export default function VirtualOfficeHQ() {
  const [pinInput, setPinInput] = useState('');
  const [authedPin, setAuthedPin] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [agents, setAgents] = useState([]);
  const [selectedAgentId, setSelectedAgentId] = useState('haru');
  const [bubbleTick, setBubbleTick] = useState(0);
  const [actionLog, setActionLog] = useState([]);
  const [checkingPdf, setCheckingPdf] = useState(false);

  const pushLog = useCallback((text, tone = 'ok') => {
    const time = new Date().toLocaleTimeString('ko-KR', { hour12: false });
    setActionLog((prev) => [{ time, text, tone }, ...prev].slice(0, 14));
  }, []);

  const fetchStatus = useCallback(async (pinToUse) => {
    setLoading(true);
    setAuthError('');
    try {
      const res = await fetch('/api/office-status', {
        headers: { 'x-office-pin': pinToUse },
        cache: 'no-store',
      });
      if (res.status === 401) {
        setAuthedPin('');
        sessionStorage.removeItem('kOracleOfficePin');
        setAuthError('PIN 번호가 일치하지 않습니다.');
        setLoading(false);
        return false;
      }
      const data = await res.json();
      if (data?.success) {
        setStats(data);
        setAuthedPin(pinToUse);
        sessionStorage.setItem('kOracleOfficePin', pinToUse);
        setAgents((prev) => {
          const fresh = buildInitialAgents(data);
          if (prev.length === 0) return fresh;
          return fresh.map((f) => {
            const old = prev.find((p) => p.id === f.id);
            return old ? { ...f, x: old.x, y: old.y, vx: old.vx, vy: old.vy } : f;
          });
        });
        pushLog(`실서버 텔레메트리 동기화 완료 (블로그 ${data.content?.totalPosts?.toLocaleString()}편 · 구독자 ${data.redis?.activeSubscribers}명)`, 'ok');
        setLoading(false);
        return true;
      }
    } catch {
      setAuthError('서버 상태를 불러오는 중 오류가 발생했습니다.');
    }
    setLoading(false);
    return false;
  }, [pushLog]);

  useEffect(() => {
    const saved = typeof window !== 'undefined' ? sessionStorage.getItem('kOracleOfficePin') : '';
    if (saved) {
      fetchStatus(saved);
    }
  }, [fetchStatus]);

  // Live 2D movement loop inside each agent's assigned room
  useEffect(() => {
    if (!authedPin) return;
    const moveTimer = setInterval(() => {
      setAgents((prev) =>
        prev.map((ag) => {
          const room = ROOMS.find((r) => r.id === ag.room);
          if (!room) return ag;
          let nx = ag.x + ag.vx;
          let ny = ag.y + ag.vy;
          let nvx = ag.vx;
          let nvy = ag.vy;

          const minX = room.x + 3.5;
          const maxX = room.x + room.w - 4.5;
          const minY = room.y + 11;
          const maxY = room.y + room.h - 6;

          if (nx <= minX || nx >= maxX) nvx = -nvx;
          if (ny <= minY || ny >= maxY) nvy = -nvy;

          nx = Math.max(minX, Math.min(maxX, nx));
          ny = Math.max(minY, Math.min(maxY, ny));
          return { ...ag, x: nx, y: ny, vx: nvx, vy: nvy };
        })
      );
    }, 120);

    const bubbleTimer = setInterval(() => {
      setBubbleTick((t) => t + 1);
    }, 3400);

    return () => {
      clearInterval(moveTimer);
      clearInterval(bubbleTimer);
    };
  }, [authedPin]);

  const handleLogin = async (e) => {
    e.preventDefault();
    await fetchStatus(pinInput);
  };

  const handleTestBeautyPdf = async () => {
    setCheckingPdf(true);
    pushLog('6P 청담 뷰티 PDF 엔진 헬스체크 시작...', 'info');
    try {
      const res = await fetch('/api/download-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'beauty',
          lang: 'en',
          data: {
            tone: 'AUTUMN_WARM',
            content: 'HQ Diagnostic check for 6-Page Cheongdam Couture PDF.',
          },
        }),
      });
      if (res.ok) {
        const blob = await res.blob();
        pushLog(`6P 뷰티 PDF 엔진 정상! (${Math.round(blob.size / 1024)} KB, HTTP 200)`, 'ok');
      } else {
        pushLog(`PDF 엔진 응답 오류: HTTP ${res.status}`, 'err');
      }
    } catch {
      pushLog('PDF 엔진 점검 중 네트워크 오류가 발생했습니다.', 'err');
    }
    setCheckingPdf(false);
  };

  const selectedAgent = useMemo(
    () => agents.find((a) => a.id === selectedAgentId) || agents[0],
    [agents, selectedAgentId]
  );

  if (!authedPin) {
    return (
      <div className="min-h-screen bg-[#07070A] text-white flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-zinc-950 border border-amber-500/30 rounded-3xl p-8 shadow-[0_0_60px_rgba(245,158,11,0.12)] text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center mb-5">
            <Lock className="text-amber-400" size={26} />
          </div>
          <div className="text-[11px] font-bold tracking-[0.25em] text-amber-400 uppercase mb-2">
            K-ORACLE SEOUL • PRIVATE HQ
          </div>
          <h1 className="text-2xl font-black mb-2">AI 직원 가상 오피스 관제실</h1>
          <p className="text-xs text-zinc-400 mb-6 leading-relaxed">
            대표님 전용 실시간 오피스 대시보드입니다. 입장 PIN을 입력해 주세요.
          </p>
          <form onSubmit={handleLogin} className="space-y-3">
            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="HQ PIN 입력 (기본값: 2026)"
              className="w-full px-4 py-3.5 rounded-xl bg-zinc-900 border border-white/15 text-center text-lg tracking-widest text-white focus:outline-none focus:border-amber-400"
              autoFocus
            />
            {authError && <div className="text-xs text-rose-400 font-semibold">{authError}</div>}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:opacity-95 text-black font-black text-sm tracking-wide transition-all shadow-lg disabled:opacity-50"
            >
              {loading ? '보안 인증 중...' : '가상 오피스 입장하기 →'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#06060A] text-zinc-100 flex flex-col">
      {/* Top HQ Command Header */}
      <header className="border-b border-white/10 bg-zinc-950/90 backdrop-blur-md px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center font-black text-amber-300">
            命
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black text-sm sm:text-base tracking-tight text-white">K-ORACLE AI HQ</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {agents.length}명 전원 근무 중
              </span>
            </div>
            <p className="text-[11px] text-zinc-400">실시간 서버 텔레메트리 연동 2D 가상 오피스</p>
          </div>
        </div>

        {/* Live Telemetry Pills */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 flex items-center gap-1.5">
            <FileText size={13} className="text-emerald-400" />
            <span className="text-zinc-400">블로그:</span>
            <strong className="text-white">{(stats?.content?.totalPosts || 0).toLocaleString()}편</strong>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 flex items-center gap-1.5">
            <Mail size={13} className="text-sky-400" />
            <span className="text-zinc-400">구독자:</span>
            <strong className="text-white">{stats?.redis?.activeSubscribers ?? 0}명</strong>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 flex items-center gap-1.5">
            <Sparkles size={13} className="text-pink-400" />
            <span className="text-zinc-400">아이돌 DB:</span>
            <strong className="text-white">{stats?.content?.totalIdols || 500}명</strong>
          </div>
          <button
            type="button"
            onClick={() => fetchStatus(authedPin)}
            disabled={loading}
            className="px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-300 font-bold flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            <span>새로고침</span>
          </button>
          <Link
            href="/"
            className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold flex items-center gap-1"
          >
            <span>서비스 보기</span>
            <ArrowUpRight size={13} />
          </Link>
        </div>
      </header>

      {/* Main 3-Column DAPER-style Workspace */}
      <div className="flex-1 grid grid-cols-1 xl:grid-cols-12 gap-4 p-4">
        {/* LEFT PANEL: Live Activity Feed & Quick Health Checks */}
        <aside className="xl:col-span-3 flex flex-col gap-4 order-2 xl:order-1">
          <div className="bg-zinc-950 border border-white/10 rounded-2xl p-4">
            <div className="text-xs font-black uppercase tracking-widest text-amber-400 mb-3 flex items-center gap-1.5">
              <Terminal size={14} /> 대표님 원클릭 즉시 점검
            </div>
            <div className="space-y-2">
              <button
                type="button"
                onClick={handleTestBeautyPdf}
                disabled={checkingPdf}
                className="w-full py-2.5 px-3 rounded-xl bg-pink-500/15 hover:bg-pink-500/25 border border-pink-500/30 text-pink-200 text-xs font-bold flex items-center justify-between transition-colors disabled:opacity-50"
              >
                <span>📄 6P 청담 뷰티 PDF 엔진 점검</span>
                <span className="text-[10px] font-mono">{checkingPdf ? 'TESTING...' : 'RUN'}</span>
              </button>
              <Link
                href="/blog"
                className="w-full py-2.5 px-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 text-emerald-200 text-xs font-bold flex items-center justify-between transition-colors"
              >
                <span>✍️ 최신 블로그 ({stats?.content?.latestDate}) 확인</span>
                <ArrowUpRight size={13} />
              </Link>
              <Link
                href="/idols"
                className="w-full py-2.5 px-3 rounded-xl bg-violet-500/10 hover:bg-violet-500/20 border border-violet-500/25 text-violet-200 text-xs font-bold flex items-center justify-between transition-colors"
              >
                <span>🌟 500+ 아이돌 즉석 궁합 확인</span>
                <ArrowUpRight size={13} />
              </Link>
            </div>
          </div>

          <div className="bg-zinc-950 border border-white/10 rounded-2xl p-4 flex-1 flex flex-col min-h-[260px]">
            <div className="text-xs font-black uppercase tracking-widest text-zinc-400 mb-3 flex items-center gap-1.5">
              <Activity size={14} className="text-emerald-400" /> 실시간 처리 로그
            </div>
            <div className="space-y-2 overflow-y-auto text-xs flex-1 pr-1">
              {actionLog.map((item, idx) => (
                <div key={idx} className="p-2.5 rounded-xl bg-zinc-900/70 border border-white/5 flex items-start gap-2">
                  {item.tone === 'err' ? (
                    <AlertCircle size={13} className="text-rose-400 shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle2 size={13} className="text-emerald-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="text-[10px] font-mono text-zinc-500">{item.time}</div>
                    <div className="text-zinc-200 leading-snug">{item.text}</div>
                  </div>
                </div>
              ))}

              {stats?.resend?.recentEmails?.length > 0 && (
                <div className="pt-2 border-t border-white/10">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-sky-400 mb-2">
                    최근 Resend 메일 발송 기록
                  </div>
                  {stats.resend.recentEmails.map((em) => (
                    <div key={em.id} className="p-2 rounded-lg bg-sky-950/25 border border-sky-500/20 mb-1.5 text-[11px]">
                      <div className="flex justify-between text-sky-300 font-bold">
                        <span className="truncate max-w-[140px]">{em.to}</span>
                        <span className="uppercase">{em.status}</span>
                      </div>
                      <div className="text-zinc-400 truncate text-[10px]">{em.subject}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* CENTER: 2D Animated Virtual Office Map */}
        <main className="xl:col-span-6 flex flex-col gap-4 order-1 xl:order-2">
          <div className="relative w-full h-[540px] sm:h-[600px] rounded-3xl bg-[#0B0B12] border border-white/15 overflow-hidden shadow-2xl">
            {/* Pixel Floor Grid */}
            <div
              className="absolute inset-0 opacity-20 pointer-events-none"
              style={{
                backgroundImage: 'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
                backgroundSize: '24px 24px',
              }}
            />

            {/* Rooms */}
            {ROOMS.map((room) => (
              <div
                key={room.id}
                style={{ left: `${room.x}%`, top: `${room.y}%`, width: `${room.w}%`, height: `${room.h}%` }}
                className={`absolute rounded-2xl border ${room.border} bg-gradient-to-b ${room.bg} p-2.5 backdrop-blur-sm`}
              >
                <div className="text-[10px] sm:text-[11px] font-black text-white/90 truncate drop-shadow">
                  {room.title}
                </div>
                {/* Pixel Desk & Glowing Monitor Prop */}
                <div className="absolute bottom-3 right-3 flex items-center gap-1.5 opacity-80 pointer-events-none">
                  <div className="w-8 h-5 rounded bg-zinc-800 border border-white/15 flex items-center justify-center">
                    <div className="w-5 h-2.5 rounded-sm bg-emerald-400/50 animate-pulse" />
                  </div>
                </div>
              </div>
            ))}

            {/* Animated AI Agents Walking & Speaking */}
            {agents.map((ag, idx) => {
              const showBubble = (bubbleTick + idx) % 3 === 0 || selectedAgentId === ag.id;
              const bubbleMsg = ag.bubbles[(bubbleTick + idx) % ag.bubbles.length];
              const isSelected = selectedAgentId === ag.id;

              return (
                <button
                  key={ag.id}
                  type="button"
                  onClick={() => setSelectedAgentId(ag.id)}
                  style={{ left: `${ag.x}%`, top: `${ag.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-20 group focus:outline-none transition-[left,top] duration-150 ease-linear"
                >
                  {/* Speech Bubble */}
                  {showBubble && (
                    <div
                      className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1 rounded-xl text-[10px] font-bold whitespace-nowrap shadow-xl border pointer-events-none z-30 ${
                        isSelected
                          ? 'bg-amber-400 text-black border-amber-200'
                          : 'bg-zinc-900/95 text-zinc-100 border-white/20'
                      }`}
                    >
                      {bubbleMsg}
                    </div>
                  )}

                  {/* Character Avatar + Walking Shadow */}
                  <div className={`relative flex flex-col items-center ${isSelected ? 'scale-110' : 'group-hover:scale-105'} transition-transform`}>
                    <div
                      className="w-10 h-10 sm:w-11 sm:h-11 rounded-full overflow-hidden border-2 shadow-lg flex items-center justify-center bg-zinc-900"
                      style={{ borderColor: ag.color }}
                    >
                      {ag.avatar ? (
                        <img src={ag.avatar} alt={ag.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-lg">{ag.emoji}</span>
                      )}
                    </div>
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 border border-black absolute -top-0.5 -right-0.5 animate-pulse" />
                    <div className="mt-1 px-1.5 py-0.5 rounded bg-black/85 border border-white/15 text-[9px] font-bold text-white whitespace-nowrap">
                      {ag.name}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Agent Inspector Bar */}
          {selectedAgent && (
            <div className="bg-zinc-950 border border-amber-500/30 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div
                  className="w-12 h-12 rounded-2xl overflow-hidden border-2 flex items-center justify-center bg-zinc-900 shrink-0"
                  style={{ borderColor: selectedAgent.color }}
                >
                  {selectedAgent.avatar ? (
                    <img src={selectedAgent.avatar} alt={selectedAgent.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-2xl">{selectedAgent.emoji}</span>
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-black text-white">{selectedAgent.name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-zinc-300 font-bold">
                      {selectedAgent.team}
                    </span>
                  </div>
                  <div className="text-xs text-zinc-400 mt-0.5">{selectedAgent.role}</div>
                  <div className="text-[11px] font-mono text-amber-300/90 mt-1">
                    연동 모듈: {selectedAgent.endpoint}
                  </div>
                </div>
              </div>
              <div className="text-xs bg-zinc-900/90 border border-white/10 rounded-xl px-3.5 py-2.5 text-zinc-200">
                💬 &ldquo;{selectedAgent.bubbles[bubbleTick % selectedAgent.bubbles.length]}&rdquo;
              </div>
            </div>
          )}
        </main>

        {/* RIGHT PANEL: Staff Roster + Pending CEO Decisions */}
        <aside className="xl:col-span-3 flex flex-col gap-4 order-3">
          <div className="bg-zinc-950 border border-amber-500/25 rounded-2xl p-4">
            <div className="text-xs font-black uppercase tracking-widest text-amber-400 mb-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5"><Cpu size={14} /> 대표님 확인 · 대기 현황</span>
              <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px]">LIVE</span>
            </div>
            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-xl bg-zinc-900 border border-white/10 flex items-center justify-between">
                <span>인프라 4종 (Gemini/Redis/Resend/Cron)</span>
                <span className="font-bold text-emerald-400">
                  {[stats?.infra?.geminiConfigured, stats?.infra?.redisConfigured, stats?.infra?.resendConfigured, stats?.infra?.cronConfigured].filter(Boolean).length}/4 ON
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-zinc-900 border border-white/10 flex items-center justify-between">
                <span>다음 월간 뉴스레터 자동 발송</span>
                <span className="font-bold text-sky-300">매월 1일 23:00</span>
              </div>
              <div className="p-2.5 rounded-xl bg-zinc-900 border border-white/10 flex items-center justify-between">
                <span>오늘자 블로그 최신 발행일</span>
                <span className="font-bold text-amber-300">{stats?.content?.latestDate}</span>
              </div>
            </div>
          </div>

          <div className="bg-zinc-950 border border-white/10 rounded-2xl p-4 flex-1 flex flex-col">
            <div className="text-xs font-black uppercase tracking-widest text-zinc-400 mb-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5"><Users size={14} /> 직원 현황 ({agents.length}명)</span>
              <span className="text-[10px] text-emerald-400 font-bold">ALL ONLINE</span>
            </div>
            <div className="space-y-1.5 overflow-y-auto max-h-[380px] pr-1">
              {agents.map((ag) => (
                <button
                  key={ag.id}
                  type="button"
                  onClick={() => setSelectedAgentId(ag.id)}
                  className={`w-full p-2 rounded-xl border text-left flex items-center justify-between transition-all ${
                    selectedAgentId === ag.id
                      ? 'bg-amber-500/15 border-amber-400/50'
                      : 'bg-zinc-900/60 border-white/5 hover:border-white/15'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-7 h-7 rounded-full overflow-hidden bg-zinc-800 border border-white/15 flex items-center justify-center shrink-0">
                      {ag.avatar ? (
                        <img src={ag.avatar} alt={ag.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-xs">{ag.emoji}</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">{ag.name}</div>
                      <div className="text-[10px] text-zinc-400 truncate">{ag.team}</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 shrink-0 flex items-center gap-1">
                    {ag.mode === 'tea' ? <Coffee size={10} /> : <ShieldCheck size={10} />}
                    {ag.mode === 'tea' ? '휴식' : '작업중'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
