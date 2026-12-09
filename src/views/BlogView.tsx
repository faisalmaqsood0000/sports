import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Flame,
  Loader2,
  MessageCircle,
  Play,
  RefreshCw,
  Search,
  Sparkles,
  Tag,
  Trash2,
  Upload,
  Wand2,
  Zap,
} from 'lucide-react';
import { INITIAL_BLOG_POSTS } from '../data/initialBlogs';
import {
  AutoBlogSchedulerState,
  BlogDashboardPayload,
  BlogPost,
  KeywordTopicIdea,
  UploadedKeywordBatch,
} from '../types/blog';
import { buildWhatsAppLink } from '../utils/whatsapp';
import { smoothScrollToTop } from '../utils/smoothScroll';

interface BlogViewProps {
  onOpenTrialModal: () => void;
  initialSlug?: string | null;
  onSelectSlug?: (slug: string | null) => void;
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

const SAMPLE_KEYWORDS_CONTENT = `Premier League 4K IPTV UK
Watch Sky Sports UHD Firestick 2026
TNT Sports Champions League live stream UK
Silverstone British Grand Prix 4K streaming
TiviMate buffer free settings UK broadband
Watch Six Nations Rugby 4K Smart TV
England Test Cricket Sky Sports live stream
Wimbledon Centre Court 4K HDR stream
Heavyweight boxing PPV UK streaming guide
Best IPTV player for Samsung and LG Smart TV
Premier League 3pm blackout fixtures UK
FA Cup Wembley Final 4K broadcast guide
`;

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

function formatDateTime(iso: string | null): string {
  if (!iso) return 'Not scheduled yet';
  try {
    return new Date(iso).toLocaleString('en-GB', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export const BlogView: React.FC<BlogViewProps> = ({
  onOpenTrialModal,
  initialSlug = null,
  onSelectSlug,
}) => {
  const [posts, setPosts] = useState<BlogPost[]>(INITIAL_BLOG_POSTS);
  const [keywordQueue, setKeywordQueue] = useState<KeywordTopicIdea[]>([]);
  const [uploadedBatches, setUploadedBatches] = useState<UploadedKeywordBatch[]>([]);
  const [scheduler, setScheduler] = useState<AutoBlogSchedulerState>({
    enabled: true,
    intervalMinutes: 60,
    lastRunAt: null,
    nextRunAt: null,
    totalAutoPublished: 0,
  });

  const [isLoadingDashboard, setIsLoadingDashboard] = useState(true);
  const [activeTab, setActiveTab] = useState<'published' | 'studio'>('published');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedSlug, setSelectedSlug] = useState<string | null>(initialSlug);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Studio states
  const [autoBatchCount, setAutoBatchCount] = useState<number>(1);
  const [preferQueueOnAuto, setPreferQueueOnAuto] = useState<boolean>(true);
  const [isAutoPublishing, setIsAutoPublishing] = useState<boolean>(false);
  const [publishingTopicId, setPublishingTopicId] = useState<string | null>(null);
  const [isAnalyzingKeywords, setIsAnalyzingKeywords] = useState<boolean>(false);
  const [isUpdatingScheduler, setIsUpdatingScheduler] = useState<boolean>(false);

  const [pastedKeywords, setPastedKeywords] = useState<string>('');
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [maxTopicsToExtract, setMaxTopicsToExtract] = useState<number>(6);
  const [autoPublishOnUpload, setAutoPublishOnUpload] = useState<number>(1);
  const [statusNotice, setStatusNotice] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
    publishedSlug?: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setSelectedSlug(initialSlug);
  }, [initialSlug]);

  const applyDashboardPayload = (data: BlogDashboardPayload) => {
    if (Array.isArray(data.posts) && data.posts.length > 0) {
      setPosts(data.posts);
    }
    if (Array.isArray(data.keywordQueue)) {
      setKeywordQueue(data.keywordQueue);
    }
    if (Array.isArray(data.uploadedBatches)) {
      setUploadedBatches(data.uploadedBatches);
    }
    if (data.scheduler) {
      setScheduler(data.scheduler);
    }
  };

  const fetchDashboard = async () => {
    setIsLoadingDashboard(true);
    try {
      const res = await fetch('/api/blogs');
      if (res.ok) {
        const data = (await res.json()) as BlogDashboardPayload;
        applyDashboardPayload(data);
      }
    } catch {
      // Keep initial curated posts when offline
    } finally {
      setIsLoadingDashboard(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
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

  const pendingQueueTopics = useMemo(
    () => keywordQueue.filter((t) => t.status === 'pending'),
    [keywordQueue]
  );

  // File upload handler (.txt, .csv, .json)
  const handleKeywordFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      setUploadedFileName(file.name);
      setPastedKeywords(text);
      setStatusNotice({
        type: 'info',
        text: `Loaded "${file.name}". Click "Read Keywords & Pick Best Topics" to extract SEO topics.`,
      });
    } catch {
      setStatusNotice({
        type: 'error',
        text: 'Could not read the selected file. Please try a UTF-8 .txt, .csv, or .json file.',
      });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDownloadSampleKeywords = () => {
    const blob = new Blob([SAMPLE_KEYWORDS_CONTENT], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'british-sports-keywords-sample.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleAnalyzeKeywords = async () => {
    const trimmed = pastedKeywords.trim();
    if (!trimmed) {
      setStatusNotice({
        type: 'error',
        text: 'Please upload a keywords file (.txt, .csv, .json) or paste keywords first.',
      });
      return;
    }

    setIsAnalyzingKeywords(true);
    setStatusNotice(null);

    try {
      const res = await fetch('/api/blogs/upload-keywords', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: uploadedFileName || 'pasted-keywords.txt',
          content: trimmed,
          maxTopics: maxTopicsToExtract,
          autoPublishCount: autoPublishOnUpload,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to analyze keywords');
      }

      if (data.dashboard) {
        applyDashboardPayload(data.dashboard);
      }

      const publishedFromUpload = (data.autoPublished || []) as BlogPost[];
      setStatusNotice({
        type: 'success',
        text:
          publishedFromUpload.length > 0
            ? `Read ${data.extractedCount} keywords from "${data.batch?.filename || 'keywords'}", picked ${data.topics?.length || 0} best topics, and auto-published ${publishedFromUpload.length} article(s) immediately. Remaining topics are queued for Auto-Pilot.`
            : `Read ${data.extractedCount} keywords from "${data.batch?.filename || 'keywords'}" and curated ${data.topics?.length || 0} high-impact British Sports blog topics ready for Auto-Pilot.`,
        publishedSlug: publishedFromUpload[0]?.slug,
      });
    } catch (err) {
      setStatusNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to analyze keywords.',
      });
    } finally {
      setIsAnalyzingKeywords(false);
    }
  };

  const handlePublishQueuedTopic = async (topic: KeywordTopicIdea) => {
    setPublishingTopicId(topic.id);
    setStatusNotice(null);

    try {
      const res = await fetch('/api/blogs/publish-topic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicId: topic.id,
          sourceType: 'keyword-file',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to publish topic');
      }
      if (data.dashboard) {
        applyDashboardPayload(data.dashboard);
      }
      setStatusNotice({
        type: 'success',
        text: `Published "${data.post?.title}" with authentic Wikimedia Commons sports photography.`,
        publishedSlug: data.post?.slug,
      });
    } catch (err) {
      setStatusNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not publish this topic.',
      });
    } finally {
      setPublishingTopicId(null);
    }
  };

  const handleAutoPublishBatch = async (overrideCount?: number, overrideQueue?: boolean) => {
    const count = overrideCount ?? autoBatchCount;
    const useQueue = overrideQueue ?? preferQueueOnAuto;
    setIsAutoPublishing(true);
    setStatusNotice(null);

    try {
      const res = await fetch('/api/blogs/auto-publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          count,
          useKeywordQueue: useQueue,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Auto-publish failed');
      }
      if (data.dashboard) {
        applyDashboardPayload(data.dashboard);
      }
      const publishedPosts = (data.published || []) as BlogPost[];
      if (publishedPosts.length > 0) {
        setStatusNotice({
          type: 'success',
          text:
            publishedPosts.length === 1
              ? `Auto-published "${publishedPosts[0].title}" with real internet photography.`
              : `Auto-published ${publishedPosts.length} new British Sports articles with authentic internet photography.`,
          publishedSlug: publishedPosts[0].slug,
        });
      }
    } catch (err) {
      setStatusNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Auto-publish encountered an error.',
      });
    } finally {
      setIsAutoPublishing(false);
    }
  };

  const handleUpdateScheduler = async (enabled: boolean, intervalMinutes: number) => {
    setIsUpdatingScheduler(true);
    try {
      const res = await fetch('/api/blogs/scheduler', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled, intervalMinutes }),
      });
      const data = await res.json();
      if (res.ok && data.dashboard) {
        applyDashboardPayload(data.dashboard);
        setStatusNotice({
          type: 'info',
          text: enabled
            ? `Auto-Pilot enabled: a new British Sports blog post will publish every ${intervalMinutes >= 60 ? `${intervalMinutes / 60} hour(s)` : `${intervalMinutes} minutes`}.`
            : 'Auto-Pilot scheduler paused.',
        });
      }
    } catch {
      setStatusNotice({
        type: 'error',
        text: 'Could not update Auto-Pilot scheduler settings.',
      });
    } finally {
      setIsUpdatingScheduler(false);
    }
  };

  const handleDeletePost = async (e: React.MouseEvent, postId: string) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/blogs/${encodeURIComponent(postId)}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok && data.dashboard) {
        applyDashboardPayload(data.dashboard);
        if (activePost?.id === postId) {
          handleClosePost();
        }
      }
    } catch {
      // ignore
    }
  };

  const handleDeleteQueuedTopic = async (topicId: string) => {
    try {
      const res = await fetch(`/api/blogs/queue/${encodeURIComponent(topicId)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (res.ok && data.dashboard) {
        applyDashboardPayload(data.dashboard);
      }
    } catch {
      // ignore
    }
  };

  // =========================================================================
  // FULL ARTICLE READER VIEW
  // =========================================================================
  if (activePost) {
    const relatedPosts = posts
      .filter((p) => p.slug !== activePost.slug)
      .sort((a, b) => (a.category === activePost.category ? -1 : b.category === activePost.category ? 1 : 0))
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
          {/* Top Breadcrumb / Back */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <button
              onClick={handleClosePost}
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-blue-400 hover:text-blue-300 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to British Sports Blog</span>
            </button>

            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider bg-blue-500/15 text-blue-300 border border-blue-500/30">
                {activePost.category}
              </span>
              {activePost.isAutoGenerated && (
                <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 inline-flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  {activePost.sourceType === 'keyword-file' ? 'Keyword Studio' : 'Auto-Published'}
                </span>
              )}
            </div>
          </div>

          {/* Editorial Header */}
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

          {/* Authentic Internet Feature Photograph */}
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

          {/* Key Takeaways Summary Box */}
          {activePost.keyTakeaways.length > 0 && (
            <section className="mb-9 rounded-2xl bg-gradient-to-br from-blue-950/40 via-slate-900 to-slate-900 border border-blue-500/25 p-5 sm:p-6">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-blue-400 mb-3 flex items-center gap-2">
                <Zap className="w-4 h-4" />
                Matchday Key Takeaways
              </h2>
              <ul className="space-y-2.5">
                {activePost.keyTakeaways.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-200 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Editorial Body Sections */}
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

          {/* SEO Tags & Secondary Keywords */}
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

          {/* Article FAQ Accordion */}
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

          {/* Matchday Conversion CTA */}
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

          {/* Related Articles */}
          {relatedPosts.length > 0 && (
            <section className="mt-12 pt-8 border-t border-slate-800">
              <h3 className="text-lg font-bold text-white mb-5">More British Sports Coverage</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                {relatedPosts.map((rel) => (
                  <button
                    key={rel.id}
                    onClick={() => handleOpenPost(rel.slug)}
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
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    );
  }

  // =========================================================================
  // MAIN BLOG INDEX + AUTO-BLOGGING & KEYWORDS UPLOAD STUDIO
  // =========================================================================
  const featuredPost = filteredPosts[0] || null;
  const gridPosts = filteredPosts.slice(1);

  return (
    <div className="min-h-screen bg-[#0B1120] py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Editorial Header & Mode Switch */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-slate-800/90">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-400">
              <Flame className="w-4 h-4 text-red-500" />
              <span>British Sports Editorial & Auto-Blogging Hub</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              British Sports Blog & Auto-Publisher
            </h1>
            <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
              In-depth Premier League, Formula 1, Champions League, Rugby, Cricket & Boxing guides illustrated with authentic real-world sports photography—plus automated keyword-file topic extraction and instant publishing.
            </p>
          </div>

          {/* Primary Mode Tabs */}
          <div className="inline-flex p-1 rounded-xl bg-slate-900 border border-slate-800 self-start lg:self-auto">
            <button
              onClick={() => setActiveTab('published')}
              className={`px-4 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition-all inline-flex items-center gap-2 ${
                activeTab === 'published'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Published Blogs ({posts.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('studio')}
              className={`px-4 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition-all inline-flex items-center gap-2 ${
                activeTab === 'studio'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Wand2 className="w-4 h-4" />
              <span>Auto-Blogger & Keywords</span>
              {pendingQueueTopics.length > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] rounded bg-white/20 text-white">
                  {pendingQueueTopics.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Status Notification Banner */}
        {statusNotice && (
          <div
            className={`rounded-xl px-4 py-3.5 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm ${
              statusNotice.type === 'success'
                ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
                : statusNotice.type === 'error'
                ? 'bg-red-950/50 border-red-500/40 text-red-200'
                : 'bg-blue-950/50 border-blue-500/40 text-blue-200'
            }`}
          >
            <span>{statusNotice.text}</span>
            <div className="flex items-center gap-2 shrink-0">
              {statusNotice.publishedSlug && (
                <button
                  onClick={() => handleOpenPost(statusNotice.publishedSlug!)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <span>Read Article</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                onClick={() => setStatusNotice(null)}
                className="text-xs text-slate-300 hover:text-white underline"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 1: PUBLISHED BLOGS                                            */}
        {/* ================================================================= */}
        {activeTab === 'published' && (
          <div className="space-y-8">
            {/* Search & Category Filter Bar */}
            <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Premier League, F1, Firestick, keywords..."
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

            {isLoadingDashboard && posts.length === 0 ? (
              <div className="py-20 text-center text-slate-400 flex flex-col items-center gap-3">
                <Loader2 className="w-7 h-7 animate-spin text-blue-400" />
                <span>Loading British Sports articles...</span>
              </div>
            ) : filteredPosts.length === 0 ? (
              <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-10 text-center space-y-3">
                <p className="text-white font-bold text-lg">No matching articles found</p>
                <p className="text-sm text-slate-400">
                  Clear your search filter or publish a fresh article in the Auto-Blogger Studio.
                </p>
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('All');
                    }}
                    className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold"
                  >
                    Reset Filters
                  </button>
                  <button
                    onClick={() => setActiveTab('studio')}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                  >
                    Open Auto-Blogger Studio
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Featured Lead Story */}
                {featuredPost && (
                  <div
                    onClick={() => handleOpenPost(featuredPost.slug)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') handleOpenPost(featuredPost.slug);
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
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider bg-blue-600/20 text-blue-300 border border-blue-500/30">
                            {featuredPost.category}
                          </span>
                          {featuredPost.isAutoGenerated && (
                            <span className="px-2 py-1 rounded-md text-[11px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 inline-flex items-center gap-1">
                              <Sparkles className="w-3 h-3" />
                              {featuredPost.sourceType === 'keyword-file' ? 'From Keywords' : 'Auto-Blog'}
                            </span>
                          )}
                        </div>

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
                  </div>
                )}

                {/* Editorial Grid */}
                {gridPosts.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {gridPosts.map((post) => (
                      <article
                        key={post.id}
                        onClick={() => handleOpenPost(post.slug)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') handleOpenPost(post.slug);
                        }}
                        className="group cursor-pointer rounded-2xl overflow-hidden bg-slate-900/90 border border-slate-800 hover:border-blue-500/50 transition-all flex flex-col shadow-lg"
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
                          <div className="absolute top-3 left-3 flex items-center gap-1.5">
                            <span className="px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider bg-slate-950/85 backdrop-blur text-blue-300 border border-white/10">
                              {post.category}
                            </span>
                            {post.isAutoGenerated && (
                              <span className="px-2 py-1 rounded-md text-[10px] font-bold bg-emerald-600/90 text-white">
                                {post.sourceType === 'keyword-file' ? 'Keyword' : 'Auto'}
                              </span>
                            )}
                          </div>
                          {post.isAutoGenerated && (
                            <button
                              onClick={(e) => handleDeletePost(e, post.id)}
                              title="Delete auto-generated post"
                              className="absolute top-3 right-3 p-1.5 rounded-lg bg-slate-950/80 hover:bg-red-600 text-slate-300 hover:text-white transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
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
                      </article>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 2: AUTO-BLOGGER & KEYWORDS FILE UPLOAD STUDIO                 */}
        {/* ================================================================= */}
        {activeTab === 'studio' && (
          <div className="space-y-8">
            {/* Top Row: One-Click Auto-Publisher + Auto-Pilot Scheduler */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Instant Auto-Blog Generator */}
              <section className="lg:col-span-7 rounded-2xl bg-slate-900/90 border border-slate-800 p-6 space-y-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 inline-flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      Instant Auto-Publishing Engine
                    </span>
                    <h2 className="text-xl font-extrabold text-white">
                      Auto-Generate & Publish British Sports Blogs
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-400">
                      Automatically writes SEO-structured UK sports articles and fetches verified real-world sports photography from Wikimedia Commons.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-300">
                      Articles to Publish Now
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[1, 2, 3].map((n) => (
                        <button
                          key={n}
                          onClick={() => setAutoBatchCount(n)}
                          className={`py-2.5 rounded-lg text-xs font-bold border transition-colors ${
                            autoBatchCount === n
                              ? 'bg-emerald-600 border-emerald-500 text-white'
                              : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          {n} {n === 1 ? 'Article' : 'Articles'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-300">
                      Topic Source Priority
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => setPreferQueueOnAuto(true)}
                        className={`py-2.5 px-2 rounded-lg text-xs font-bold border transition-colors ${
                          preferQueueOnAuto
                            ? 'bg-blue-600 border-blue-500 text-white'
                            : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        Keyword Queue ({pendingQueueTopics.length})
                      </button>
                      <button
                        onClick={() => setPreferQueueOnAuto(false)}
                        className={`py-2.5 px-2 rounded-lg text-xs font-bold border transition-colors ${
                          !preferQueueOnAuto
                            ? 'bg-blue-600 border-blue-500 text-white'
                            : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        Fresh UK Sports
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    onClick={() => handleAutoPublishBatch()}
                    disabled={isAutoPublishing}
                    className="px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-60 text-white text-sm font-bold inline-flex items-center gap-2 shadow-lg shadow-emerald-900/30 transition-all"
                  >
                    {isAutoPublishing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Writing & Fetching Real Sports Photos...</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4" />
                        <span>
                          Auto-Publish {autoBatchCount}{' '}
                          {autoBatchCount === 1 ? 'Blog Post' : 'Blog Posts'} Now
                        </span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={fetchDashboard}
                    disabled={isLoadingDashboard}
                    className="px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoadingDashboard ? 'animate-spin' : ''}`} />
                    <span>Refresh Feed</span>
                  </button>
                </div>
              </section>

              {/* Auto-Pilot Background Scheduler */}
              <section className="lg:col-span-5 rounded-2xl bg-slate-900/90 border border-slate-800 p-6 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
                        Hands-Free Schedule
                      </span>
                      <h2 className="text-lg font-extrabold text-white mt-0.5">
                        Auto-Pilot Blogging
                      </h2>
                    </div>
                    <button
                      disabled={isUpdatingScheduler}
                      onClick={() =>
                        handleUpdateScheduler(!scheduler.enabled, scheduler.intervalMinutes)
                      }
                      className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors border ${
                        scheduler.enabled
                          ? 'bg-emerald-600 border-emerald-500 text-white'
                          : 'bg-slate-950 border-slate-700 text-slate-300 hover:text-white'
                      }`}
                    >
                      {scheduler.enabled ? 'Auto-Pilot: ON' : 'Auto-Pilot: OFF'}
                    </button>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed">
                    When enabled, the server automatically publishes the next pending keyword topic (or a fresh British Sports story) on your schedule.
                  </p>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-300">
                      Publish Frequency
                    </label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[
                        { label: '15m', value: 15 },
                        { label: '1h', value: 60 },
                        { label: '6h', value: 360 },
                        { label: 'Daily', value: 1440 },
                      ].map((opt) => (
                        <button
                          key={opt.value}
                          disabled={isUpdatingScheduler}
                          onClick={() => handleUpdateScheduler(scheduler.enabled, opt.value)}
                          className={`py-2 rounded-lg text-xs font-bold border transition-colors ${
                            scheduler.intervalMinutes === opt.value
                              ? 'bg-blue-600 border-blue-500 text-white'
                              : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-slate-950/90 border border-slate-800/90 p-3.5 text-xs space-y-1.5 text-slate-400">
                  <div className="flex items-center justify-between">
                    <span>Auto-Published Total</span>
                    <span className="font-bold text-white">{scheduler.totalAutoPublished}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Last Auto-Run</span>
                    <span className="text-slate-300">{formatDateTime(scheduler.lastRunAt)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Next Scheduled Run</span>
                    <span className="text-emerald-400 font-medium">
                      {scheduler.enabled ? formatDateTime(scheduler.nextRunAt) : 'Paused'}
                    </span>
                  </div>
                </div>
              </section>
            </div>

            {/* Keywords File Upload & AI Best-Topics Extraction */}
            <section className="rounded-2xl bg-slate-900/90 border border-slate-800 p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-400 inline-flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" />
                    Keywords File Upload & Topic Strategist
                  </span>
                  <h2 className="text-xl font-extrabold text-white">
                    Upload Keyword Files (.txt, .csv, .json) & Generate Best Topics
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-400">
                    Upload your SEO keyword sheet or paste keywords below. Our AI reads every keyword, removes duplicates, clusters them into the highest-value British Sports topics, and lets you publish them with real sports photos.
                  </p>
                </div>

                <button
                  onClick={handleDownloadSampleKeywords}
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 shrink-0 self-start sm:self-auto"
                >
                  <Download className="w-3.5 h-3.5 text-blue-400" />
                  <span>Sample Keywords (.txt)</span>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Upload Dropzone */}
                <div className="lg:col-span-5 space-y-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".txt,.csv,.json,text/plain,text/csv,application/json"
                    onChange={handleKeywordFileSelect}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full h-44 rounded-xl border-2 border-dashed border-slate-700 hover:border-blue-500 bg-slate-950/70 hover:bg-slate-950 transition-all flex flex-col items-center justify-center gap-2.5 p-5 text-center"
                  >
                    <div className="w-11 h-11 rounded-xl bg-blue-600/15 border border-blue-500/30 flex items-center justify-center text-blue-400">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-sm font-bold text-white">
                        {uploadedFileName
                          ? `Selected: ${uploadedFileName}`
                          : 'Click to Upload Keywords File'}
                      </p>
                      <p className="text-xs text-slate-400">
                        Supports .TXT (one keyword per line), .CSV exports, or .JSON lists
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5">
                    <span className="text-xs font-semibold text-slate-300">
                      Best Topics to Curate:
                    </span>
                    <select
                      value={maxTopicsToExtract}
                      onChange={(e) => setMaxTopicsToExtract(Number(e.target.value))}
                      className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs font-bold text-white focus:outline-none focus:border-blue-500"
                    >
                      <option value={4}>Top 4 Topics</option>
                      <option value={6}>Top 6 Topics</option>
                      <option value={8}>Top 8 Topics</option>
                      <option value={10}>Top 10 Topics</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30 px-3.5 py-2.5">
                    <span className="text-xs font-semibold text-emerald-200">
                      Auto-Publish on Upload:
                    </span>
                    <select
                      value={autoPublishOnUpload}
                      onChange={(e) => setAutoPublishOnUpload(Number(e.target.value))}
                      className="bg-slate-900 border border-emerald-500/40 rounded-lg px-2.5 py-1 text-xs font-bold text-white focus:outline-none focus:border-emerald-400"
                    >
                      <option value={1}>Auto-Publish Top 1 Now</option>
                      <option value={2}>Auto-Publish Top 2 Now</option>
                      <option value={3}>Auto-Publish Top 3 Now</option>
                      <option value={0}>Queue Only (Auto-Pilot)</option>
                    </select>
                  </div>
                </div>

                {/* Keywords Editor / Preview */}
                <div className="lg:col-span-7 flex flex-col gap-3">
                  <textarea
                    value={pastedKeywords}
                    onChange={(e) => setPastedKeywords(e.target.value)}
                    rows={7}
                    placeholder={`Paste keywords (one per line) or upload a .txt / .csv / .json file...\n\nExample:\nPremier League 4K IPTV UK\nWatch Sky Sports UHD Firestick 2026\nSilverstone British GP live stream\nTiviMate anti buffering settings`}
                    className="w-full flex-1 rounded-xl bg-slate-950 border border-slate-800 focus:border-blue-500 focus:outline-none p-3.5 text-xs sm:text-sm text-slate-200 placeholder-slate-500 font-mono leading-relaxed"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-slate-400">
                      {pastedKeywords.trim()
                        ? `${pastedKeywords.trim().split(/\r?\n/).filter(Boolean).length} lines ready to analyze`
                        : 'Upload a file or paste keywords to begin'}
                    </span>
                    <button
                      onClick={handleAnalyzeKeywords}
                      disabled={isAnalyzingKeywords || !pastedKeywords.trim()}
                      className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-bold inline-flex items-center gap-2 transition-colors"
                    >
                      {isAnalyzingKeywords ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>
                            {autoPublishOnUpload > 0
                              ? 'Reading Keywords & Auto-Publishing...'
                              : 'Reading Keywords & Picking Best Topics...'}
                          </span>
                        </>
                      ) : (
                        <>
                          <Wand2 className="w-4 h-4" />
                          <span>
                            {autoPublishOnUpload > 0
                              ? `Read Keywords & Auto-Publish (${autoPublishOnUpload})`
                              : 'Read Keywords & Pick Best Topics'}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Uploaded Keyword File History */}
              {uploadedBatches.length > 0 && (
                <div className="pt-4 border-t border-slate-800">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                    Recently Read Keyword Files
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {uploadedBatches.slice(0, 6).map((batch) => (
                      <div
                        key={batch.id}
                        className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs flex items-center gap-2 text-slate-300"
                      >
                        <FileText className="w-3.5 h-3.5 text-blue-400" />
                        <span className="font-semibold text-white">{batch.filename}</span>
                        <span className="text-slate-500">·</span>
                        <span>{batch.keywordCount} kw</span>
                        <span className="text-slate-500">→</span>
                        <span className="text-emerald-400 font-semibold">
                          {batch.topicsGenerated} topics
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* AI-Curated Best Topics Queue */}
            <section className="rounded-2xl bg-slate-900/90 border border-slate-800 p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-extrabold text-white">
                    Best Topics Queue From Your Keywords ({keywordQueue.length})
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                    Publish any topic individually with one click, or batch-publish the top 3 pending topics automatically.
                  </p>
                </div>

                {pendingQueueTopics.length > 0 && (
                  <button
                    onClick={() =>
                      handleAutoPublishBatch(Math.min(3, pendingQueueTopics.length), true)
                    }
                    disabled={isAutoPublishing}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-2 shrink-0 self-start sm:self-auto"
                  >
                    {isAutoPublishing ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Zap className="w-3.5 h-3.5" />
                    )}
                    <span>
                      Publish Top {Math.min(3, pendingQueueTopics.length)} Pending Topics
                    </span>
                  </button>
                )}
              </div>

              {keywordQueue.length === 0 ? (
                <div className="rounded-xl bg-slate-950/70 border border-slate-800/80 p-8 text-center space-y-2">
                  <p className="text-sm font-bold text-slate-200">
                    No keyword topics queued yet
                  </p>
                  <p className="text-xs text-slate-400 max-w-md mx-auto">
                    Upload a keywords file above (or download our sample `.txt` file and upload it) to see AI-selected high-ranking British Sports topics appear here.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {keywordQueue.map((topic) => {
                    const isPublishingThis = publishingTopicId === topic.id;
                    const isPublished = topic.status === 'published';
                    return (
                      <div
                        key={topic.id}
                        className={`rounded-xl border p-4 flex flex-col justify-between gap-4 ${
                          isPublished
                            ? 'bg-emerald-950/20 border-emerald-500/30'
                            : 'bg-slate-950/90 border-slate-800'
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-blue-600/20 text-blue-300 border border-blue-500/30">
                              {topic.category}
                            </span>
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] text-slate-500 truncate max-w-[140px]">
                                {topic.sourceFile}
                              </span>
                              <button
                                onClick={() => handleDeleteQueuedTopic(topic.id)}
                                title="Remove topic from queue"
                                className="text-slate-500 hover:text-red-400 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
                            {topic.title}
                          </h3>
                          <p className="text-xs text-slate-400 leading-relaxed">{topic.angle}</p>

                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-semibold">
                              Target: {topic.targetKeyword}
                            </span>
                            {topic.secondaryKeywords.slice(0, 3).map((kw, i) => (
                              <span
                                key={i}
                                className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400 text-[11px]"
                              >
                                {kw}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-slate-800/80">
                          <span className="text-[11px] text-slate-500">{topic.searchIntent}</span>
                          {isPublished && topic.publishedSlug ? (
                            <button
                              onClick={() => handleOpenPost(topic.publishedSlug!)}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-xs font-bold inline-flex items-center gap-1.5"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Published — Read</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => handlePublishQueuedTopic(topic)}
                              disabled={isPublishingThis || isAutoPublishing}
                              className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5"
                            >
                              {isPublishingThis ? (
                                <>
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  <span>Publishing...</span>
                                </>
                              ) : (
                                <>
                                  <Sparkles className="w-3.5 h-3.5" />
                                  <span>Publish Article</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
};
