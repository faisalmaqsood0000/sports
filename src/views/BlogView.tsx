import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Flame,
  Loader2,
  MessageCircle,
  Search,
  Tag,
  Zap,
} from 'lucide-react';
import { INITIAL_BLOG_POSTS } from '../data/initialBlogs';
import { BlogPost } from '../types/blog';
import { buildWhatsAppLink } from '../utils/whatsapp';
import { smoothScrollToTop } from '../utils/smoothScroll';

interface BlogViewProps {
  onOpenTrialModal: () => void;
  initialSlug?: string | null;
  onSelectSlug?: (slug: string | null) => void;
  onPostsLoaded?: (posts: BlogPost[]) => void;
}

const BLOG_CATEGORIES = [
  'All',
  'Premier League',
  'Formula 1',
  'Champions League',
  'Boxing & UFC',
  'Rugby',
  'Cricket & Tennis',
  'IPTV Guides',
];

const FALLBACK_STADIUM_IMAGE =
  'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Liverpool_Football_Club_-_geograph.org.uk_-_2662943.jpg/1280px-Liverpool_Football_Club_-_geograph.org.uk_-_2662943.jpg';

function formatBlogDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '2026';
  }
}

export const BlogView: React.FC<BlogViewProps> = ({
  onOpenTrialModal,
  initialSlug = null,
  onSelectSlug,
  onPostsLoaded,
}) => {
  const [posts, setPosts] = useState<BlogPost[]>(INITIAL_BLOG_POSTS);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedSlug, setSelectedSlug] = useState<string | null>(initialSlug);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  useEffect(() => {
    setSelectedSlug(initialSlug);
  }, [initialSlug]);

  useEffect(() => {
    let active = true;
    (async () => {
      setIsLoading(true);
      try {
        const res = await fetch('/api/blogs');
        if (res.ok) {
          const data = (await res.json()) as { posts?: BlogPost[] };
          if (active && Array.isArray(data.posts) && data.posts.length > 0) {
            setPosts(data.posts);
            onPostsLoaded?.(data.posts);
          }
        }
      } catch {
        // Keep initial curated posts when offline
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleOpenPost = (slug: string) => {
    setSelectedSlug(slug);
    setOpenFaqIndex(0);
    onSelectSlug?.(slug);
    smoothScrollToTop(450);
  };

  const handleClosePost = () => {
    setSelectedSlug(null);
    onSelectSlug?.(null);
    smoothScrollToTop(350);
  };

  const activePost = useMemo(() => {
    if (!selectedSlug) return null;
    return posts.find((p) => p.slug === selectedSlug) || null;
  }, [posts, selectedSlug]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesCat =
        selectedCategory === 'All' ||
        post.category.toLowerCase() === selectedCategory.toLowerCase();
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.targetKeyword.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [posts, selectedCategory, searchQuery]);

  // =========================================================================
  // FULL ARTICLE READER VIEW
  // =========================================================================
  if (activePost) {
    const relatedPosts = posts
      .filter((p) => p.slug !== activePost.slug)
      .sort((a, b) =>
        a.category === activePost.category ? -1 : b.category === activePost.category ? 1 : 0
      )
      .slice(0, 3);

    const articleWhatsAppUrl = buildWhatsAppLink({
      source: `Blog Article — ${activePost.title}`,
      message: `Hello! I just read "${activePost.title}" on British Sports IPTV and want to start a free 6-hour 4K trial or see sports packages.`,
      details: [
        `Article: ${activePost.title}`,
        `Category: ${activePost.category}`,
        `Topic: ${activePost.targetKeyword}`,
      ],
    });

    return (
      <article className="min-h-screen bg-[#0B1120] py-8 sm:py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <button
              onClick={handleClosePost}
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-blue-400 hover:text-blue-300 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to British Sports Blog</span>
            </button>

            <span className="px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider bg-blue-500/15 text-blue-300 border border-blue-500/30">
              {activePost.category}
            </span>
          </div>

          <header className="space-y-4 mb-8">
            <h1 className="text-2xl sm:text-4xl lg:text-[40px] font-extrabold text-white tracking-tight leading-tight">
              {activePost.title}
            </h1>
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
              {activePost.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400 pt-2 border-t border-slate-800/90">
              <span className="font-semibold text-slate-200">{activePost.author}</span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-blue-400" />
                {formatBlogDate(activePost.publishedAt)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-emerald-400" />
                {activePost.readingTimeMinutes} min read
              </span>
              <span className="inline-flex items-center gap-1.5 text-amber-300 font-medium">
                <Tag className="w-3.5 h-3.5" />
                {activePost.targetKeyword}
              </span>
            </div>
          </header>

          <figure className="mb-9 rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl">
            <div className="aspect-[16/9] w-full overflow-hidden bg-slate-950">
              <img
                src={activePost.imageUrl}
                alt={activePost.imageAlt}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = FALLBACK_STADIUM_IMAGE;
                }}
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption className="px-4 py-3 bg-slate-950/90 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                <span>{activePost.imageCredit}</span>
              </span>
              <a
                href={activePost.imageSourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 font-medium"
              >
                <span>Verified Photo Source</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </figcaption>
          </figure>

          {activePost.keyTakeaways.length > 0 && (
            <section className="mb-9 rounded-2xl bg-gradient-to-br from-blue-950/40 via-slate-900 to-slate-900 border border-blue-500/25 p-5 sm:p-6">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-blue-400 mb-3 flex items-center gap-2">
                <Zap className="w-4 h-4" />
                Matchday Key Takeaways
              </h2>
              <ul className="space-y-2.5">
                {activePost.keyTakeaways.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-slate-200 leading-relaxed"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="space-y-9">
            {activePost.sections.map((section, idx) => (
              <section key={idx} className="space-y-4">
                <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  {section.heading}
                </h2>
                {section.paragraphs.map((para, pIdx) => (
                  <p key={pIdx} className="text-slate-300 text-base leading-8">
                    {para}
                  </p>
                ))}
                {section.bullets && section.bullets.length > 0 && (
                  <ul className="space-y-2 pt-1 pl-1">
                    {section.bullets.map((bullet, bIdx) => (
                      <li
                        key={bIdx}
                        className="flex items-start gap-2.5 text-sm sm:text-base text-slate-200 leading-relaxed"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-2.5 shrink-0" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          <div className="mt-10 pt-6 border-t border-slate-800 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-400 mr-1">Topics:</span>
            {[...new Set([activePost.targetKeyword, ...activePost.tags, ...activePost.secondaryKeywords])]
              .slice(0, 8)
              .map((tag, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 rounded-md text-xs font-medium bg-slate-900 border border-slate-800 text-slate-300"
                >
                  #{tag}
                </span>
              ))}
          </div>

          {activePost.faqs.length > 0 && (
            <section className="mt-10 rounded-2xl bg-slate-900/70 border border-slate-800 p-5 sm:p-6">
              <h2 className="text-lg sm:text-xl font-bold text-white mb-4">
                Frequently Asked Questions
              </h2>
              <div className="divide-y divide-slate-800">
                {activePost.faqs.map((faq, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div key={idx} className="py-3.5 first:pt-0 last:pb-0">
                      <button
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        className="w-full flex items-center justify-between gap-4 text-left"
                      >
                        <span className="text-sm sm:text-base font-semibold text-white">
                          {faq.question}
                        </span>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-blue-400 shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                      </button>
                      {isOpen && (
                        <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">
                          {faq.answer}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          <section className="mt-10 rounded-2xl bg-gradient-to-r from-blue-900/50 via-indigo-950/70 to-emerald-950/40 border border-blue-500/30 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
            <div className="space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                Watch Live in 4K 60fps
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                Test {activePost.category} Streams Free for 6 Hours
              </h3>
              <p className="text-sm text-slate-300 max-w-xl">
                Experience zero-buffering UK sports coverage on Firestick, Smart TV, or mobile with instant WhatsApp activation.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                onClick={onOpenTrialModal}
                className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold transition-colors shadow-lg shadow-blue-900/40"
              >
                Start Free 6h Trial
              </button>
              <a
                href={articleWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Support</span>
              </a>
            </div>
          </section>

          {relatedPosts.length > 0 && (
            <section className="mt-12 pt-8 border-t border-slate-800">
              <h3 className="text-lg font-bold text-white mb-5">More British Sports Coverage</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                {relatedPosts.map((rel) => (
                  <a
                    key={rel.id}
                    href={`/blog/${encodeURIComponent(rel.slug)}`}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                      e.preventDefault();
                      handleOpenPost(rel.slug);
                    }}
                    className="group text-left rounded-xl overflow-hidden bg-slate-900 border border-slate-800 hover:border-blue-500/50 transition-all flex flex-col"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-slate-950">
                      <img
                        src={rel.imageUrl}
                        alt={rel.imageAlt}
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = FALLBACK_STADIUM_IMAGE;
                        }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-blue-400">
                          {rel.category}
                        </span>
                        <h4 className="mt-1 text-sm font-bold text-white group-hover:text-blue-300 line-clamp-2">
                          {rel.title}
                        </h4>
                      </div>
                      <span className="text-[11px] text-slate-400">
                        {rel.readingTimeMinutes} min read
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    );
  }

  // =========================================================================
  // PUBLIC EDITORIAL BLOG INDEX
  // =========================================================================
  const featuredPost = filteredPosts[0] || null;
  const gridPosts = filteredPosts.slice(1);

  return (
    <div className="min-h-screen bg-[#0B1120] py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-2.5 max-w-3xl pb-6 border-b border-slate-800/90">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-400">
            <Flame className="w-4 h-4 text-red-500" />
            <span>British Sports Editorial & 4K Matchday Guides</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            British Sports Blog
          </h1>
          <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
            In-depth Premier League, Formula 1, Champions League, Boxing, Rugby, Cricket & IPTV setup guides illustrated with authentic matchday sports photography.
          </p>
        </div>

        {/* Search & Category Filter Bar */}
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Premier League, F1, Firestick, match guides..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {BLOG_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors border ${
                  selectedCategory === cat
                    ? 'bg-blue-600 border-blue-500 text-white'
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {isLoading && posts.length === 0 ? (
          <div className="py-20 text-center text-slate-400 flex flex-col items-center gap-3">
            <Loader2 className="w-7 h-7 animate-spin text-blue-400" />
            <span>Loading British Sports articles...</span>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-10 text-center space-y-3">
            <p className="text-white font-bold text-lg">No matching articles found</p>
            <p className="text-sm text-slate-400">
              Try clearing your search filter or choosing another sports category.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            {featuredPost && (
              <a
                href={`/blog/${encodeURIComponent(featuredPost.slug)}`}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                  e.preventDefault();
                  handleOpenPost(featuredPost.slug);
                }}
                className="group cursor-pointer rounded-2xl overflow-hidden bg-slate-900/90 border border-slate-800 hover:border-blue-500/60 transition-all grid grid-cols-1 lg:grid-cols-12 shadow-xl"
              >
                <div className="lg:col-span-7 aspect-[16/10] lg:aspect-auto relative overflow-hidden bg-slate-950">
                  <img
                    src={featuredPost.imageUrl}
                    alt={featuredPost.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = FALLBACK_STADIUM_IMAGE;
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-md bg-slate-950/85 backdrop-blur text-[11px] font-medium text-slate-200 inline-flex items-center gap-1.5 border border-white/10 truncate">
                      <Camera className="w-3 h-3 text-blue-400 shrink-0" />
                      <span className="truncate">{featuredPost.imageCredit}</span>
                    </span>
                  </div>
                </div>

                <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-5">
                  <div className="space-y-3">
                    <span className="inline-block px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider bg-blue-600/20 text-blue-300 border border-blue-500/30">
                      {featuredPost.category}
                    </span>

                    <h2 className="text-xl sm:text-2xl font-extrabold text-white group-hover:text-blue-300 transition-colors leading-snug">
                      {featuredPost.title}
                    </h2>
                    <p className="text-sm text-slate-300 leading-relaxed line-clamp-3">
                      {featuredPost.excerpt}
                    </p>

                    <div className="pt-1 flex items-center gap-2 text-xs text-amber-300/90 font-medium">
                      <Tag className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{featuredPost.targetKeyword}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-800 text-xs text-slate-400">
                    <div className="flex items-center gap-3">
                      <span>{formatBlogDate(featuredPost.publishedAt)}</span>
                      <span>·</span>
                      <span>{featuredPost.readingTimeMinutes} min read</span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 font-bold text-blue-400 group-hover:translate-x-0.5 transition-transform">
                      <span>Read Full Guide</span>
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </a>
            )}

            {gridPosts.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {gridPosts.map((post) => (
                  <article
                    key={post.id}
                    className="group rounded-2xl overflow-hidden bg-slate-900/90 border border-slate-800 hover:border-blue-500/50 transition-all flex flex-col shadow-lg"
                  >
                    <a
                      href={`/blog/${encodeURIComponent(post.slug)}`}
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                        e.preventDefault();
                        handleOpenPost(post.slug);
                      }}
                      className="flex flex-col flex-1 cursor-pointer"
                    >
                      <div className="aspect-[16/10] w-full relative overflow-hidden bg-slate-950">
                        <img
                          src={post.imageUrl}
                          alt={post.imageAlt}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = FALLBACK_STADIUM_IMAGE;
                          }}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-3 left-3">
                          <span className="px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider bg-slate-950/85 backdrop-blur text-blue-300 border border-white/10">
                            {post.category}
                          </span>
                        </div>
                      </div>

                      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                        <div className="space-y-2.5">
                          <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-blue-300 transition-colors leading-snug line-clamp-2">
                            {post.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed line-clamp-3">
                            {post.excerpt}
                          </p>
                        </div>

                        <div className="space-y-2.5 pt-3 border-t border-slate-800/80">
                          <div className="flex items-center gap-1.5 text-[11px] text-amber-300/90 font-medium truncate">
                            <Tag className="w-3 h-3 shrink-0" />
                            <span className="truncate">{post.targetKeyword}</span>
                          </div>
                          <div className="flex items-center justify-between text-xs text-slate-400">
                            <span className="inline-flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-slate-500" />
                              {formatBlogDate(post.publishedAt)}
                            </span>
                            <span className="inline-flex items-center gap-1 text-blue-400 font-semibold">
                              <span>{post.readingTimeMinutes}m read</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </span>
                          </div>
                        </div>
                      </div>
                    </a>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
