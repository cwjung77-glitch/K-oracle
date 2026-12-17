export default function robots() {
  return {
    rules: [
      {
        userAgent: [
          'Bytespider',
          'PetalBot',
          'GPTBot',
          'ChatGPT-User',
          'CCBot',
          'ClaudeBot',
          'anthropic-ai',
          'Amazonbot',
          'AhrefsBot',
          'SemrushBot',
          'MJ12bot',
          'DotBot',
          'BLEXBot',
          'DataForSeoBot',
          'Meta-ExternalAgent',
          'FacebookBot',
          'Scrapy',
        ],
        disallow: '/',
      },
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/success', '/office'],
      },
    ],
    sitemap: 'https://www.thekoracle.com/sitemap.xml',
  };
}
