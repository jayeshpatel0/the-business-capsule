
import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowUpRight,
  ArrowRight,
  Search,
  Menu,
  X,
  TrendingUp,
  Rocket,
  Cpu,
  BriefcaseBusiness,
  Megaphone,
  Globe2,
  Clock3,
  RefreshCw,
  ChevronRight,
  Instagram,
  ExternalLink,
  Zap,
  Newspaper
} from 'lucide-react';

import './styles.css';

const categories = [
  'All News',
  'Business',
  'Startups',
  'Technology',
  'Markets',
  'Marketing',
  'India'
];

const icons = {
  Business: BriefcaseBusiness,
  Startups: Rocket,
  Technology: Cpu,
  Markets: TrendingUp,
  Marketing: Megaphone,
  India: Globe2,
  'All News': Newspaper
};

const fallbackStories = [
  {
    id: 'f1',
    title: 'India’s startup ecosystem continues to attract fresh entrepreneurial energy',
    summary:
      'A look at the founders, ideas and business shifts shaping the next chapter of India’s startup story.',
    category: 'Startups',
    source: 'The Business Capsule',
    publishedAt: new Date().toISOString(),
    url: 'https://www.startupindia.gov.in/',
    image: '',
    tag: 'Startup spotlight'
  },
  {
    id: 'f2',
    title: 'The business trends leaders should keep on their radar',
    summary:
      'From digital-first customer journeys to smarter operations, these are the themes worth watching.',
    category: 'Business',
    source: 'The Business Capsule',
    publishedAt: new Date().toISOString(),
    url: 'https://www.pib.gov.in/',
    image: '',
    tag: 'Editor’s pick'
  },
  {
    id: 'f3',
    title: 'Technology is changing how modern businesses compete',
    summary:
      'New tools are reshaping productivity, customer experience and the way teams build products.',
    category: 'Technology',
    source: 'The Business Capsule',
    publishedAt: new Date().toISOString(),
    url: 'https://www.meity.gov.in/',
    image: '',
    tag: 'Tech brief'
  },
  {
    id: 'f4',
    title: 'What makes a brand memorable in a crowded market?',
    summary:
      'Consistency, a clear promise and customer trust remain at the centre of lasting brand building.',
    category: 'Marketing',
    source: 'The Business Capsule',
    publishedAt: new Date().toISOString(),
    url: 'https://www.exchange4media.com/',
    image: '',
    tag: 'Growth ideas'
  }
];

const formatDate = (value) => {
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? 'Latest update'
    : date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
};

const timeAgo = (value) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Recently';
  }

  const mins = Math.max(
    1,
    Math.floor((Date.now() - date.getTime()) / 60000)
  );

  if (mins < 60) {
    return `${mins} min ago`;
  }

  const hrs = Math.floor(mins / 60);

  if (hrs < 24) {
    return `${hrs} hr${hrs > 1 ? 's' : ''} ago`;
  }

  return `${Math.floor(hrs / 24)} days ago`;
};

// Checks whether an image URL is usable.
const getImageUrl = (image) => {
  if (!image || typeof image !== 'string') {
    return '';
  }

  const value = image.trim();

  if (!value || value.startsWith('data:')) {
    return '';
  }

  try {
    const url = new URL(value);

    if (url.protocol !== 'https:' && url.protocol !== 'http:') {
      return '';
    }

    return url.href;
  } catch {
    return '';
  }
};

// Branded fallback when an article has no image.
function ImageFallback({ category = 'Business', featured = false }) {
  const Icon = icons[category] || Newspaper;

  return (
    <div
      className={`image-fallback ${
        featured ? 'image-fallback-featured' : ''
      }`}
    >
      <div className="image-fallback-pattern" />

      <div className="image-fallback-content">
        <div className="image-fallback-icon">
          <Icon size={featured ? 48 : 36} strokeWidth={1.4} />
        </div>

        <span>THE BUSINESS CAPSULE</span>
      </div>

      {featured && (
        <div className="image-fallback-caption">
          THE BIG PICTURE
          <ArrowUpRight size={17} />
        </div>
      )}
    </div>
  );
}

// Image component with automatic fallback.
function NewsImage({
  src,
  alt,
  category,
  featured = false
}) {
  const [failed, setFailed] = useState(false);

  const imageUrl = getImageUrl(src);

  useEffect(() => {
    setFailed(false);
  }, [imageUrl]);

  if (!imageUrl || failed) {
    return (
      <ImageFallback
        category={category}
        featured={featured}
      />
    );
  }

  return (
    <div
      className={`news-image ${
        featured ? 'news-image-featured' : ''
      }`}
    >
      <img
        src={imageUrl}
        alt={alt || 'Business news'}
        loading={featured ? 'eager' : 'lazy'}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
      />

      {featured && (
        <div className="news-image-caption">
          THE BIG PICTURE
          <ArrowUpRight size={17} />
        </div>
      )}
    </div>
  );
}

function App() {
  const [stories, setStories] = useState([]);
  const [active, setActive] = useState('All News');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [visible, setVisible] = useState(9);

  const loadNews = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/.netlify/functions/news');

      if (!response.ok) {
        throw new Error(
          'News service is temporarily unavailable.'
        );
      }

      const data = await response.json();

      if (!data.articles || !data.articles.length) {
        throw new Error(
          'No fresh stories were returned by the feeds.'
        );
      }

      setStories(data.articles);
      setLastUpdated(
        data.fetchedAt || new Date().toISOString()
      );
    } catch (err) {
      setError(err.message);

      setStories((oldStories) =>
        oldStories.length ? oldStories : fallbackStories
      );

      setLastUpdated(new Date().toISOString());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNews();

    const timer = setInterval(() => {
      loadNews();
    }, 5 * 60 * 1000);

    return () => clearInterval(timer);
  }, []);

  const filtered = useMemo(() => {
    return stories.filter((story) => {
      const categoryMatch =
        active === 'All News' || story.category === active;

      const searchableText = `
        ${story.title || ''}
        ${story.summary || ''}
        ${story.source || ''}
        ${story.category || ''}
      `.toLowerCase();

      const searchMatch = searchableText.includes(
        query.toLowerCase()
      );

      return categoryMatch && searchMatch;
    });
  }, [stories, active, query]);

  const featured =
    filtered[0] || stories[0] || fallbackStories[0];

  const rest = filtered.filter(
    (story) => story.id !== featured?.id
  );

  const scrollToNews = () => {
    document
      .getElementById('latest-news')
      ?.scrollIntoView({ behavior: 'smooth' });
  };

  const selectCategory = (category) => {
    setActive(category);
    setVisible(9);
  };

  return (
    <div className="app-shell">

      {/* TOP STRIP */}
      <div className="topline">
        <div className="container topline-inner">
          <span>
            <span className="live-dot" />
            YOUR DAILY DOSE OF BUSINESS INTELLIGENCE
          </span>

          <span className="topline-right">
            Independent perspectives. Smarter decisions.
          </span>
        </div>
      </div>

      {/* HEADER */}
      <header className="header">
        <div className="container nav-wrap">

          <a
            className="brand"
            href="#home"
            aria-label="The Business Capsule home"
          >
            <img
              src="/logo.webp"
              alt="The Business Capsule logo"
            />

            <span className="brand-copy">
              <b>THE BUSINESS</b>
              <strong>CAPSULE</strong>
            </span>
          </a>

          <button
            className="mobile-toggle"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X /> : <Menu />}
          </button>

          <nav
            className={
              mobileOpen
                ? 'nav-links open'
                : 'nav-links'
            }
          >
            <a href="#home" onClick={() => setMobileOpen(false)}>
              Home
            </a>

            <a
              href="#latest-news"
              onClick={() => setMobileOpen(false)}
            >
              Latest News
            </a>

            <a
              href="#categories"
              onClick={() => setMobileOpen(false)}
            >
              Categories
            </a>

            <a href="#about" onClick={() => setMobileOpen(false)}>
              About
            </a>

            <a
              className="nav-cta"
              href="https://www.instagram.com/thebusinesscapsule/"
              target="_blank"
              rel="noreferrer"
            >
              Follow us
              <ArrowUpRight size={15} />
            </a>
          </nav>

        </div>
      </header>

      <main id="home">

        {/* HERO */}
        <section className="hero">
          <div className="container hero-grid">

            <div className="hero-copy">
              <div className="eyebrow">
                <span className="eyebrow-line" />
                BUSINESS. IDEAS. WHAT’S NEXT.
              </div>

              <h1>
                Big business stories.
                <br />
                <em>Made simple.</em>
              </h1>

              <p className="hero-lede">
                The insights, updates and ideas shaping
                tomorrow’s business — explained clearly,
                so you can stay ahead today.
              </p>

              <div className="hero-actions">
                <button
                  className="primary-btn"
                  onClick={scrollToNews}
                >
                  Explore latest news
                  <ArrowRight size={17} />
                </button>

                <a className="text-link" href="#about">
                  Discover our story
                  <ArrowUpRight size={16} />
                </a>
              </div>

              <div className="hero-proof">
                <div className="proof-icon">
                  <Zap size={17} />
                </div>

                <span>
                  Startups <b>·</b> Business <b>·</b>
                  Technology <b>·</b> Growth
                </span>
              </div>
            </div>

            <div className="hero-art">
              <div className="art-orbit orbit-one" />
              <div className="art-orbit orbit-two" />

              <div className="art-card card-top">
                <span className="mini-label">
                  THE DAILY BRIEF
                </span>

                <TrendingUp size={25} />

                <b>Ideas into impact.</b>

                <small>
                  Understand what moves business.
                </small>
              </div>

              <div className="art-core">
                <img
                  src="/logo.webp"
                  alt="The Business Capsule emblem"
                />
              </div>

              <div className="art-card card-bottom">
                <span className="live-dot" />
                LIVE NEWS DESK
                <strong>Stay informed.</strong>
              </div>

              <div className="yellow-spark">↗</div>
            </div>

          </div>
        </section>

        {/* NEWS TICKER */}
        <section className="ticker">
          <div className="container ticker-inner">

            <span className="ticker-label">
              <span className="live-dot" />
              THE PULSE
            </span>

            <div className="ticker-text">
              Business moves fast. We help you make sense
              of it. <b>•</b> Fresh headlines. Useful context.
              Bigger ideas.
            </div>

            <button
              onClick={loadNews}
              className="ticker-refresh"
              title="Refresh news"
              disabled={loading}
            >
              <RefreshCw
                size={15}
                className={loading ? 'refresh-spinning' : ''}
              />
            </button>

          </div>
        </section>

        {/* LATEST NEWS */}
        <section
          className="section latest-section"
          id="latest-news"
        >
          <div className="container">

            <div className="section-heading">
              <div>
                <div className="eyebrow">
                  <span className="eyebrow-line" />
                  WHAT’S HAPPENING NOW
                </div>

                <h2>
                  Latest <em>news & updates</em>
                </h2>

                <p className="section-sub">
                  The stories shaping business, innovation
                  and the world around us.
                </p>
              </div>

              <div className="update-meta">
                <span className="live-pill">
                  <span className="live-dot" />
                  LIVE UPDATES
                </span>

                <small>
                  {lastUpdated
                    ? `Updated ${timeAgo(lastUpdated)}`
                    : 'Connecting to news desk'}
                </small>
              </div>
            </div>

            {/* CATEGORY AND SEARCH */}
            <div className="news-toolbar">

              <div
                className="category-tabs"
                id="categories"
              >
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => selectCategory(category)}
                    className={
                      active === category ? 'active' : ''
                    }
                  >
                    {category}
                  </button>
                ))}
              </div>

              <label className="search-box">
                <Search size={17} />

                <input
                  value={query}
                  onChange={(event) =>
                    setQuery(event.target.value)
                  }
                  placeholder="Search stories..."
                />

                <kbd>⌕</kbd>
              </label>

            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <div className="notice">
                <span>{error}</span>

                <button onClick={loadNews}>
                  Try again
                  <RefreshCw size={14} />
                </button>
              </div>
            )}

            {/* FEATURED NEWS WITH REAL IMAGE */}
            {featured && (
              <article className="featured-story">

                <div className="featured-visual">
                  <NewsImage
                    src={featured.image}
                    alt={featured.title}
                    category={featured.category}
                    featured
                  />
                </div>

                <div className="featured-content">

                  <div className="story-meta">
                    <span className="category-tag">
                      {featured.category}
                    </span>

                    <span>
                      <Clock3 size={13} />
                      {timeAgo(featured.publishedAt)}
                    </span>
                  </div>

                  <h3>{featured.title}</h3>

                  <p>{featured.summary}</p>

                  <div className="story-footer">
                    <span>
                      {featured.source || 'News desk'}
                      <b> · </b>
                      {formatDate(featured.publishedAt)}
                    </span>

                    <a
                      href={featured.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Read full story
                      <ArrowUpRight size={16} />
                    </a>
                  </div>

                </div>
              </article>
            )}

            {/* NEWS CARDS WITH REAL IMAGES */}
            <div className="news-grid">

              {rest.slice(0, visible).map((story, index) => (
                <article
                  className="news-card"
                  key={story.id || `${story.title}-${index}`}
                >

                  <div
                    className={`card-visual visual-${index % 4}`}
                  >
                    <NewsImage
                      src={story.image}
                      alt={story.title}
                      category={story.category}
                    />

                    <span className="card-category-label">
                      {story.category}
                    </span>
                  </div>

                  <div className="news-card-body">

                    <div className="story-meta">
                      <span>{story.category}</span>

                      <span>
                        <Clock3 size={12} />
                        {timeAgo(story.publishedAt)}
                      </span>
                    </div>

                    <h3>{story.title}</h3>

                    <p>{story.summary}</p>

                    <div className="story-footer">
                      <span>
                        {story.source || 'News desk'}
                      </span>

                      <a
                        href={story.url}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Read ${story.title}`}
                      >
                        <ArrowUpRight size={17} />
                      </a>
                    </div>

                  </div>
                </article>
              ))}

            </div>

            {/* EMPTY SEARCH */}
            {!loading && filtered.length === 0 && (
              <div className="empty-state">
                <Search size={28} />

                <h3>No stories found</h3>

                <p>
                  Try another keyword or choose a
                  different category.
                </p>

                <button
                  className="text-link"
                  onClick={() => {
                    setQuery('');
                    setActive('All News');
                  }}
                >
                  Clear filters
                  <ArrowRight size={15} />
                </button>
              </div>
            )}

            {/* LOAD MORE */}
            {filtered.length > visible + 1 && (
              <div className="load-more-wrap">
                <button
                  className="outline-btn"
                  onClick={() =>
                    setVisible((value) => value + 6)
                  }
                >
                  Load more stories
                  <ChevronRight size={16} />
                </button>
              </div>
            )}

            {/* LOADING */}
            {loading && (
              <div className="loading-line">
                <span className="spinner" />
                Updating the newsroom…
              </div>
            )}

          </div>
        </section>

        {/* CATEGORY SECTION */}
        <section className="section category-section">
          <div className="container">

            <div className="section-heading compact">
              <div>
                <div className="eyebrow">
                  <span className="eyebrow-line" />
                  EXPLORE THE CAPSULE
                </div>

                <h2>
                  Knowledge for <em>every ambition.</em>
                </h2>
              </div>
            </div>

            <div className="category-grid">
              {categories.slice(1).map((category) => {
                const CategoryIcon = icons[category];

                return (
                  <button
                    className="category-card"
                    key={category}
                    onClick={() => {
                      selectCategory(category);
                      scrollToNews();
                    }}
                  >
                    <span className="category-icon">
                      <CategoryIcon size={22} />
                    </span>

                    <b>{category}</b>

                    <span>
                      Explore stories
                      <ArrowUpRight size={14} />
                    </span>
                  </button>
                );
              })}
            </div>

          </div>
        </section>

        {/* ABOUT */}
        <section className="about-section" id="about">
          <div className="container about-grid">

            <div className="about-mark">
              <img
                src="/logo.webp"
                alt="The Business Capsule logo"
              />

              <span>LEARN. GROW. BUILD BIGGER.</span>
            </div>

            <div className="about-copy">
              <div className="eyebrow">
                <span className="eyebrow-line" />
                A CLEARER VIEW OF BUSINESS
              </div>

              <h2>
                Business is complex.
                <br />
                <em>Understanding it shouldn’t be.</em>
              </h2>

              <p>
                The Business Capsule is built for curious
                minds, ambitious founders and anyone who
                wants to understand the world of business.
                We bring together important updates, startup
                stories, marketing ideas and practical
                insights — without the noise.
              </p>

              <div className="about-values">
                <div>
                  <b>01</b>
                  <span>Stay informed</span>
                </div>

                <div>
                  <b>02</b>
                  <span>Think smarter</span>
                </div>

                <div>
                  <b>03</b>
                  <span>Build bigger</span>
                </div>
              </div>

              <a
                className="primary-btn"
                href="https://www.instagram.com/thebusinesscapsule/"
                target="_blank"
                rel="noreferrer"
              >
                Join our community
                <Instagram size={17} />
              </a>
            </div>

          </div>
        </section>

        {/* NEWSLETTER */}
        <section className="newsletter">
          <div className="container newsletter-inner">

            <div>
              <div className="eyebrow">
                <span className="eyebrow-line" />
                THE NEXT BIG IDEA STARTS HERE
              </div>

              <h2>
                Stay curious. <em>Stay ahead.</em>
              </h2>

              <p>
                Follow The Business Capsule for business
                updates, startup stories and ideas worth
                sharing.
              </p>
            </div>

            <a
              className="newsletter-btn"
              href="https://www.instagram.com/thebusinesscapsule/"
              target="_blank"
              rel="noreferrer"
            >
              <Instagram size={18} />
              Follow on Instagram
              <ArrowUpRight size={16} />
            </a>

          </div>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="footer">
        <div className="container footer-main">

          <a className="footer-brand" href="#home">
            <img
              src="/logo.webp"
              alt="The Business Capsule"
            />

            <span>
              <b>THE BUSINESS</b>
              <strong>CAPSULE</strong>
            </span>
          </a>

          <p>
            Your daily dose of business intelligence.
            <br />
            Learn. Grow. Build Bigger.
          </p>

          <div className="footer-links">
            <a href="#home">Home</a>
            <a href="#latest-news">Latest News</a>
            <a href="#about">About</a>

            <a
              href="https://www.instagram.com/thebusinesscapsule/"
              target="_blank"
              rel="noreferrer"
            >
              Instagram
              <ExternalLink size={13} />
            </a>
          </div>

        </div>

        <div className="container footer-bottom">
          <span>
            © {new Date().getFullYear()} The Business Capsule.
            All rights reserved.
          </span>

          <span>
            Headlines belong to their respective publishers.
            Read the original story via source links.
          </span>

          <a href="#home">Back to top ↑</a>
        </div>
      </footer>

    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
