import Link from 'next/link';
import { ArrowLeft, Compass, Palette, ShieldCheck, Sparkles } from 'lucide-react';

export const metadata = {
  title: 'About the Seoul Maison | K-Oracle',
  description:
    'Discover the heritage and methodology of K-Oracle Seoul — where 600 years of Joseon Manseryeok celestial astronomy meets Cheongdam 12-season personal color artistry.',
  alternates: {
    canonical: 'https://www.thekoracle.com/about',
  },
};

const MASTERS = [
  {
    name: 'Master Hyeon of Bukchon',
    ko: '북촌 명리 수석 마스터 이현',
    role: 'Royal Manseryeok & 10-Year Daewoon',
    portrait: '/images/report/persona-royal.jpg',
    bio: 'Specializes in True Solar Time (-30m) and 24 Solar Term Four Pillars calculations — translating classical Joseon astronomy into grounded, modern life strategy.',
  },
  {
    name: 'Director Sora of Cheongdam',
    ko: '청담 아틀리에 수석 디렉터 소라',
    role: '12-Season Personal Color & Styling',
    portrait: '/images/report/persona-cheongdam.jpg',
    bio: 'Curates high-clarity Seoul celebrity color palettes, K-Beauty makeup shade recipes, and salon-ready hair dye formulas calibrated to individual skin luminance and contrast.',
  },
  {
    name: 'Seoul Oracle Bestie Haru',
    ko: '서울 젠지 점성술 베프 하루',
    role: 'K-Pop Compatibility & Daily Aura',
    portrait: '/images/report/persona-genz.jpg',
    bio: 'Decodes K-Pop idol Five-Element chemistry, red-flag/green-flag resonance, and screenshot-worthy daily timing cues for global Gen-Z fans.',
  },
];

export default function AboutMaisonPage() {
  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'K-Oracle Seoul',
    url: 'https://www.thekoracle.com',
    description:
      'Authentic Korean Saju (Four Pillars of Destiny), K-Pop idol compatibility, and Cheongdam 12-season personal color analysis.',
    email: 'contact@thekoracle.com',
  };

  return (
    <div className="min-h-screen bg-[#07070A] text-zinc-100 selection:bg-amber-400 selection:text-black">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd).replace(/</g, '\\u003c') }}
      />

      {/* Minimal Luxury Header */}
      <header className="border-b border-white/10 bg-black/70 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 text-white font-black tracking-[0.18em] text-sm uppercase">
            <span className="w-7 h-7 rounded-full bg-[#B42C25] border border-amber-300/60 text-[#FAF4E8] font-serif flex items-center justify-center text-xs">
              命
            </span>
            <span>K-ORACLE SEOUL</span>
          </Link>
          <div className="flex items-center gap-5 text-xs font-bold tracking-widest uppercase text-zinc-400">
            <Link href="/" className="hover:text-amber-300 transition-colors">Home</Link>
            <Link href="/blog" className="hover:text-amber-300 transition-colors">Journal</Link>
            <Link href="/idols" className="hover:text-amber-300 transition-colors">Idol Archive</Link>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-16 sm:py-24">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-zinc-400 hover:text-amber-300 transition-colors mb-10">
          <ArrowLeft size={14} /> Back to K-Oracle
        </Link>

        {/* Editorial Hero */}
        <section className="mb-20 border-b border-white/10 pb-14">
          <div className="text-xs font-bold tracking-[0.25em] text-amber-300 uppercase mb-4">
            THE SEOUL MAISON • HERITAGE &amp; CRAFT
          </div>
          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-[1.1] mb-6">
            Where 600 Years of Joseon Astronomy Meets{' '}
            <span className="font-serif italic font-normal text-amber-200">Cheongdam Beauty.</span>
          </h1>
          <p className="text-base sm:text-lg text-zinc-400 leading-relaxed max-w-2xl">
            K-Oracle was founded in Seoul with a single conviction: authentic Korean Saju (<span className="font-serif text-amber-200/90">사주명리</span>) and Cheongdam-dong 12-season personal color diagnosis deserve museum-grade digital craft — never vague horoscopes or disposable templates.
          </p>
        </section>

        {/* Two Pillars of Craft */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-20">
          <div className="p-8 rounded-3xl bg-zinc-950 border border-amber-400/20">
            <Compass className="text-amber-300 mb-4" size={24} />
            <div className="text-[11px] font-bold tracking-[0.2em] text-amber-400 uppercase mb-2">PILLAR 01 • MANSERYEOK</div>
            <h2 className="text-2xl font-black text-white mb-3">True Solar Time Astronomical Precision</h2>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Unlike Western sun-sign astrology, Korean Saju maps the exact Heavenly Stems and Earthly Branches of your birth year, month, day, and hour across the 24 Solar Terms (<span className="text-zinc-200">24절기</span>). Our engine applies True Solar Time (<span className="text-zinc-200">-30m 진태양시</span>) and Night Rat Hour (<span className="text-zinc-200">야자시</span>) rules to calculate your Day Master and 80-year Daewoon cycles without contradiction.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-zinc-950 border border-pink-400/20">
            <Palette className="text-pink-300 mb-4" size={24} />
            <div className="text-[11px] font-bold tracking-[0.2em] text-pink-400 uppercase mb-2">PILLAR 02 • CHEONGDAM ATELIER</div>
            <h2 className="text-2xl font-black text-white mb-3">12-Season Luminance &amp; Undertone Science</h2>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Seoul&apos;s top celebrity image consultants look far beyond simple &ldquo;Warm vs. Cool.&rdquo; Our Cheongdam Atelier system evaluates skin temperature, clarity, melanin contrast, and undertone harmony across 12 distinct seasons — delivering exact HEX swatches, K-Beauty shade recipes, and printable salon hair formulas.
            </p>
          </div>
        </section>

        {/* Meet the Three Seoul Masters */}
        <section className="mb-20">
          <div className="text-xs font-bold tracking-[0.25em] text-amber-300 uppercase mb-2">CURATED VOICES</div>
          <h2 className="text-3xl font-black text-white mb-8">The Three Seoul Masters</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {MASTERS.map((m) => (
              <div key={m.name} className="rounded-3xl bg-zinc-950 border border-white/10 overflow-hidden flex flex-col">
                <div className="h-56 w-full overflow-hidden bg-zinc-900">
                  <img src={m.portrait} alt={m.name} className="w-full h-full object-cover object-top" />
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-amber-300 mb-1">{m.role}</div>
                  <h3 className="text-lg font-black text-white">{m.name}</h3>
                  <div className="text-xs text-zinc-500 mb-3">{m.ko}</div>
                  <p className="text-xs text-zinc-400 leading-relaxed flex-1">{m.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Transparency & Trust Promise */}
        <section className="p-8 sm:p-10 rounded-3xl bg-gradient-to-b from-zinc-900/80 to-black border border-white/10 mb-16">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-400 mb-3">
            <ShieldCheck size={16} />
            <span>Our Transparency &amp; Quality Promise</span>
          </div>
          <h2 className="text-2xl font-black text-white mb-4">Built for Trust, Zero Hidden Subscriptions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 text-xs text-zinc-400 leading-relaxed">
            <div>
              <strong className="text-white block mb-1">One-Time Keepsake Access</strong>
              Every VIP Masterplan is a single one-time purchase with instant web + downloadable PDF delivery. Never a surprise recurring charge.
            </div>
            <div>
              <strong className="text-white block mb-1">Privacy-First Photos</strong>
              Personal color selfie scans are analyzed securely in your browser canvas — we never sell or publicly store your face photos.
            </div>
            <div>
              <strong className="text-white block mb-1">Cultural &amp; Creative Guidance</strong>
              All Saju readings and style analyses are crafted for cultural exploration, self-reflection, and entertainment purposes.
            </div>
          </div>
        </section>

        {/* CTA */}
        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-amber-400 hover:bg-amber-300 text-black font-black text-sm tracking-wide transition-all shadow-[0_0_30px_rgba(245,158,11,0.25)]"
          >
            <Sparkles size={16} />
            <span>Begin Your Free Seoul Reading</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
