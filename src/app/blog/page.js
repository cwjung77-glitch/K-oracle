import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

import BlogFilter from '@/components/features/BlogFilter';
import BlogNavbar from '@/components/features/BlogNavbar';

// SEO Metadata for the main blog page
export const metadata = {
  title: 'K-Oracle Blog - Saju, Destiny, & K-Culture Insights',
  description: 'Explore the mysteries of Korean Saju, K-Pop idol compatibility, and deep fortune telling insights on the K-Oracle blog.',
  alternates: {
    canonical: '/blog',
  },
};

export default function BlogIndex() {
  const contentDir = path.join(process.cwd(), 'src/content/blog');

  let posts = [];
  try {
    const files = fs.readdirSync(contentDir).filter((file) => file.endsWith('.md'));
    // Deduplicate to 1 canonical entry per topic (prefer -en) to cut /blog RSC payload by ~92%
    const topicMap = new Map();
    for (const file of files) {
      const slug = file.replace('.md', '');
      const m = slug.match(/(.+)-(en|es|th|id|ja|de|it|pt|pl|ru|vi|fr)$/);
      const base = m ? m[1] : slug;
      const lang = m ? m[2] : 'en';
      const existing = topicMap.get(base);
      if (!existing || lang === 'en') {
        topicMap.set(base, file);
      }
    }

    posts = Array.from(topicMap.values())
      .map((file) => {
        const filePath = path.join(contentDir, file);
        const fileContent = fs.readFileSync(filePath, 'utf8');
        const { data } = matter(fileContent);
        const rawExcerpt = String(data.excerpt || '').trim();

        return {
          title: data.title || '',
          excerpt: rawExcerpt.length > 115 ? `${rawExcerpt.slice(0, 112)}...` : rawExcerpt,
          date: data.date ? String(data.date).slice(0, 10) : '',
          author: data.author || 'K-Oracle',
          tags: Array.isArray(data.tags) ? data.tags.slice(0, 3) : [],
          slug: file.replace('.md', ''),
        };
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  } catch (err) {
    console.error("Error reading blog posts:", err);
  }

  return (
    <div className="relative min-h-screen bg-[#050505] text-white font-sans selection:bg-yellow-500 selection:text-black pb-24 overflow-hidden">
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[70%] bg-purple-600/5 blur-[150px] rounded-full mix-blend-screen pointer-events-none" />
      <div className="absolute top-[10%] right-[-10%] w-[50%] h-[80%] bg-yellow-600/5 blur-[150px] rounded-full mix-blend-screen pointer-events-none" />
      <div className="absolute bottom-[-20%] left-[10%] w-[70%] h-[60%] bg-pink-600/5 blur-[150px] rounded-full mix-blend-screen pointer-events-none" />

      <BlogNavbar />

      <main className="max-w-5xl mx-auto px-6 pt-32 relative z-10">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-black mb-4 tracking-tighter">
            Cosmic <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-pink-500">Insights</span>
          </h1>
          <p className="text-zinc-400 text-lg max-w-xl mx-auto">
            Deep dives into Korean Saju astrology, K-Pop destiny charts, and 12-season personal color styling across 12 languages.
          </p>
        </div>

        <BlogFilter posts={posts} />
      </main>
    </div>
  );
}
