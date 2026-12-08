import React from 'react';
import Link from 'next/link';
import { Mail, ShieldCheck, KeyRound, Sparkles, Clock } from 'lucide-react';

export const metadata = {
  title: 'Contact & Human Support',
  description: 'Reach K-Oracle human support for VIP report recovery, billing or refund assistance, and global partnerships.',
  alternates: { canonical: '/contact' },
};

export default function ContactUsPage() {
  return (
    <div className="min-h-screen bg-[#050505] text-zinc-300 font-sans px-6 py-12 md:py-20">
      <div className="max-w-4xl mx-auto">
        <Link href="/" className="text-zinc-500 hover:text-white mb-8 inline-block text-sm font-bold transition-colors">
          &larr; Back to K-Oracle Home
        </Link>

        <div className="mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold uppercase tracking-widest mb-4">
            <ShieldCheck size={14} /> 100% Human Customer Support
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight mb-4">
            Contact &amp; Support Center
          </h1>
          <p className="text-zinc-400 text-base sm:text-lg max-w-2xl leading-relaxed">
            Every billing, refund, and report recovery inquiry is answered directly by our human operations team—never by automated bots.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-12">
          <div className="p-6 rounded-2xl bg-zinc-900/70 border border-white/10 flex flex-col justify-between">
            <div>
              <KeyRound className="text-amber-400 mb-4" size={24} />
              <h2 className="text-lg font-black text-white mb-2">Report Recovery</h2>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-6">
                Switched devices or cleared browser cache after checkout? Send your Gumroad receipt email or <span className="font-mono text-zinc-200">KO-</span> order code for instant restoration.
              </p>
            </div>
            <a
              href="mailto:koraclesupport@gmail.com?subject=K-Oracle%20VIP%20Report%20Recovery"
              className="w-full py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-xs text-center transition-colors"
            >
              Request Recovery &rarr;
            </a>
          </div>

          <div className="p-6 rounded-2xl bg-zinc-900/70 border border-white/10 flex flex-col justify-between">
            <div>
              <ShieldCheck className="text-emerald-400 mb-4" size={24} />
              <h2 className="text-lg font-black text-white mb-2">Billing &amp; Technical Error Support</h2>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-6">
                Experienced a duplicate charge or verified generation failure within 7 days? We resolve verified technical or billing issues within 24 business hours. (Digital reports are non-refundable once viewed or downloaded.)
              </p>
            </div>
            <a
              href="mailto:koraclesupport@gmail.com?subject=K-Oracle%20Billing%20%2F%20Refund%20Inquiry"
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs text-center transition-colors"
            >
              Billing Support &rarr;
            </a>
          </div>

          <div className="p-6 rounded-2xl bg-zinc-900/70 border border-white/10 flex flex-col justify-between">
            <div>
              <Sparkles className="text-fuchsia-400 mb-4" size={24} />
              <h2 className="text-lg font-black text-white mb-2">Creator &amp; Press</h2>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-6">
                K-Pop fanbases, beauty creators, TikTok/X collaborations, or media inquiries—reach out to our partnerships desk.
              </p>
            </div>
            <a
              href="mailto:koraclesupport@gmail.com?subject=K-Oracle%20Partnership%20Inquiry"
              className="w-full py-2.5 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs text-center border border-white/10 transition-colors"
            >
              Partner With Us &rarr;
            </a>
          </div>
        </div>

        <div className="p-6 sm:p-8 rounded-3xl bg-zinc-900/40 border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-white font-bold">
              <Mail size={18} className="text-fuchsia-400" />
              <span>Direct Support Email: </span>
              <a href="mailto:koraclesupport@gmail.com" className="text-fuchsia-400 hover:underline">
                koraclesupport@gmail.com
              </a>
            </div>
            <p className="text-xs text-zinc-500 flex items-center gap-1.5">
              <Clock size={13} /> Typical response time: within 24 business hours (Mon–Sat, KST). See our{' '}
              <Link href="/terms" className="text-zinc-300 underline hover:text-white">Terms &amp; Refund Policy</Link>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
