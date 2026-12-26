import Link from 'next/link';
import { notFound } from 'next/navigation';
import { idolsDB } from '@/data/idols';
import { parseIdolName } from '@/utils/slugify';
import { getSajuFromDate } from '@/utils/zodiac';
import BlogEngagement from '@/components/features/BlogEngagement';
import IdolQuickMatchWidget from '@/components/features/IdolQuickMatchWidget';
import InlineBriefSubscribe from '@/components/features/InlineBriefSubscribe';

const ELEMENT_PROFILES = {
  Wood: {
    archetype: 'The Visionary Pioneer (목 · 성장과 창조의 별)',
    colorClass: 'text-emerald-400 border-emerald-500/30 bg-emerald-950/20',
    personality: 'Driven by growth, authenticity, and quiet resilience. Wood Day Masters constantly evolve their artistry and inspire deep loyalty from everyone around them.',
    stageAura: 'Fresh, organic, effortlessly magnetic — they radiate upward vitality and look most iconic in clean tailoring, soft greens, and warm coral-peach lighting.',
    loveStyle: 'Thoughtful, protective, and deeply devoted once trust is earned. They fall for partners who share big dreams and encourage their creative freedom.',
    bestMatch: 'Water (nourishes Wood) & Fire (sparks Wood creativity)',
  },
  Fire: {
    archetype: 'The Radiant Spotlight (화 · 태양과 열정의 별)',
    colorClass: 'text-rose-400 border-rose-500/30 bg-rose-950/20',
    personality: 'Warm, expressive, and impossible to ignore. Fire Day Masters light up every room they walk into and lead with raw emotional honesty and fearless charisma.',
    stageAura: 'Electric, camera-commanding, and luminous — built for center-stage moments, high-contrast glamour, and unforgettable facial expressions.',
    loveStyle: 'Passionate, affectionate, and expressive. They adore romance that feels alive, playful, and emotionally transparent — zero cold games.',
    bestMatch: 'Wood (fuels Fire) & Earth (grounds Fire brilliance)',
  },
  Earth: {
    archetype: 'The Golden Anchor (토 · 신뢰와 포용의 별)',
    colorClass: 'text-amber-400 border-amber-500/30 bg-amber-950/20',
    personality: 'Grounded, quietly powerful, and deeply dependable. Earth Day Masters carry a rare calm gravity that stabilizes teams and draws long-term abundance.',
    stageAura: 'Quiet luxury, sculpted elegance, and timeless composure — they shine brightest in rich neutrals, warm cashmere, champagne gold, and soft velvet.',
    loveStyle: 'Loyal, patient, and action-oriented. Rather than empty words, they show love through steady consistency, thoughtful gestures, and emotional safety.',
    bestMatch: 'Fire (warms Earth) & Metal (refines Earth potential)',
  },
  Metal: {
    archetype: 'The Precision Icon (금 · 결단과 보석의 별)',
    colorClass: 'text-sky-300 border-sky-400/30 bg-sky-950/20',
    personality: 'Sharp, principled, and perfectionistic in their craft. Metal Day Masters refine every detail until it gleams like cut crystal, earning instant respect.',
    stageAura: 'Sleek, editorial, and high-fashion chic — razor-sharp silhouettes, icy silver accents, and crisp choreography feel tailor-made for them.',
    loveStyle: 'Selective at first, fiercely loyal forever. They respect intelligence, honesty, and clean boundaries — once they choose you, they never waver.',
    bestMatch: 'Earth (forges Metal) & Water (polishes Metal brilliance)',
  },
  Water: {
    archetype: 'The Fluid Genius (수 · 지혜와 매력의 별)',
    colorClass: 'text-indigo-300 border-indigo-400/30 bg-indigo-950/20',
    personality: 'Intuitive, adaptable, and endlessly intriguing. Water Day Masters read emotions effortlessly and switch concepts with chameleon-like artistry.',
    stageAura: 'Mysterious, dreamy, and hypnotic — they effortlessly pull off ethereal concepts, midnight tones, and expressive, soulful performances.',
    loveStyle: 'Deeply empathetic, romantic, and perceptive. They crave soulful late-night conversations and a partner who truly sees beneath their cool surface.',
    bestMatch: 'Metal (generates Water) & Wood (channels Water flow)',
  },
};

// 1. Generate Static Params (SSG) for 500+ idols
export const dynamicParams = false;

export async function generateStaticParams() {
  return idolsDB.map((idol) => {
    const { slug } = parseIdolName(idol.name);
    return { slug };
  });
}

// 2. Dynamic SEO Metadata
export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug;
  const idolData = idolsDB.find(i => parseIdolName(i.name).slug === slug);
  if (!idolData) return { title: 'Not Found', robots: { index: false, follow: false } };
  
  const { member, group } = parseIdolName(idolData.name);
  const titleText = `${member} (${group}) Saju & Astrology Chart - K-Oracle`;
  const descText = `Explore the Korean Saju (Four Pillars of Destiny) of ${member} from ${group}. Discover their cosmic blueprint and check your romantic compatibility!`;
  const ogImg = `https://www.thekoracle.com/api/og?title=${encodeURIComponent(`${member} (${group}) Korean Saju & Compatibility`)}&type=saju`;

  return {
    title: titleText,
    description: descText,
    alternates: {
      canonical: `/idols/${slug}`,
    },
    openGraph: {
      title: titleText,
      description: descText,
      url: `https://www.thekoracle.com/idols/${slug}`,
      siteName: 'K-Oracle',
      type: 'profile',
      images: [{ url: ogImg, width: 1200, height: 630, alt: titleText }],
    },
    twitter: {
      card: 'summary_large_image',
      title: titleText,
      description: descText,
      images: [ogImg],
    },
  };
}

export default async function IdolProfilePage({ params }) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug;
  // Find idol
  const idolData = idolsDB.find(i => parseIdolName(i.name).slug === slug);
  
  if (!idolData) {
    notFound();
  }

  const { member, group } = parseIdolName(idolData.name);
  const saju = getSajuFromDate(idolData.dob);
  const elemKey = saju?.day?.element || 'Fire';
  const elemProfile = ELEMENT_PROFILES[elemKey] || ELEMENT_PROFILES.Fire;

  // Same-group members (or trending fallback) to keep fans exploring 2-3+ profiles per session
  const relatedIdols = idolsDB
    .filter((i) => {
      const parsed = parseIdolName(i.name);
      if (parsed.slug === slug) return false;
      if (group && group !== 'Solo/Unknown') return parsed.group === group;
      return true;
    })
    .slice(0, 6)
    .map((i) => ({ ...parseIdolName(i.name), dob: i.dob }));

  const BASE_URL = 'https://www.thekoracle.com';
  const profileUrl = `${BASE_URL}/idols/${slug}`;
  const hasGroup = Boolean(group && group !== 'Solo/Unknown');
  const displayName = hasGroup ? `${member} (${group})` : member;

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: BASE_URL,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Idols',
        item: `${BASE_URL}/idols`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: displayName,
        item: profileUrl,
      },
    ],
  };

  const personJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: member,
    alternateName: displayName,
    url: profileUrl,
    birthDate: idolData.dob,
    jobTitle: 'K-Pop Idol',
    description: `Explore the Korean Saju (Four Pillars of Destiny) astrology profile and cosmic blueprint for ${displayName}.`,
    ...(hasGroup
      ? {
          memberOf: {
            '@type': 'MusicGroup',
            name: group,
          },
        }
      : {}),
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': profileUrl,
    },
  };

  const safeJsonLd = (schema) => JSON.stringify(schema).replace(/</g, '\\u003c');

  return (
    <div className="min-h-screen bg-black text-white pt-24 pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(personJsonLd) }}
      />
      
        {/* Simple Global Nav */}
        <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-center max-w-3xl mx-auto right-0 z-50">
          <Link href="/" className="text-2xl font-black tracking-tighter text-white hover:text-yellow-500 transition-colors">
            K-<span className="text-yellow-500">Oracle</span>
          </Link>
          <div className="flex gap-6 items-center">
            <Link href="/" className="text-sm font-bold text-zinc-400 hover:text-white transition-colors">Home</Link>
            <Link href="/blog" className="text-sm font-bold text-zinc-400 hover:text-white transition-colors">Blog</Link>
          </div>
        </div>

      <main className="max-w-3xl mx-auto px-6 relative z-10 pt-8">
        
        {/* Breadcrumb */}
        <div className="mb-10 text-zinc-500 text-sm font-bold uppercase tracking-wider">
          <Link href="/idols" className="hover:text-yellow-500 transition-colors">Idol Pokedex</Link>
          <span className="mx-2">&gt;</span>
          <span className="text-zinc-300">{group}</span>
          <span className="mx-2">&gt;</span>
          <span className="text-white">{member}</span>
        </div>

        {/* Hero ID Card */}
        <div className="bg-gradient-to-b from-zinc-900 to-black p-8 rounded-3xl border border-zinc-800 shadow-2xl mb-12 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6 opacity-10">
            <svg className="w-32 h-32" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 22h20L12 2zm0 3.83L19.17 20H4.83L12 5.83z"/></svg>
          </div>
          
          <div className="relative z-10">
            <span className="inline-block px-3 py-1 bg-yellow-500/10 text-yellow-500 font-bold text-xs rounded-full mb-4 border border-yellow-500/20">
              K-Pop Cosmic Profile
            </span>
            <h1 className="text-5xl font-black mb-2 tracking-tighter">{member}</h1>
            <h2 className="text-2xl text-zinc-400 font-bold mb-8">{group}</h2>
            
            <div className="grid grid-cols-2 gap-6 p-4 bg-black/50 rounded-2xl border border-zinc-800/50">
              <div>
                <p className="text-xs text-zinc-500 uppercase tracking-widest font-bold mb-1">Date of Birth</p>
                <p className="font-mono text-lg">{idolData.dob}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-500 uppercase tracking-widest font-bold mb-1">Status</p>
                <p className="text-green-400 font-bold text-lg">Active</p>
              </div>
            </div>
          </div>
        </div>

        {/* Saju / Cosmic Blueprint Section */}
        {saju && (
          <div className="mb-16">
            <h3 className="text-3xl font-black mb-6">Cosmic Blueprint</h3>
            <p className="text-zinc-400 mb-8 leading-relaxed">
              Based on the Eastern astrological system of Saju (Four Pillars of Destiny), here is the base energetic chart for {member}. These pillars govern their innate talents, visual aura, and destiny.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Year Pillar */}
              <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl text-center flex flex-col justify-between">
                <span className="text-xs text-zinc-500 uppercase tracking-widest font-bold mb-4">Year Pillar</span>
                <div className="text-4xl font-black text-white mb-2">{saju.year.hanja}</div>
                <div className="text-sm text-zinc-400 font-mono space-y-1">
                  <p>{saju.year.stem}</p>
                  <p>{saju.year.branch}</p>
                </div>
              </div>

              {/* Month Pillar */}
              <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl text-center flex flex-col justify-between">
                <span className="text-xs text-zinc-500 uppercase tracking-widest font-bold mb-4">Month Pillar</span>
                <div className="text-4xl font-black text-white mb-2">{saju.month.hanja}</div>
                <div className="text-sm text-zinc-400 font-mono space-y-1">
                  <p>{saju.month.stem}</p>
                  <p>{saju.month.branch}</p>
                </div>
              </div>

              {/* Day Pillar */}
              <div className="bg-zinc-900 border border-yellow-500/50 p-6 rounded-2xl text-center relative flex flex-col justify-between shadow-[0_0_15px_rgba(234,179,8,0.1)]">
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-yellow-500 text-black text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest">Day Master</div>
                <span className="text-xs text-zinc-500 uppercase tracking-widest font-bold mb-4 mt-2">Day Pillar</span>
                <div className="text-4xl font-black text-yellow-500 mb-2">{saju.day.hanja}</div>
                <div className="text-sm text-yellow-500/80 font-mono space-y-1 font-bold">
                  <p>{saju.day.stem}</p>
                  <p>{saju.day.branch}</p>
                </div>
              </div>
            </div>

            {/* Day Master Personality, Stage Aura & Love Style Interpretation */}
            <div className={`mt-8 p-6 sm:p-8 rounded-3xl border ${elemProfile.colorClass}`}>
              <div className="text-xs font-bold uppercase tracking-widest opacity-80 mb-1">
                {member}&apos;s Core Day Master Archetype
              </div>
              <h4 className="text-xl sm:text-2xl font-black text-white mb-5">
                {elemProfile.archetype}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-sm">
                <div className="bg-black/40 border border-white/10 rounded-2xl p-4">
                  <div className="text-[11px] font-black uppercase tracking-wider text-yellow-400 mb-1.5">✨ Innate Personality</div>
                  <p className="text-zinc-300 leading-relaxed">{elemProfile.personality}</p>
                </div>
                <div className="bg-black/40 border border-white/10 rounded-2xl p-4">
                  <div className="text-[11px] font-black uppercase tracking-wider text-pink-400 mb-1.5">🎤 Stage &amp; Visual Aura</div>
                  <p className="text-zinc-300 leading-relaxed">{elemProfile.stageAura}</p>
                </div>
                <div className="bg-black/40 border border-white/10 rounded-2xl p-4">
                  <div className="text-[11px] font-black uppercase tracking-wider text-violet-400 mb-1.5">💘 Romantic Chemistry</div>
                  <p className="text-zinc-300 leading-relaxed">{elemProfile.loveStyle}</p>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-white/10 text-xs text-zinc-400">
                <strong className="text-zinc-200">Best Elemental Matches for {member}:</strong> {elemProfile.bestMatch}
              </div>
            </div>
          </div>
        )}

        {/* Instant 3-Second In-Page Compatibility Calculator (Drives Immediate Engagement) */}
        {saju && (
          <IdolQuickMatchWidget
            member={member}
            group={group}
            idolDob={idolData.dob}
            idolElement={elemKey}
            idolDayHanja={saju.day.hanja}
          />
        )}

        {/* Same-Group / Related Idols Internal Loop */}
        {relatedIdols.length > 0 && (
          <section className="mb-14">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-black text-white">
                {hasGroup ? `More ${group} Saju Profiles` : 'Explore More K-Pop Saju Charts'}
              </h3>
              <Link href="/idols" className="text-xs font-bold text-yellow-400 hover:underline">
                View All 500+ Idols &rarr;
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {relatedIdols.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/idols/${rel.slug}`}
                  prefetch={false}
                  className="p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800 hover:border-yellow-500/50 transition-all group"
                >
                  <div className="text-sm font-black text-white group-hover:text-yellow-400 transition-colors truncate">
                    {rel.member}
                  </div>
                  <div className="text-xs text-zinc-500 truncate">{rel.group}</div>
                  <div className="text-[11px] font-mono text-zinc-400 mt-2">{rel.dob}</div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Engagement */}
        <BlogEngagement title={`${member}'s Saju`} slug={slug} />

        {/* Monthly Brief Lead Capture on All 502 Idol Profiles */}
        <InlineBriefSubscribe source={`idol_${slug.slice(0, 40)}`} accent="gold" />

        {/* Massive Funnel CTA */}
        <div className="mt-16 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-zinc-800 via-black to-black p-10 rounded-3xl border border-yellow-500/30 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-yellow-500/5 opacity-50 blur-3xl"></div>
          
          <div className="relative z-10">
            <span className="text-4xl mb-4 block">💖</span>
            <h3 className="text-3xl font-black mb-4 leading-tight">
              Are you and {member} cosmically compatible?
            </h3>
            <p className="text-zinc-400 mb-8 max-w-lg mx-auto leading-relaxed">
              Find out if your stars align. Our AI Saju Master analyzes your birth data against {member}'s exact cosmic blueprint to reveal your romantic potential.
            </p>
            <Link 
              href={`/?partnerName=${encodeURIComponent(member)}&partnerDob=${idolData.dob}`} 
              className="inline-block px-10 py-5 bg-yellow-500 text-black font-black text-lg rounded-2xl hover:bg-yellow-400 transition-all hover:scale-105 shadow-[0_0_30px_rgba(234,179,8,0.4)]"
            >
              Check Compatibility with {member}
            </Link>
          </div>
        </div>

      
        {/* Legal Disclaimer */}
        <div className="mt-12 mb-8 pt-8 border-t border-zinc-900 text-center">
          <p className="text-xs text-zinc-600 max-w-2xl mx-auto">
            Disclaimer: This analysis is based on publicly available birth data and is for entertainment purposes only. 
            K-Oracle is not affiliated with, sponsored, or endorsed by {member} or their agency.
          </p>
        </div>
      </main>

    </div>
  );
}
