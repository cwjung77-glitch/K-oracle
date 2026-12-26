import fs from 'fs';
import path from 'path';
import { idolsDB } from '@/data/idols';
import { parseIdolName } from '@/utils/slugify';

export const dynamic = 'force-static';

const FRONTMATTER_DATE_REGEX = /^date:\s*["']?(\d{4}-\d{2}-\d{2})["']?/m;
const FALLBACK_DATE = new Date('2026-08-23T00:00:00.000Z');

function extractPostLastModified(filePath, readBuffer) {
  let fd;
  try {
    fd = fs.openSync(filePath, 'r');
    const bytesRead = fs.readSync(fd, readBuffer, 0, readBuffer.length, 0);
    const headerChunk = readBuffer.toString('utf8', 0, bytesRead);
    const match = headerChunk.match(FRONTMATTER_DATE_REGEX);
    if (match) {
      return new Date(`${match[1]}T00:00:00.000Z`);
    }
    return fs.fstatSync(fd).mtime;
  } catch {
    return FALLBACK_DATE;
  } finally {
    if (fd !== undefined) {
      try {
        fs.closeSync(fd);
      } catch {
        // ignore close error
      }
    }
  }
}

function getFileMtime(filePath) {
  try {
    return fs.statSync(filePath).mtime;
  } catch {
    return FALLBACK_DATE;
  }
}

export default function sitemap() {
  const baseUrl = 'https://www.thekoracle.com';

  const contentDir = path.join(process.cwd(), 'src/content/blog');
  let blogUrls = [];
  let latestBlogDate = FALLBACK_DATE;

  try {
    const files = fs.readdirSync(contentDir);
    const readBuffer = Buffer.alloc(500);
    blogUrls = files
      .filter((file) => file.endsWith('.md'))
      .map((file) => {
        const filePath = path.join(contentDir, file);
        const lastModified = extractPostLastModified(filePath, readBuffer);
        if (lastModified > latestBlogDate) {
          latestBlogDate = lastModified;
        }
        return {
          url: `${baseUrl}/blog/${file.replace('.md', '')}`,
          lastModified,
          changeFrequency: 'weekly',
          priority: 0.8,
        };
      });
  } catch (e) {
    // ignore
  }

  const idolsLastModified = getFileMtime(path.join(process.cwd(), 'src/data/idols.js'));
  const idolUrls = idolsDB.map((idol) => {
    const { slug } = parseIdolName(idol.name);
    return {
      url: `${baseUrl}/idols/${slug}`,
      lastModified: idolsLastModified,
      changeFrequency: 'monthly',
      priority: 0.7,
    };
  });

  const siteLastModified =
    latestBlogDate > idolsLastModified ? latestBlogDate : idolsLastModified;

  return [
    {
      url: baseUrl,
      lastModified: siteLastModified,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: siteLastModified,
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: latestBlogDate,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/idols`,
      lastModified: idolsLastModified,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    ...idolUrls,
    ...blogUrls,
  ];
}
