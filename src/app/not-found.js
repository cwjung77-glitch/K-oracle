import Link from 'next/link';
import { Sparkles, Compass, BookOpen, Star } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
      <div className="absolute top-[-15%] left-[10%] w-[50%] h-[50%] bg-violet-600/15 blur-[140px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-15%] right-[10%] w-[50%] h-[50%] bg-pink-600/15 blur-[140px] rounded-full pointer-events-none" />

      <div className="relative z-10 max-w-lg w-full bg-zinc-900/60 border border-white/10 rounded-3xl p-8 sm:p-12 backdrop-blur-xl shadow-2xl">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-300 text-xs font-bold uppercase tracking-widest mb-6">
          <Sparkles size={13} /> Cosmic Detour • 404
        </div>

        <h1 className="text-4xl sm:text-5xl font-black tracking-tight mb-4">
          This Star Chart Moved
        </h1>
        <p className="text-zinc-400 text-sm sm:text-base leading-relaxed mb-8">
          The scroll you were looking for could not be found—but your own Korean Four Pillars, 500+ K-Pop Idol charts, and 12-language insights are ready right below.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Link
            href="/"
            className="px-4 py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all"
          >
            <Compass size={15} /> Free Saju Scan
          </Link>
          <Link
            href="/idols"
            className="px-4 py-3.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-white/10 text-yellow-300 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors"
          >
            <Star size={15} /> Idol Pokedex
          </Link>
          <Link
            href="/blog"
            className="px-4 py-3.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-white/10 text-zinc-200 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors"
          >
            <BookOpen size={15} /> Read Blog
          </Link>
        </div>
      </div>
    </div>
  );
}
