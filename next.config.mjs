/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  async redirects() {
    return [
      {
        source: '/blog/bts-jungkook-saju-love-compatibility-:lang',
        destination: '/blog/bts-jungkook-saju-analysis-:lang',
        permanent: true,
      },
      {
        source: '/blog/bts-jungkook-saju-analysis-golden-maknae-destiny-:lang',
        destination: '/blog/bts-jungkook-saju-analysis-:lang',
        permanent: true,
      },
      {
        source: '/blog/blackpink-lisa-saju-destiny-analysis-:lang',
        destination: '/blog/blackpink-lisa-saju-analysis-:lang',
        permanent: true,
      },
      {
        source: '/blog/le-sserafim-sakura-saju-analysis',
        destination: '/blog/le-sserafim-sakura-saju-analysis-en',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
