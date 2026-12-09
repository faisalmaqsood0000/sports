import fs from 'fs';
import path from 'path';
import { GoogleGenAI, Type } from '@google/genai';
import {
  AutoBlogSchedulerState,
  BlogDashboardPayload,
  BlogPost,
  KeywordTopicIdea,
  UploadedKeywordBatch,
} from '../src/types/blog';
import { INITIAL_BLOG_POSTS } from '../src/data/initialBlogs';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'auto-blog-store.json');

interface BlogStore {
  posts: BlogPost[];
  keywordQueue: KeywordTopicIdea[];
  uploadedBatches: UploadedKeywordBatch[];
  scheduler: AutoBlogSchedulerState;
}

const DEFAULT_FALLBACK_IMAGES: Record<
  string,
  { imageUrl: string; imageCredit: string; imageSourceUrl: string; imageAlt: string }
> = {
  'Premier League': {
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Liverpool_Football_Club_-_geograph.org.uk_-_2662943.jpg/1280px-Liverpool_Football_Club_-_geograph.org.uk_-_2662943.jpg',
    imageCredit: 'Peter Barr · Wikimedia Commons (CC BY-SA 2.0)',
    imageSourceUrl:
      'https://commons.wikimedia.org/wiki/File:Liverpool_Football_Club_-_geograph.org.uk_-_2662943.jpg',
    imageAlt: 'Anfield stadium pitch in Liverpool during matchday',
  },
  'Formula 1': {
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/3/32/Lewis_Hamilton_2013_Britain_Race.jpg/1280px-Lewis_Hamilton_2013_Britain_Race.jpg',
    imageCredit: 'Tim Carey · Wikimedia Commons (CC BY 2.0)',
    imageSourceUrl: 'https://commons.wikimedia.org/wiki/File:Lewis_Hamilton_2013_Britain_Race.jpg',
    imageAlt: 'Formula 1 racing at Silverstone British Grand Prix',
  },
  'Champions League': {
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/d/dc/Fans_at_Wembley_-_England_versus_Ghana.jpg',
    imageCredit: 'philosophyfootball · Wikimedia Commons (CC BY 2.0)',
    imageSourceUrl: 'https://commons.wikimedia.org/wiki/File:Fans_at_Wembley_-_England_versus_Ghana.jpg',
    imageAlt: 'Packed football crowd at Wembley Stadium in London',
  },
  'Boxing & UFC': {
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/KSI_vs_Fury_during_their_boxing_match.jpg/1280px-KSI_vs_Fury_during_their_boxing_match.jpg',
    imageCredit: 'GhaziTwaissi · Wikimedia Commons (CC BY-SA 4.0)',
    imageSourceUrl: 'https://commons.wikimedia.org/wiki/File:KSI_vs_Fury_during_their_boxing_match.jpg',
    imageAlt: 'Live boxing fight night inside a British arena',
  },
  Rugby: {
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Twickehnam_Pitch.jpg/1280px-Twickehnam_Pitch.jpg',
    imageCredit: 'Pete Baugh · Wikimedia Commons (CC BY 2.0)',
    imageSourceUrl: 'https://commons.wikimedia.org/wiki/File:Twickehnam_Pitch.jpg',
    imageAlt: 'Twickenham Stadium rugby pitch in London',
  },
  'Cricket & Tennis': {
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b7/Centre_Court_Scoreboard.JPG/1280px-Centre_Court_Scoreboard.JPG',
    imageCredit: 'Clavecin · Wikimedia Commons (Public domain)',
    imageSourceUrl: 'https://commons.wikimedia.org/wiki/File:Centre_Court_Scoreboard.JPG',
    imageAlt: 'Wimbledon Centre Court grass tennis stadium in London',
  },
};

const AUTO_PILOT_SEED_TOPICS: Array<{
  title: string;
  targetKeyword: string;
  secondaryKeywords: string[];
  category: string;
  imageSearchQuery: string;
}> = [
  {
    title: 'FA Cup & Carabao Cup Wembley Finals 2026: Complete UK 4K Live Streaming Guide',
    targetKeyword: 'FA Cup Wembley live stream 4K UK',
    secondaryKeywords: ['Carabao Cup IPTV UK', 'Wembley football 4K', 'watch English cup finals'],
    category: 'Premier League',
    imageSearchQuery: 'Wembley Stadium football match London crowd',
  },
  {
    title: 'Wimbledon Championships 2026: Watch Every Centre Court Match Live in 4K HDR',
    targetKeyword: 'Wimbledon 2026 4K live stream UK',
    secondaryKeywords: ['Centre Court tennis UHD', 'BBC iPlayer 4K Wimbledon', 'tennis IPTV UK'],
    category: 'Cricket & Tennis',
    imageSearchQuery: 'Wimbledon Centre Court grass tennis match',
  },
  {
    title: 'Anfield & Emirates Stadium Derby Nights: How to Get Zero-Buffering 60fps Football',
    targetKeyword: 'Zero buffering Premier League IPTV UK',
    secondaryKeywords: ['TiviMate 60fps football settings', 'Liverpool Arsenal 4K stream', 'UK sports IPTV'],
    category: 'Premier League',
    imageSearchQuery: 'Anfield stadium Liverpool football pitch',
  },
  {
    title: 'Premier League Multi-View on Firestick 4K Max: Watch 4 Live Matches Simultaneously',
    targetKeyword: 'Firestick 4K IPTV multiview Premier League',
    secondaryKeywords: ['TiviMate multiview setup', 'watch 4 football matches', 'Best IPTV Firestick UK'],
    category: 'IPTV Guides',
    imageSearchQuery: 'football stadium match England Premier League',
  },
  {
    title: 'The Ashes & England Test Cricket Abroad: Never Miss a Session on Sky Sports Cricket',
    targetKeyword: 'Watch England Test Cricket live 4K',
    secondaryKeywords: ['Sky Sports Cricket IPTV', 'Ashes live stream UK', 'cricket IPTV channels'],
    category: 'Cricket & Tennis',
    imageSearchQuery: 'England cricket test match stadium pitch',
  },
  {
    title: 'Formula 1 Night Races & Sprint Weekends: Best 4K IPTV Settings for Motorsport Fans',
    targetKeyword: 'Formula 1 4K HDR streaming IPTV UK',
    secondaryKeywords: ['Sky Sports F1 live stream', 'F1 sprint race UK', 'motorsport 60fps IPTV'],
    category: 'Formula 1',
    imageSearchQuery: 'Formula One racing car track Grand Prix',
  },
];

let schedulerTimer: NodeJS.Timeout | null = null;
let isAutoJobRunning = false;
let cachedGeminiClient: GoogleGenAI | null = null;
let cachedGeminiKey: string | null = null;

function getGeminiClient(): GoogleGenAI {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Add GEMINI_API_KEY in your Hostinger environment variables (or AI Studio Secrets) to enable AI Auto-Blogging and Keyword Topic Extraction.'
    );
  }
  if (cachedGeminiClient && cachedGeminiKey === apiKey) {
    return cachedGeminiClient;
  }
  cachedGeminiClient = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
  cachedGeminiKey = apiKey;
  return cachedGeminiClient;
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 82);
}

function stripHtml(value: string): string {
  return value.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

function ensureStore(): BlogStore {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<BlogStore>;
      if (parsed && Array.isArray(parsed.posts) && parsed.posts.length > 0) {
        return {
          posts: parsed.posts,
          keywordQueue: Array.isArray(parsed.keywordQueue) ? parsed.keywordQueue : [],
          uploadedBatches: Array.isArray(parsed.uploadedBatches) ? parsed.uploadedBatches : [],
          scheduler: parsed.scheduler || {
            enabled: true,
            intervalMinutes: 60,
            lastRunAt: null,
            nextRunAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
            totalAutoPublished: 0,
          },
        };
      }
    }
  } catch (err) {
    console.error('Failed to read blog store, re-seeding:', err);
  }

  const initial: BlogStore = {
    posts: [...INITIAL_BLOG_POSTS],
    keywordQueue: [],
    uploadedBatches: [],
    scheduler: {
      enabled: true,
      intervalMinutes: 60,
      lastRunAt: null,
      nextRunAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
      totalAutoPublished: 0,
    },
  };
  saveStore(initial);
  return initial;
}

function saveStore(store: BlogStore): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to persist blog store:', err);
  }
}

export function getBlogDashboard(): BlogDashboardPayload {
  const store = ensureStore();
  return {
    posts: store.posts,
    keywordQueue: store.keywordQueue,
    uploadedBatches: store.uploadedBatches,
    scheduler: store.scheduler,
  };
}

export function getBlogBySlug(slug: string): BlogPost | null {
  const store = ensureStore();
  return store.posts.find((p) => p.slug === slug) || null;
}

export function deleteBlogById(id: string): boolean {
  const store = ensureStore();
  const prevLen = store.posts.length;
  store.posts = store.posts.filter((p) => p.id !== id);
  if (store.posts.length !== prevLen) {
    saveStore(store);
    return true;
  }
  return false;
}

export function deleteQueuedTopic(topicId: string): boolean {
  const store = ensureStore();
  const prevLen = store.keywordQueue.length;
  store.keywordQueue = store.keywordQueue.filter((t) => t.id !== topicId);
  if (store.keywordQueue.length !== prevLen) {
    saveStore(store);
    return true;
  }
  return false;
}

/**
 * Parses uploaded .txt, .csv, or .json keyword files into a clean deduplicated keyword list.
 */
export function parseKeywordsFromFile(filename: string, rawContent: string): string[] {
  const trimmed = (rawContent || '').trim();
  if (!trimmed) return [];

  const ext = path.extname(filename || '').toLowerCase();
  const rawTerms: string[] = [];

  if (ext === '.json' || trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      const list = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed.keywords)
        ? parsed.keywords
        : Array.isArray(parsed.topics)
        ? parsed.topics
        : [];
      for (const item of list) {
        if (typeof item === 'string') {
          rawTerms.push(item);
        } else if (item && typeof item === 'object') {
          const val = item.keyword || item.term || item.query || item.topic || item.title;
          if (typeof val === 'string') rawTerms.push(val);
        }
      }
    } catch {
      // Fall back to line-based parsing below
    }
  }

  if (rawTerms.length === 0) {
    const lines = trimmed.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      if (ext === '.csv' || (line.includes(',') && lines.length > 2)) {
        // Extract first CSV cell (supports quoted values)
        const match = line.match(/^"([^"]+)"|^([^,;\t]+)/);
        const cell = (match?.[1] || match?.[2] || '').trim();
        if (
          i === 0 &&
          /^(keyword|keywords|search.?term|query|topic|title|phrase)$/i.test(cell)
        ) {
          continue;
        }
        if (cell) rawTerms.push(cell);
      } else {
        // Split comma/semicolon-separated single-line keyword lists as well
        const parts = line.includes(';')
          ? line.split(';')
          : line.split(',').length > 3
          ? line.split(',')
          : [line];
        for (const p of parts) {
          const clean = p.replace(/^[-*•\d.)\s]+/, '').trim();
          if (clean) rawTerms.push(clean);
        }
      }
    }
  }

  const seen = new Set<string>();
  const deduped: string[] = [];
  for (const term of rawTerms) {
    const normalized = term.replace(/\s+/g, ' ').trim();
    const key = normalized.toLowerCase();
    if (normalized.length >= 2 && normalized.length <= 120 && !seen.has(key)) {
      seen.add(key);
      deduped.push(normalized);
      if (deduped.length >= 400) break;
    }
  }
  return deduped;
}

/**
 * Fetches an authentic, high-resolution, real-world sports photograph directly from Wikimedia Commons.
 */
export async function fetchAuthenticInternetImage(
  primaryQuery: string,
  category: string,
  excludeUrls: Set<string> = new Set()
): Promise<{
  imageUrl: string;
  imageAlt: string;
  imageCredit: string;
  imageSourceUrl: string;
}> {
  const categoryQueries: Record<string, string[]> = {
    'Premier League': [
      'Premier League stadium football match England',
      'Wembley Stadium football match pitch',
      'Anfield Old Trafford football match',
    ],
    'Formula 1': [
      'Formula One Grand Prix race car circuit',
      'Silverstone Formula 1 British Grand Prix',
    ],
    'Champions League': [
      'UEFA Champions League football stadium night',
      'European football stadium match floodlights',
    ],
    'Boxing & UFC': [
      'boxing match ring arena fight night',
      'mixed martial arts MMA octagon fight',
    ],
    Rugby: [
      'Twickenham Stadium rugby union match',
      'Six Nations rugby match stadium',
    ],
    'Cricket & Tennis': [
      'England cricket test match Lords stadium',
      'Wimbledon tennis court grass match',
    ],
    'IPTV Guides': [
      'football stadium match night crowd England',
      'Wembley Stadium matchday England',
    ],
  };

  const candidates = [
    primaryQuery,
    ...(categoryQueries[category] || ['British sports stadium match England']),
  ].filter(Boolean);

  for (const query of candidates) {
    try {
      const apiUrl =
        'https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=18&gsrsearch=' +
        encodeURIComponent(query) +
        '&prop=imageinfo&iiprop=url|extmetadata|size|mime&iiurlwidth=1280&format=json&origin=*';

      const response = await fetch(apiUrl, {
        headers: {
          'User-Agent': 'BritishSportsIPTVBlogBot/1.0 (https://britishsportsiptv.com)',
        },
        signal: AbortSignal.timeout(8000),
      });

      if (!response.ok) continue;
      const data = (await response.json()) as {
        query?: {
          pages?: Record<
            string,
            {
              title?: string;
              imageinfo?: Array<{
                url?: string;
                thumburl?: string;
                descriptionurl?: string;
                width?: number;
                height?: number;
                mime?: string;
                extmetadata?: {
                  Artist?: { value?: string };
                  LicenseShortName?: { value?: string };
                  ImageDescription?: { value?: string };
                };
              }>;
            }
          >;
        };
      };

      const pages = Object.values(data.query?.pages || {});
      for (const page of pages) {
        const info = page.imageinfo?.[0];
        if (!info) continue;
        const mime = (info.mime || '').toLowerCase();
        if (!['image/jpeg', 'image/jpg', 'image/webp'].includes(mime)) continue;
        if (!info.width || !info.height || info.width < 900) continue;
        const ratio = info.width / info.height;
        if (ratio < 1.2 || ratio > 2.35) continue;

        const lowerTitle = (page.title || '').toLowerCase();
        if (
          /logo|icon|map|diagram|flag|coat|svg|seal|emblem|19\d\d|18\d\d|painting|drawing|poster|ticket|statue|portrait|headshot|signature|autograph/.test(
            lowerTitle
          )
        ) {
          continue;
        }

        const rawUrl = (info.thumburl || info.url || '').split('?')[0];
        if (!rawUrl) continue;
        const normalizedUrl = rawUrl.replace(
          'https://thumb.wikimedia.org/',
          'https://upload.wikimedia.org/'
        );

        if (excludeUrls.has(normalizedUrl)) continue;

        const artist = stripHtml(info.extmetadata?.Artist?.value || 'Wikimedia Commons').slice(
          0,
          70
        );
        const license = stripHtml(
          info.extmetadata?.LicenseShortName?.value || 'Creative Commons'
        ).slice(0, 30);
        const desc = stripHtml(
          info.extmetadata?.ImageDescription?.value ||
            (page.title || '').replace(/^File:/i, '').replace(/\.[^.]+$/, '').replace(/_/g, ' ')
        ).slice(0, 140);

        return {
          imageUrl: normalizedUrl,
          imageAlt: desc || primaryQuery,
          imageCredit: `${artist} · Wikimedia Commons (${license})`,
          imageSourceUrl: info.descriptionurl || 'https://commons.wikimedia.org',
        };
      }
    } catch {
      // Try next query candidate
    }
  }

  return (
    DEFAULT_FALLBACK_IMAGES[category] ||
    DEFAULT_FALLBACK_IMAGES['Premier League']
  );
}

/**
 * Uses Gemini to analyze uploaded keywords and cluster them into the highest-value British Sports & IPTV blog topics.
 */
export async function analyzeUploadedKeywords(
  filename: string,
  rawContent: string,
  maxTopics = 8
): Promise<{
  extractedCount: number;
  topics: KeywordTopicIdea[];
  batch: UploadedKeywordBatch;
}> {
  const keywords = parseKeywordsFromFile(filename, rawContent);
  if (keywords.length === 0) {
    throw new Error('No valid keywords were found in the uploaded file. Please upload a .txt, .csv, or .json file with one keyword per line.');
  }

  const targetTopicCount = Math.min(Math.max(1, maxTopics), Math.min(12, Math.max(3, keywords.length)));
  const ai = getGeminiClient();

  const prompt = `You are a senior UK Sports & IPTV SEO Editor for British Sports IPTV (britishsportsiptv.com).
Analyze the following uploaded keywords and organize them into the ${targetTopicCount} BEST, highest-converting blog article topics for British sports fans (Premier League, Champions League, Formula 1, Boxing & UFC, Rugby, Cricket & Tennis, or IPTV Guides).

Uploaded Keywords (${keywords.length} total):
${keywords.slice(0, 200).join('\n')}

Rules:
- Pick the best distinct topics so there is NO cannibalization between articles.
- Each topic must use one primary targetKeyword from (or closely matching) the uploaded list and 2-4 secondaryKeywords.
- Category must be one of: "Premier League", "Formula 1", "Champions League", "Boxing & UFC", "Rugby", "Cricket & Tennis", "IPTV Guides".
- "imageSearchQuery" must be a concise 4-7 word English search query for Wikimedia Commons that will return a real-world landscape photograph of a stadium, match, race car, boxing ring, tennis court, or cricket ground (never logos or people's portraits).`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            targetKeyword: { type: Type.STRING },
            secondaryKeywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            category: { type: Type.STRING },
            searchIntent: { type: Type.STRING },
            angle: { type: Type.STRING },
            imageSearchQuery: { type: Type.STRING },
          },
          required: [
            'title',
            'targetKeyword',
            'secondaryKeywords',
            'category',
            'searchIntent',
            'angle',
            'imageSearchQuery',
          ],
        },
      },
    },
  });

  const parsed = JSON.parse((response.text || '[]').trim()) as Array<{
    title: string;
    targetKeyword: string;
    secondaryKeywords: string[];
    category: string;
    searchIntent: string;
    angle: string;
    imageSearchQuery: string;
  }>;

  const now = new Date().toISOString();
  const safeFilename = filename || 'uploaded-keywords.txt';

  const topics: KeywordTopicIdea[] = parsed.map((item, idx) => ({
    id: `topic-${Date.now()}-${idx}`,
    title: item.title,
    targetKeyword: item.targetKeyword,
    secondaryKeywords: Array.isArray(item.secondaryKeywords) ? item.secondaryKeywords.slice(0, 5) : [],
    category: item.category || 'Premier League',
    searchIntent: item.searchIntent || 'Informational / Commercial',
    angle: item.angle || 'In-depth UK sports streaming guide',
    imageSearchQuery: item.imageSearchQuery || `${item.category} stadium match England`,
    sourceFile: safeFilename,
    createdAt: now,
    status: 'pending',
  }));

  const batch: UploadedKeywordBatch = {
    id: `batch-${Date.now()}`,
    filename: safeFilename,
    uploadedAt: now,
    keywordCount: keywords.length,
    sampleKeywords: keywords.slice(0, 12),
    topicsGenerated: topics.length,
  };

  const store = ensureStore();
  store.keywordQueue = [...topics, ...store.keywordQueue].slice(0, 120);
  store.uploadedBatches = [batch, ...store.uploadedBatches].slice(0, 20);
  saveStore(store);

  return {
    extractedCount: keywords.length,
    topics,
    batch,
  };
}

/**
 * Generates a full editorial British Sports blog article using Gemini + fetches an authentic real-world image from Wikimedia Commons, then saves & publishes it.
 */
export async function generateAndPublishArticle(options: {
  topicId?: string;
  title?: string;
  targetKeyword?: string;
  secondaryKeywords?: string[];
  category?: string;
  angle?: string;
  imageSearchQuery?: string;
  sourceType?: 'keyword-file' | 'auto-pilot';
}): Promise<BlogPost> {
  const store = ensureStore();
  let queuedTopic: KeywordTopicIdea | undefined;

  if (options.topicId) {
    queuedTopic = store.keywordQueue.find((t) => t.id === options.topicId);
  }

  let topicTitle = options.title || queuedTopic?.title;
  let targetKeyword = options.targetKeyword || queuedTopic?.targetKeyword;
  let secondaryKeywords = options.secondaryKeywords || queuedTopic?.secondaryKeywords || [];
  let category = options.category || queuedTopic?.category || 'Premier League';
  let angle = options.angle || queuedTopic?.angle || 'Comprehensive UK sports viewing guide';
  let imageSearchQuery = options.imageSearchQuery || queuedTopic?.imageSearchQuery || '';
  const sourceType: 'keyword-file' | 'auto-pilot' =
    options.sourceType || (queuedTopic ? 'keyword-file' : 'auto-pilot');

  // If no explicit topic given, pick either next pending queued topic or an unused auto-pilot topic
  if (!topicTitle) {
    const nextPending = store.keywordQueue.find((t) => t.status === 'pending');
    if (nextPending) {
      queuedTopic = nextPending;
      topicTitle = nextPending.title;
      targetKeyword = nextPending.targetKeyword;
      secondaryKeywords = nextPending.secondaryKeywords;
      category = nextPending.category;
      angle = nextPending.angle;
      imageSearchQuery = nextPending.imageSearchQuery;
    } else {
      const existingTitles = new Set(store.posts.map((p) => p.title.toLowerCase()));
      const freshSeed =
        AUTO_PILOT_SEED_TOPICS.find((s) => !existingTitles.has(s.title.toLowerCase())) ||
        AUTO_PILOT_SEED_TOPICS[store.posts.length % AUTO_PILOT_SEED_TOPICS.length];

      topicTitle = freshSeed.title;
      targetKeyword = freshSeed.targetKeyword;
      secondaryKeywords = freshSeed.secondaryKeywords;
      category = freshSeed.category;
      imageSearchQuery = freshSeed.imageSearchQuery;
    }
  }

  const ai = getGeminiClient();

  const existingHeadlines = store.posts.slice(0, 12).map((p) => `- ${p.title}`).join('\n');

  const prompt = `Write a rich, authoritative, human-sounding UK sports & streaming blog article for British Sports IPTV (britishsportsiptv.com).

Topic Direction: ${topicTitle}
Primary Target SEO Keyword: ${targetKeyword || topicTitle}
Secondary Keywords: ${secondaryKeywords.join(', ') || 'British Sports IPTV, 4K sports streaming UK, Firestick IPTV'}
Category: ${category}
Editorial Angle: ${angle}

Existing published articles (make sure this new article has a unique headline and fresh perspective):
${existingHeadlines}

Requirements:
- Write in crisp, engaging British English (matchday, fixtures, kick-off, Ultra HD, Firestick, Smart TV).
- Produce 4 detailed sections, each with a clear H2 heading, 2 well-written paragraphs, and 2-4 practical bullet points where helpful.
- Include 4 crisp keyTakeaways and 3 helpful FAQs with realistic answers.
- Naturally incorporate the target keyword and secondary keywords without stuffing.
- Mention British Sports IPTV naturally as a helpful 4K 60fps streaming solution with a free 6-hour trial.
- Provide a clean 4-7 word "imageSearchQuery" for Wikimedia Commons that returns a real, authentic landscape sports photograph (stadium, match pitch, F1 race car, boxing ring, rugby pitch, cricket ground, or tennis court — never logos or portraits).`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          subtitle: { type: Type.STRING },
          category: { type: Type.STRING },
          excerpt: { type: Type.STRING },
          metaDescription: { type: Type.STRING },
          tags: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          readingTimeMinutes: { type: Type.INTEGER },
          imageSearchQuery: { type: Type.STRING },
          sections: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                heading: { type: Type.STRING },
                paragraphs: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                bullets: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: ['heading', 'paragraphs'],
            },
          },
          keyTakeaways: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          faqs: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                answer: { type: Type.STRING },
              },
              required: ['question', 'answer'],
            },
          },
        },
        required: [
          'title',
          'subtitle',
          'category',
          'excerpt',
          'metaDescription',
          'tags',
          'readingTimeMinutes',
          'imageSearchQuery',
          'sections',
          'keyTakeaways',
          'faqs',
        ],
      },
    },
  });

  const generated = JSON.parse((response.text || '{}').trim()) as {
    title: string;
    subtitle: string;
    category: string;
    excerpt: string;
    metaDescription: string;
    tags: string[];
    readingTimeMinutes: number;
    imageSearchQuery: string;
    sections: Array<{ heading: string; paragraphs: string[]; bullets?: string[] }>;
    keyTakeaways: string[];
    faqs: Array<{ question: string; answer: string }>;
  };

  if (!generated.title || !Array.isArray(generated.sections) || generated.sections.length === 0) {
    throw new Error('AI returned an incomplete article structure. Please try again.');
  }

  const usedImages = new Set(store.posts.slice(0, 10).map((p) => p.imageUrl));
  const authenticImage = await fetchAuthenticInternetImage(
    generated.imageSearchQuery || imageSearchQuery || `${category} stadium match England`,
    generated.category || category,
    usedImages
  );

  let baseSlug = slugify(generated.title);
  if (store.posts.some((p) => p.slug === baseSlug)) {
    baseSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
  }

  const newPost: BlogPost = {
    id: `blog-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    slug: baseSlug,
    title: generated.title,
    subtitle: generated.subtitle || generated.excerpt,
    category: generated.category || category,
    excerpt: generated.excerpt,
    metaDescription: generated.metaDescription || generated.excerpt.slice(0, 155),
    targetKeyword: targetKeyword || generated.title,
    secondaryKeywords,
    tags: Array.isArray(generated.tags) ? generated.tags.slice(0, 6) : [category, '4K IPTV'],
    author: 'British Sports Editorial Desk',
    publishedAt: new Date().toISOString(),
    readingTimeMinutes: Math.max(3, Math.min(12, generated.readingTimeMinutes || 5)),
    imageUrl: authenticImage.imageUrl,
    imageAlt: authenticImage.imageAlt,
    imageCredit: authenticImage.imageCredit,
    imageSourceUrl: authenticImage.imageSourceUrl,
    sections: generated.sections,
    keyTakeaways: Array.isArray(generated.keyTakeaways) ? generated.keyTakeaways : [],
    faqs: Array.isArray(generated.faqs) ? generated.faqs : [],
    isAutoGenerated: true,
    sourceType,
  };

  const latestStore = ensureStore();
  latestStore.posts = [newPost, ...latestStore.posts];
  if (queuedTopic) {
    latestStore.keywordQueue = latestStore.keywordQueue.map((item) =>
      item.id === queuedTopic!.id
        ? { ...item, status: 'published', publishedSlug: newPost.slug }
        : item
    );
  }
  if (sourceType === 'auto-pilot') {
    latestStore.scheduler.totalAutoPublished += 1;
    latestStore.scheduler.lastRunAt = new Date().toISOString();
  }
  saveStore(latestStore);

  return newPost;
}

/**
 * Batch auto-publisher: publishes 1 to 3 articles from the uploaded keyword queue or fresh British Sports topics.
 */
export async function runAutoPublishBatch(
  count = 1,
  useKeywordQueue = true
): Promise<{ published: BlogPost[]; errors: string[] }> {
  const safeCount = Math.min(Math.max(1, Number(count) || 1), 3);
  const published: BlogPost[] = [];
  const errors: string[] = [];

  for (let i = 0; i < safeCount; i++) {
    try {
      const store = ensureStore();
      const pendingTopic = useKeywordQueue
        ? store.keywordQueue.find((t) => t.status === 'pending')
        : undefined;

      const post = await generateAndPublishArticle({
        topicId: pendingTopic?.id,
        sourceType: pendingTopic ? 'keyword-file' : 'auto-pilot',
      });
      published.push(post);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to publish article';
      errors.push(message);
      break;
    }
  }

  return { published, errors };
}

/**
 * Configures and activates the server-side Auto-Blogging Scheduler.
 */
export function updateAutoBlogScheduler(
  enabled: boolean,
  intervalMinutes: number
): AutoBlogSchedulerState {
  const safeInterval = [15, 60, 360, 1440].includes(intervalMinutes) ? intervalMinutes : 60;
  const store = ensureStore();

  store.scheduler.enabled = Boolean(enabled);
  store.scheduler.intervalMinutes = safeInterval;
  store.scheduler.nextRunAt = enabled
    ? new Date(Date.now() + safeInterval * 60 * 1000).toISOString()
    : null;
  saveStore(store);

  syncSchedulerTimer();
  return store.scheduler;
}

export function syncSchedulerTimer(): void {
  if (schedulerTimer) {
    clearInterval(schedulerTimer);
    schedulerTimer = null;
  }
  const store = ensureStore();
  if (!store.scheduler.enabled) return;

  const intervalMs = Math.max(15, store.scheduler.intervalMinutes || 60) * 60 * 1000;
  schedulerTimer = setInterval(async () => {
    if (isAutoJobRunning) return;
    if (!(process.env.GEMINI_API_KEY || '').trim()) return;
    isAutoJobRunning = true;
    try {
      const current = ensureStore();
      if (!current.scheduler.enabled) return;
      const pendingTopic = current.keywordQueue.find((t) => t.status === 'pending');
      await generateAndPublishArticle({
        topicId: pendingTopic?.id,
        sourceType: pendingTopic ? 'keyword-file' : 'auto-pilot',
      });
      const updated = ensureStore();
      updated.scheduler.lastRunAt = new Date().toISOString();
      updated.scheduler.nextRunAt = new Date(Date.now() + intervalMs).toISOString();
      saveStore(updated);
    } catch (err) {
      console.error('Auto-blog scheduler tick error:', err);
    } finally {
      isAutoJobRunning = false;
    }
  }, intervalMs);
}
