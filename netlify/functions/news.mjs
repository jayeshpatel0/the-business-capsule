
import Parser from 'rss-parser';

const parser = new Parser({
  timeout: 14000,
  headers: {
    'User-Agent': 'TheBusinessCapsule/1.0 (+https://thebusinesscapsule.netlify.app)'
  },
  customFields: {
    item: [
      ['media:content', 'mediaContent', { keepArray: true }],
      ['media:thumbnail', 'mediaThumbnail', { keepArray: true }],
      ['enclosure', 'enclosure'],
      ['content:encoded', 'contentEncoded']
    ]
  }
});

const FEEDS = [
  { name: 'Google News · Business India', url: 'https://news.google.com/rss/search?q=business+India&hl=en-IN&gl=IN&ceid=IN:en', category: 'Business' },
  { name: 'Google News · Indian Startups', url: 'https://news.google.com/rss/search?q=Indian+startups+funding&hl=en-IN&gl=IN&ceid=IN:en', category: 'Startups' },
  { name: 'Google News · Technology', url: 'https://news.google.com/rss/search?q=technology+AI+India&hl=en-IN&gl=IN&ceid=IN:en', category: 'Technology' },
  { name: 'Google News · Markets', url: 'https://news.google.com/rss/search?q=India+stock+market+economy&hl=en-IN&gl=IN&ceid=IN:en', category: 'Markets' },
  { name: 'Google News · Marketing', url: 'https://news.google.com/rss/search?q=marketing+advertising+brands+India&hl=en-IN&gl=IN&ceid=IN:en', category: 'Marketing' },
  { name: 'Press Information Bureau', url: 'https://www.pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3', category: 'India' },
  { name: 'RBI Press Releases', url: 'https://www.rbi.org.in/Scripts/BS_PressReleaseRSS.aspx', category: 'Markets' }
];

const clean = (value = '') =>
  String(value)
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

const hash = value => {
  let h = 0;
  for (let i = 0; i < value.length; i++) {
    h = ((h << 5) - h + value.charCodeAt(i)) | 0;
  }
  return Math.abs(h).toString(36);
};

const classify = (title, fallback) => {
  const t = title.toLowerCase();

  if (/startup|founder|funding|venture capital|unicorn/.test(t)) return 'Startups';
  if (/artificial intelligence|\bai\b|technology|tech |software|cyber|google|microsoft|apple|meta /.test(t)) return 'Technology';
  if (/stock|market|sensex|nifty|shares|rbi|inflation|banking|economy|gdp|rupee/.test(t)) return 'Markets';
  if (/marketing|advertis|brand|campaign|social media|consumer|agency/.test(t)) return 'Marketing';
  if (/india|government|ministry|policy|scheme|parliament/.test(t) && fallback === 'India') return 'India';

  return fallback || 'Business';
};

// Extract an image URL from HTML content.
function imageFromHtml(html = '') {
  if (!html) return '';

  const patterns = [
    /<img[^>]+src=["']([^"']+)["']/i,
    /<img[^>]+data-src=["']([^"']+)["']/i,
    /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i
  ];

  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match?.[1]) return match[1];
  }

  return '';
}

// Extract images from different RSS formats.
function extractImage(item) {
  const mediaContent = Array.isArray(item.mediaContent)
    ? item.mediaContent
    : item.mediaContent ? [item.mediaContent] : [];

  const mediaThumbnail = Array.isArray(item.mediaThumbnail)
    ? item.mediaThumbnail
    : item.mediaThumbnail ? [item.mediaThumbnail] : [];

  const candidates = [
    ...mediaContent.map(x => x?.$?.url || x?.url),
    ...mediaThumbnail.map(x => x?.$?.url || x?.url),
    item.enclosure?.url,
    imageFromHtml(item.contentEncoded),
    imageFromHtml(item.content),
    imageFromHtml(item.description)
  ];

  return candidates.find(url =>
    typeof url === 'string' &&
    /^https?:\/\//i.test(url) &&
    /\.(jpg|jpeg|png|webp|gif)(\?.*)?$/i.test(url)
  ) || candidates.find(url =>
    typeof url === 'string' &&
    /^https?:\/\//i.test(url)
  ) || '';
}

export default async () => {
  const fetchedAt = new Date().toISOString();

  const results = await Promise.allSettled(
    FEEDS.map(async feed => {
      const parsed = await parser.parseURL(feed.url);

      return (parsed.items || []).map(item => {
        const title = clean(item.title);
        const link = item.link || item.guid || '';
        const description = clean(
          item.contentSnippet || item.summary || item.content || ''
        );

        const publishedAt = item.isoDate || item.pubDate || fetchedAt;

        return {
          id: hash(`${title}-${link}`),
          title,
          summary: description.slice(0, 260) ||
            'Open the original publisher’s report for the full story.',
          category: classify(title, feed.category),
          source: clean(item.creator || item.author || feed.name),
          publishedAt,
          url: link,
          image: extractImage(item),
          tag: 'Latest update'
        };
      }).filter(item =>
        item.title && item.url.startsWith('http')
      );
    })
  );

  const articles = results.flatMap(result =>
    result.status === 'fulfilled' ? result.value : []
  );

  const unique = [
    ...new Map(articles.map(article => [article.url, article])).values()
  ]
    .sort((a, b) =>
      new Date(b.publishedAt).getTime() -
      new Date(a.publishedAt).getTime()
    )
    .slice(0, 60);

  return new Response(JSON.stringify({
    success: true,
    fetchedAt,
    count: unique.length,
    articles: unique,
    feedsChecked: FEEDS.length,
    imagesFound: unique.filter(article => article.image).length
  }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=180, s-maxage=300, stale-while-revalidate=600',
      'Access-Control-Allow-Origin': '*'
    }
  });
};
