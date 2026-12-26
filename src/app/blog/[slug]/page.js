import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import BlogEngagement from '@/components/features/BlogEngagement';
import BlogNavbar from '@/components/features/BlogNavbar';
import InlineBriefSubscribe from '@/components/features/InlineBriefSubscribe';
import { ArrowLeft, Globe } from 'lucide-react';

const BASE_URL = 'https://www.thekoracle.com';
export const dynamicParams = false;

const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'es', label: 'Spanish', native: 'Español' },
  { code: 'th', label: 'Thai', native: 'ไทย' },
  { code: 'id', label: 'Indonesian', native: 'Bahasa Indonesia' },
  { code: 'ja', label: 'Japanese', native: '日本語' },
  { code: 'de', label: 'German', native: 'Deutsch' },
  { code: 'it', label: 'Italian', native: 'Italiano' },
  { code: 'pt', label: 'Portuguese', native: 'Português' },
  { code: 'pl', label: 'Polish', native: 'Polski' },
  { code: 'ru', label: 'Russian', native: 'Русский' },
  { code: 'vi', label: 'Vietnamese', native: 'Tiếng Việt' },
  { code: 'fr', label: 'French', native: 'Français' },
];

const LANG_SUFFIX_REGEX = new RegExp(
  `-(${SUPPORTED_LANGUAGES.map((lang) => lang.code).join('|')})$`
);

let cachedBlogFileSet = null;

function getBlogFileSet() {
  if (cachedBlogFileSet) return cachedBlogFileSet;
  try {
    const contentDir = path.join(process.cwd(), 'src/content/blog');
    cachedBlogFileSet = new Set(fs.readdirSync(contentDir));
  } catch {
    cachedBlogFileSet = new Set();
  }
  return cachedBlogFileSet;
}

function getRelatedPosts(currentSlug, currentLang, isBeauty) {
  const fileSet = getBlogFileSet();
  const langSuffix = `-${currentLang}.md`;
  const baseTokens = currentSlug
    .replace(LANG_SUFFIX_REGEX, '')
    .split('-')
    .filter((w) => w.length > 2 && !['saju', 'analysis', 'personal', 'color', 'destiny', 'and', 'the', 'for', '2026', '2027'].includes(w));

  const scored = [];
  for (const filename of fileSet) {
    if (!filename.endsWith('.md')) continue;
    const candidateSlug = filename.slice(0, -3);
    if (candidateSlug === currentSlug) continue;
    if (currentLang === 'en') {
      if (LANG_SUFFIX_REGEX.test(candidateSlug) && !candidateSlug.endsWith('-en')) continue;
    } else if (!filename.endsWith(langSuffix)) {
      continue;
    }

    const candIsBeauty = candidateSlug.includes('personal-color') || candidateSlug.includes('beauty') || candidateSlug.includes('makeup');
    let score = candIsBeauty === isBeauty ? 3 : 0;
    for (const tok of baseTokens) {
      if (candidateSlug.includes(tok)) score += 5;
    }
    if (score > 0) {
      scored.push({ slug: candidateSlug, score });
    }
  }

  // Deterministic sort so builds stay reproducible, with light variety across slugs
  scored.sort((a, b) => b.score - a.score || a.slug.localeCompare(b.slug));
  const top3 = scored.slice(0, 3);
  const contentDir = path.join(process.cwd(), 'src/content/blog');

  return top3.map(({ slug }) => {
    try {
      const raw = fs.readFileSync(path.join(contentDir, `${slug}.md`), 'utf8');
      const { data } = matter(raw);
      return {
        slug,
        title: data?.title || slug.replace(/-/g, ' '),
        excerpt: data?.excerpt || '',
        date: data?.date || '',
      };
    } catch {
      return { slug, title: slug.replace(/-/g, ' '), excerpt: '', date: '' };
    }
  });
}

function getLanguageContext(slug) {
  const match = slug.match(LANG_SUFFIX_REGEX);
  const currentLang = match ? match[1] : 'en';
  const baseSlug = match ? slug.slice(0, -match[0].length) : slug;
  const fileSet = getBlogFileSet();

  const availableLanguages = SUPPORTED_LANGUAGES.filter((lang) =>
    fileSet.has(`${baseSlug}-${lang.code}.md`)
  );

  const alternatesLanguages = {};
  for (const lang of availableLanguages) {
    alternatesLanguages[lang.code] = `${BASE_URL}/blog/${baseSlug}-${lang.code}`;
  }

  if (alternatesLanguages.en) {
    alternatesLanguages['x-default'] = alternatesLanguages.en;
  } else if (availableLanguages.length > 0) {
    alternatesLanguages['x-default'] = `${BASE_URL}/blog/${slug}`;
  }

  return {
    currentLang,
    baseSlug,
    availableLanguages,
    alternatesLanguages,
  };
}

function safeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export async function generateStaticParams() {
  const contentDir = path.join(process.cwd(), 'src/content/blog');
  try {
    const files = fs.readdirSync(contentDir);
    return files
      .filter((file) => file.endsWith('.md'))
      .map((file) => ({
        slug: file.replace('.md', ''),
      }));
  } catch (e) {
    return [];
  }
}

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug;
  const filePath = path.join(process.cwd(), 'src/content/blog', slug + '.md');

  try {
    const fileContent = fs.readFileSync(filePath, 'utf8');
    const { data } = matter(fileContent);
    const { alternatesLanguages } = getLanguageContext(slug);
    const hasAlternates = Object.keys(alternatesLanguages).length > 0;

    const isBeautyPost =
      slug.includes('personal-color') ||
      slug.includes('beauty') ||
      (Array.isArray(data.tags) && data.tags.some((t) => String(t).toLowerCase().includes('color') || String(t).toLowerCase().includes('beauty')));
    const ogImageUrl = `${BASE_URL}/api/og?title=${encodeURIComponent(data.title || 'K-Oracle Analysis')}&type=${isBeautyPost ? 'beauty' : 'saju'}`;

    return {
      title: data.title + ' | K-Oracle Blog',
      description: data.excerpt,
      keywords: data.tags?.join(', '),
      alternates: {
        canonical: `${BASE_URL}/blog/${slug}`,
        ...(hasAlternates ? { languages: alternatesLanguages } : {}),
      },
      openGraph: {
        title: data.title,
        description: data.excerpt,
        url: `${BASE_URL}/blog/${slug}`,
        siteName: 'K-Oracle',
        type: 'article',
        images: [
          {
            url: ogImageUrl,
            width: 1200,
            height: 630,
            alt: data.title,
          },
        ],
      },
      twitter: {
        card: 'summary_large_image',
        title: data.title,
        description: data.excerpt,
        images: [ogImageUrl],
      },
    };
  } catch (e) {
    return {
      title: 'Post Not Found | K-Oracle Blog',
      robots: { index: false, follow: false },
    };
  }
}

export default async function BlogPost({ params }) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug;
  const filePath = path.join(process.cwd(), 'src/content/blog', slug + '.md');

  let content = '';
  let data = {};

  try {
    const fileContent = fs.readFileSync(filePath, 'utf8');
    const parsed = matter(fileContent);
    content = parsed.content;
    data = parsed.data;
  } catch (err) {
    notFound();
  }

  const { currentLang, baseSlug, availableLanguages } = getLanguageContext(slug);
  const articleUrl = `${BASE_URL}/blog/${slug}`;

  // Article Schema
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: data.title,
    description: data.excerpt,
    url: articleUrl,
    inLanguage: currentLang,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': articleUrl,
    },
    author: {
      '@type': 'Organization',
      name: data.author || 'K-Oracle',
      url: BASE_URL,
    },
    publisher: {
      '@type': 'Organization',
      name: 'K-Oracle',
      url: BASE_URL,
      logo: {
        '@type': 'ImageObject',
        url: `${BASE_URL}/favicon.ico`,
      },
    },
    datePublished: data.date,
    dateModified: data.updatedAt || data.date,
  };

  // BreadcrumbList Schema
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
        name: 'Blog',
        item: `${BASE_URL}/blog`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: data.title,
        item: articleUrl,
      },
    ],
  };

  // Extract FAQs for AEO (Answer Engine Optimization) & GEO FAQPage Schema
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [],
  };

  // Simple regex to extract Q&A from "### Q1: ... \n Answer..." format
  const faqMatches = [...content.matchAll(/###\s+((?:Q\d*:?\s*)?[^\n]+[?？])\s*\r?\n+([^#]+)/g)];
  faqMatches.forEach((match) => {
    faqSchema.mainEntity.push({
      '@type': 'Question',
      name: match[1].replace(/^Q\d*:\s*/, '').trim(),
      acceptedAnswer: {
        '@type': 'Answer',
        text: match[2].trim(),
      },
    });
  });

  return (
    <div className="relative min-h-screen bg-[#050505] text-white font-sans selection:bg-yellow-500 selection:text-black pb-24 overflow-hidden">
      {/* AEO JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }}
      />
      {faqSchema.mainEntity.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(faqSchema) }}
        />
      )}
      {/* Lite Cosmic Aurora Background for Blog (Optimized for Reading) */}
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[70%] bg-purple-600/5 blur-[150px] rounded-full mix-blend-screen pointer-events-none" />
      <div className="absolute top-[10%] right-[-10%] w-[50%] h-[80%] bg-yellow-600/5 blur-[150px] rounded-full mix-blend-screen pointer-events-none" />
      <div className="absolute bottom-[-20%] left-[10%] w-[70%] h-[60%] bg-pink-600/5 blur-[150px] rounded-full mix-blend-screen pointer-events-none" />

      {/* Lite Stardust Effect */}
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none mix-blend-screen" style={{ backgroundImage: 'radial-gradient(circle at center, #ffffff 1px, transparent 1px)', backgroundSize: '48px 48px' }} />
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-screen" style={{ backgroundImage: 'radial-gradient(circle at center, #ffffff 1.5px, transparent 1.5px)', backgroundSize: '72px 72px', backgroundPosition: '36px 36px' }} />

      {/* Grid Texture Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff02_1px,transparent_1px),linear-gradient(to_bottom,#ffffff02_1px,transparent_1px)] bg-[size:32px 32px] pointer-events-none" />

      <BlogNavbar />

      <main className="max-w-3xl mx-auto px-6 pt-32 relative z-10">
        {/* 2027 New Year Daewoon Peak Ribbon */}
        <Link
          href="/#premium-report"
          className="mb-6 flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500/15 via-fuchsia-500/10 to-violet-500/15 border border-amber-400/30 hover:border-amber-300/60 transition-all text-xs sm:text-sm"
        >
          <span className="font-bold text-amber-200">
            🎍 2027 New Year (丁未) 10-Year Daewoon Masterplan Now Open — Early Bird $11.99
          </span>
          <span className="font-black text-amber-300 whitespace-nowrap">Unlock &rarr;</span>
        </Link>

        <Link href="/blog" className="inline-flex items-center gap-2 text-zinc-400 hover:text-yellow-500 transition-colors mb-10 font-bold text-sm">
          <ArrowLeft size={16} /> Back to Blog
        </Link>

        <article>
          <header className="mb-12">
            <div className="flex gap-2 mb-6 flex-wrap">
              {data.tags?.map((tag) => (
                <span key={tag} className="px-3 py-1 bg-white/10 rounded-full text-xs font-bold text-yellow-500 tracking-wider uppercase">
                  {tag}
                </span>
              ))}
            </div>
            <h1 className="text-4xl md:text-5xl font-black mb-6 leading-tight tracking-tighter">
              {data.title}
            </h1>
            <div className="flex items-center gap-4 text-zinc-400 font-bold">
              <span>{data.author}</span>
              <span>&bull;</span>
              <span>{data.date}</span>
            </div>
          </header>

          {/* Above-the-Fold 1-Click Free Interactive Hook (Reduces Bounce Rate) */}
          {(() => {
            const isBeautyHeader =
              slug.includes('personal-color') ||
              slug.includes('beauty') ||
              data.tags?.some((tag) =>
                tag.toLowerCase().includes('color') || tag.toLowerCase().includes('beauty') || tag.toLowerCase().includes('makeup')
              );
            return (
              <div className={`mb-10 p-4 sm:p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                isBeautyHeader
                  ? 'bg-pink-950/25 border-pink-500/30'
                  : 'bg-violet-950/25 border-violet-500/30'
              }`}>
                <div className="text-sm text-zinc-200 leading-snug">
                  <span className={`text-[11px] font-black uppercase tracking-widest block mb-1 ${isBeautyHeader ? 'text-pink-400' : 'text-yellow-400'}`}>
                    {isBeautyHeader ? '✨ Free 10-Second Cheongdam AI Scan' : '🔮 Free 10-Second Korean Saju Check'}
                  </span>
                  {isBeautyHeader
                    ? 'Want to discover your own 12-season K-Beauty undertone & celebrity twin?'
                    : 'Curious about your own Four Pillars or K-Pop idol compatibility score?'}
                </div>
                <Link
                  href={isBeautyHeader ? '/?tab=beauty' : '/'}
                  className={`px-5 py-2.5 rounded-xl font-black text-xs sm:text-sm whitespace-nowrap text-center transition-all shrink-0 ${
                    isBeautyHeader
                      ? 'bg-pink-500 hover:bg-pink-400 text-white shadow-lg'
                      : 'bg-yellow-500 hover:bg-yellow-400 text-black shadow-lg'
                  }`}
                >
                  {isBeautyHeader ? 'Try Free Color Scan →' : 'Check My Free Saju →'}
                </Link>
              </div>
            );
          })()}

          <div className="prose prose-invert prose-yellow prose-lg max-w-none 
            prose-headings:font-black prose-headings:tracking-tight 
            prose-p:text-zinc-300 prose-p:leading-relaxed 
            prose-a:text-yellow-500 prose-a:no-underline hover:prose-a:underline
            prose-strong:text-white prose-strong:font-bold">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
          </div>
        </article>

        {(data.tags && (data.tags.some((t) => t.includes('Beauty') || t.includes('Color')) || (data.title && (data.title.includes('Color') || data.title.includes('Beauty'))))) ? (
          <div className="mt-12 pt-8 border-t border-white/10 text-sm text-zinc-500 italic">
            Disclaimer: This style analysis is for entertainment purposes only. It is not affiliated with, or endorsed by, the individuals mentioned.
          </div>
        ) : (
          <div className="mt-12 pt-8 border-t border-white/10 text-sm text-zinc-500 italic">
            Disclaimer: This analysis is based on publicly available birth data and is for entertainment purposes only. It is not affiliated with, or endorsed by, the individuals mentioned.
          </div>
        )}

        {availableLanguages.length > 1 && (
          <nav
            aria-label="Available languages"
            className="mt-10 pt-6 border-t border-white/10"
          >
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-zinc-500 mb-3">
              <Globe size={14} className="text-yellow-500/80" />
              <span>Available in {availableLanguages.length} Languages</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {availableLanguages.map((lang) => {
                const targetSlug = `${baseSlug}-${lang.code}`;
                const isCurrent = lang.code === currentLang && slug === targetSlug;
                return (
                  <Link
                    key={lang.code}
                    href={`/blog/${targetSlug}`}
                    prefetch={false}
                    hrefLang={lang.code}
                    lang={lang.code}
                    aria-current={isCurrent ? 'page' : undefined}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                      isCurrent
                        ? 'bg-yellow-500/15 border-yellow-500/40 text-yellow-400'
                        : 'bg-white/[0.03] border-white/10 text-zinc-400 hover:text-white hover:border-yellow-500/30 hover:bg-white/[0.06]'
                    }`}
                  >
                    <span className="uppercase opacity-70 mr-1.5">{lang.code}</span>
                    <span>{lang.native}</span>
                  </Link>
                );
              })}
            </div>
          </nav>
        )}

        <BlogEngagement title={data.title} slug={slug} />

        <InlineBriefSubscribe
          source={`blog_${slug.slice(0, 40)}`}
          accent={slug.includes('personal-color') || slug.includes('beauty') ? 'pink' : 'gold'}
        />

        {(() => {
          const isBeauty =
            slug.includes('personal-color') ||
            slug.includes('beauty') ||
            data.tags?.some((tag) =>
              tag.toLowerCase().includes('color') || tag.toLowerCase().includes('beauty') || tag.toLowerCase().includes('makeup')
            );
          const relatedPosts = getRelatedPosts(slug, currentLang, Boolean(isBeauty));

          return (
            <>
              {relatedPosts.length > 0 && (
                <section className="mt-14 pt-10 border-t border-white/10">
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="text-xl font-black text-white">Keep Exploring • Related Stories</h3>
                    <Link href="/blog" className="text-xs font-bold text-yellow-400 hover:underline">
                      All Articles &rarr;
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {relatedPosts.map((post) => (
                      <Link
                        key={post.slug}
                        href={`/blog/${post.slug}`}
                        prefetch={false}
                        className="p-4 rounded-2xl bg-zinc-900/75 border border-white/10 hover:border-yellow-500/40 transition-all flex flex-col justify-between group"
                      >
                        <div>
                          <div className="text-sm font-black text-white group-hover:text-yellow-400 transition-colors line-clamp-2 mb-2 leading-snug">
                            {post.title}
                          </div>
                          {post.excerpt && (
                            <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                              {post.excerpt}
                            </p>
                          )}
                        </div>
                        <div className="text-[11px] font-bold text-yellow-500/80 mt-3">
                          Read Guide &rarr;
                        </div>
                      </Link>
                    ))}
                  </div>
                </section>
              )}

              {isBeauty ? (
                <div className="mt-14 p-8 bg-gradient-to-br from-zinc-900 to-black border border-pink-500/30 rounded-3xl text-center">
                  <h3 className="text-2xl font-black mb-4">Find Your K-Pop Celebrity Color Twin (Free)</h3>
                  <p className="text-zinc-400 mb-6">Upload a selfie for your instant 12-season Korean Personal Color diagnosis, or shop official K-Beauty shades with discount code <strong className="text-pink-400">KVIBE777</strong>.</p>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                    <Link href="/?tab=beauty" className="w-full sm:w-auto inline-block px-8 py-4 bg-pink-500 text-white font-black rounded-xl hover:bg-pink-400 transition-colors shadow-[0_0_20px_rgba(236,72,153,0.3)]">
                      Try Free 12-Season AI Color Scan &rarr;
                    </Link>
                    <a href="https://www.yesstyle.com/en/korean-beauty-makeup/list.html/bcc.15478_bpt.46?rco=KVIBE777" target="_blank" rel="noopener noreferrer" className="w-full sm:w-auto inline-block px-6 py-4 bg-white text-black font-black rounded-xl hover:bg-pink-100 transition-colors shadow-lg text-sm">
                      Shop K-Beauty (Code: KVIBE777)
                    </a>
                  </div>
                </div>
              ) : (
                <div className="mt-14 p-8 bg-gradient-to-br from-zinc-900 to-black border border-yellow-500/30 rounded-3xl text-center">
                  <h3 className="text-2xl font-black mb-4">Discover Your Own Cosmic Blueprint (Free)</h3>
                  <p className="text-zinc-400 mb-6">Decode your Korean Four Pillars &amp; K-Pop idol compatibility in 10 seconds.</p>
                  <Link href="/" className="inline-block px-8 py-4 bg-yellow-500 text-black font-black rounded-xl hover:bg-yellow-400 transition-colors shadow-[0_0_20px_rgba(234,179,8,0.3)]">
                    Analyze My Free Saju &rarr;
                  </Link>
                </div>
              )}
            </>
          );
        })()}
      </main>
    </div>
  );
}
