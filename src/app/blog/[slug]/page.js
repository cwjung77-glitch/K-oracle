import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import BlogEngagement from '@/components/features/BlogEngagement';
import BlogNavbar from '@/components/features/BlogNavbar';
import { ArrowLeft, Globe } from 'lucide-react';

const BASE_URL = 'https://www.thekoracle.com';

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
        <Link href="/blog" className="inline-flex items-center gap-2 text-zinc-400 hover:text-yellow-500 transition-colors mb-12 font-bold text-sm">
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

        {(() => {
          const isBeauty = data.tags?.some((tag) =>
            tag.toLowerCase().includes('color') || tag.toLowerCase().includes('beauty') || tag.toLowerCase().includes('makeup')
          );

          if (isBeauty) {
            return (
              <div className="mt-20 p-8 bg-gradient-to-br from-zinc-900 to-black border border-pink-500/30 rounded-3xl text-center">
                <h3 className="text-2xl font-black mb-4">Find Your K-Pop Celebrity Twin</h3>
                <p className="text-zinc-400 mb-6">Upload a selfie and get your premium 12-season Korean Personal Color Analysis, or shop official K-Beauty shades with extra discount code <strong className="text-pink-400">KVIBE777</strong>.</p>
                <div className="mb-4">
                  <a href="https://www.yesstyle.com/en/korean-beauty-makeup/list.html/bcc.15478_bpt.46?rco=KVIBE777" target="_blank" rel="noopener noreferrer" className="inline-block px-8 py-4 bg-white text-black font-black rounded-xl hover:bg-pink-100 transition-colors shadow-lg">
                    Shop K-Beauty on YesStyle (Code: KVIBE777) &rarr;
                  </a>
                </div>
                <Link href="/?tab=beauty" className="inline-block px-8 py-4 bg-pink-500 text-white font-black rounded-xl hover:bg-pink-400 transition-colors shadow-[0_0_20px_rgba(236,72,153,0.3)]">
                  Start Analysis ($9.99)
                </Link>
              </div>
            );
          }

          return (
            <div className="mt-20 p-8 bg-gradient-to-br from-zinc-900 to-black border border-yellow-500/30 rounded-3xl text-center">
              <h3 className="text-2xl font-black mb-4">Discover Your Own Cosmic Blueprint</h3>
              <p className="text-zinc-400 mb-6">Let K-Oracle decode your destiny just like the stars of K-Pop.</p>
              <Link href="/" className="inline-block px-8 py-4 bg-yellow-500 text-black font-black rounded-xl hover:bg-yellow-400 transition-colors shadow-[0_0_20px_rgba(234,179,8,0.3)]">
                Analyze My Saju
              </Link>
            </div>
          );
        })()}
      </main>
    </div>
  );
}
