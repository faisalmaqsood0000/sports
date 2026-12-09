import { FAQS } from '../data/faqs';
import { CONTACT_INFO, PLANS } from '../data/pricing';
import { FREE_TRIAL_UK_FAQS } from '../data/trialFaqs';
import { BlogPost } from '../types/blog';

export type SeoPageKey =
  | 'home'
  | 'pricing'
  | 'channels'
  | 'devices'
  | 'guide'
  | 'blog'
  | 'blog-post'
  | 'free-trial'
  | 'faq'
  | 'contact'
  | 'admin';

export interface ResolvedSeoMetadata {
  pageKey: SeoPageKey;
  title: string;
  description: string;
  keywords: string;
  robots: string;
  canonicalUrl: string;
  ogType: 'website' | 'article';
  ogLocale: string;
  ogLogo: string;
  ogImage: string;
  ogImageAlt: string;
  ogImageWidth?: number;
  ogImageHeight?: number;
  ogImageType?: string;
  articleMeta?: {
    publishedTime: string;
    modifiedTime: string;
    section: string;
    author: string;
    tags: string[];
  };
  jsonLd: Record<string, unknown> | null;
}

export const DEFAULT_SITE_ORIGIN = 'https://britishsportsiptv.com';

const LANGUAGE_TO_LOCALE: Record<string, { htmlLang: string; ogLocale: string }> = {
  en: { htmlLang: 'en-GB', ogLocale: 'en_GB' },
  zh: { htmlLang: 'zh-CN', ogLocale: 'zh_CN' },
  pt: { htmlLang: 'pt-PT', ogLocale: 'pt_PT' },
  hu: { htmlLang: 'hu-HU', ogLocale: 'hu_HU' },
  pl: { htmlLang: 'pl-PL', ogLocale: 'pl_PL' },
  ar: { htmlLang: 'ar', ogLocale: 'ar_AR' },
  fr: { htmlLang: 'fr-FR', ogLocale: 'fr_FR' },
  es: { htmlLang: 'es-ES', ogLocale: 'es_ES' },
  de: { htmlLang: 'de-DE', ogLocale: 'de_DE' },
};

export function getLocaleInfo(langCode?: string): { htmlLang: string; ogLocale: string } {
  return LANGUAGE_TO_LOCALE[langCode || 'en'] || LANGUAGE_TO_LOCALE.en;
}

export function normalizeOrigin(rawOrigin?: string | null): string {
  const value = (rawOrigin || '').trim().replace(/\/+$/, '');
  if (/^https?:\/\/[^/\s]+$/i.test(value)) {
    return value;
  }
  return DEFAULT_SITE_ORIGIN;
}

function truncateText(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > maxLen * 0.6 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

function formatBlogSeoTitle(postTitle: string): string {
  const clean = postTitle.replace(/\s+/g, ' ').trim();
  const suffix = ' | British Sports IPTV';
  if (clean.length + suffix.length <= 64) {
    return `${clean}${suffix}`;
  }
  if (clean.length <= 62) {
    return clean;
  }
  return truncateText(clean, 60);
}

function computeWordCount(post: BlogPost): number {
  const chunks: string[] = [post.title, post.subtitle, post.excerpt];
  for (const section of post.sections || []) {
    chunks.push(section.heading);
    for (const p of section.paragraphs || []) chunks.push(p);
    for (const b of section.bullets || []) chunks.push(b);
  }
  for (const k of post.keyTakeaways || []) chunks.push(k);
  for (const faq of post.faqs || []) {
    chunks.push(faq.question, faq.answer);
  }
  return chunks
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function dedupeKeywords(items: string[], maxCount = 16): string {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of items) {
    const clean = raw.replace(/\s+/g, ' ').trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(clean);
    if (result.length >= maxCount) break;
  }
  return result.join(', ');
}

function toAbsoluteUrl(origin: string, pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const normalizedPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${origin}${normalizedPath}`;
}

function buildOrganizationNode(origin: string) {
  const logoUrl = `${origin}/logo.png`;
  return {
    '@type': 'Organization',
    '@id': `${origin}/#organization`,
    name: CONTACT_INFO.brandName,
    url: `${origin}/`,
    logo: {
      '@type': 'ImageObject',
      '@id': `${origin}/#logo`,
      url: logoUrl,
      contentUrl: logoUrl,
      width: 512,
      height: 512,
      caption: `${CONTACT_INFO.brandName} Logo`,
    },
    image: { '@id': `${origin}/#logo` },
    email: CONTACT_INFO.email,
    telephone: CONTACT_INFO.whatsappNumber,
    sameAs: [CONTACT_INFO.telegramUrl, CONTACT_INFO.whatsappUrl],
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: CONTACT_INFO.whatsappNumber,
        contactType: 'customer support',
        areaServed: ['GB', 'IE', 'EU', 'US', 'CA'],
        availableLanguage: [
          'English',
          'Chinese',
          'Portuguese',
          'Hungarian',
          'Polish',
          'Arabic',
          'French',
          'Spanish',
          'German',
        ],
      },
    ],
  };
}

function buildWebSiteNode(origin: string, htmlLang: string) {
  return {
    '@type': 'WebSite',
    '@id': `${origin}/#website`,
    url: `${origin}/`,
    name: CONTACT_INFO.brandName,
    description:
      '4K Ultra HD UK and global live sports IPTV service featuring Premier League, Formula 1, Champions League, Boxing, Rugby, Cricket, and 20,000+ live channels.',
    publisher: { '@id': `${origin}/#organization` },
    inLanguage: htmlLang,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${origin}/channel-list?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

function buildBreadcrumbNode(
  origin: string,
  canonicalUrl: string,
  items: Array<{ name: string; path: string }>
) {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${canonicalUrl}#breadcrumb`,
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: toAbsoluteUrl(origin, item.path),
    })),
  };
}

function buildProductNode(origin: string, canonicalUrl: string, description: string) {
  return {
    '@type': 'Product',
    '@id': `${origin}/pricing#product`,
    name: 'British Sports IPTV 4K Subscription',
    description,
    image: [
      `${origin}/og/og-pricing.jpg`,
      `${origin}/og-british-sports.jpg`,
      `${origin}/og/og-devices.jpg`,
      `${origin}/logo.png`,
    ],
    brand: {
      '@type': 'Brand',
      name: CONTACT_INFO.brandName,
      logo: `${origin}/logo.png`,
    },
    category: 'Streaming Television Subscription',
    url: canonicalUrl,
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.9',
      bestRating: '5',
      worstRating: '1',
      reviewCount: '1420',
    },
    offers: {
      '@type': 'AggregateOffer',
      lowPrice: '19.99',
      highPrice: '350.00',
      priceCurrency: 'GBP',
      offerCount: PLANS.length,
      offers: PLANS.map((plan) => ({
        '@type': 'Offer',
        name: `British Sports IPTV ${plan.duration} (${plan.name})`,
        price: plan.priceGBP.toFixed(2),
        priceCurrency: 'GBP',
        availability: 'https://schema.org/InStock',
        url: `${origin}/pricing`,
        description: `${plan.duration} plan with ${plan.connections} simultaneous connections, 20,000+ live channels, and 4K sports.`,
      })),
    },
  };
}

function buildFaqNode(canonicalUrl: string, items: Array<{ question: string; answer: string }>) {
  return {
    '@type': 'FAQPage',
    '@id': `${canonicalUrl}#faq`,
    mainEntity: items.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

function buildBlogPostingNode(origin: string, post: BlogPost, isFullView: boolean) {
  const postUrl = `${origin}/blog/${encodeURIComponent(post.slug)}`;
  const keywordsList = dedupeKeywords(
    [post.targetKeyword, ...(post.secondaryKeywords || []), ...(post.tags || []), post.category],
    12
  );
  const node: Record<string, unknown> = {
    '@type': 'BlogPosting',
    '@id': `${postUrl}#article`,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': postUrl,
    },
    url: postUrl,
    headline: post.title,
    alternativeHeadline: post.subtitle,
    description: truncateText(post.metaDescription || post.excerpt, 160),
    image: {
      '@type': 'ImageObject',
      url: post.imageUrl,
      caption: post.imageAlt || post.title,
    },
    datePublished: post.publishedAt,
    dateModified: post.publishedAt,
    author: {
      '@type': 'Organization',
      name: post.author || 'British Sports Editorial Desk',
      url: `${origin}/blog`,
    },
    publisher: {
      '@id': `${origin}/#organization`,
    },
    articleSection: post.category,
    keywords: keywordsList,
    inLanguage: 'en-GB',
    isPartOf: {
      '@id': `${origin}/blog#blog`,
    },
  };

  if (isFullView) {
    node.wordCount = computeWordCount(post);
    node.timeRequired = `PT${Math.max(1, post.readingTimeMinutes || 5)}M`;
  }

  return node;
}

export function resolvePathToSeoKey(pathname: string): {
  pageKey: SeoPageKey;
  blogSlug: string | null;
} {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean.startsWith('/blog/')) {
    const slug = decodeURIComponent(clean.slice('/blog/'.length)).trim();
    if (slug) {
      return { pageKey: 'blog-post', blogSlug: slug };
    }
    return { pageKey: 'blog', blogSlug: null };
  }
  switch (clean) {
    case '/pricing':
      return { pageKey: 'pricing', blogSlug: null };
    case '/channel-list':
    case '/channels':
      return { pageKey: 'channels', blogSlug: null };
    case '/devices':
      return { pageKey: 'devices', blogSlug: null };
    case '/iptv-guide':
    case '/guide':
      return { pageKey: 'guide', blogSlug: null };
    case '/blog':
      return { pageKey: 'blog', blogSlug: null };
    case '/free-iptv-trial-uk':
    case '/free-trial':
    case '/trial':
      return { pageKey: 'free-trial', blogSlug: null };
    case '/faq':
      return { pageKey: 'faq', blogSlug: null };
    case '/contact':
      return { pageKey: 'contact', blogSlug: null };
    case '/admin':
      return { pageKey: 'admin', blogSlug: null };
    default:
      return { pageKey: 'home', blogSlug: null };
  }
}

export function resolveSeoMetadata(params: {
  origin?: string | null;
  pathname: string;
  posts?: BlogPost[];
  activePost?: BlogPost | null;
  languageCode?: string;
}): ResolvedSeoMetadata {
  const origin = normalizeOrigin(params.origin);
  const { htmlLang, ogLocale } = getLocaleInfo(params.languageCode);
  const { pageKey: rawKey, blogSlug } = resolvePathToSeoKey(params.pathname);
  const posts = Array.isArray(params.posts) ? params.posts : [];

  const matchedPost =
    params.activePost ||
    (rawKey === 'blog-post' && blogSlug
      ? posts.find((p) => p.slug === blogSlug) || null
      : null);

  const pageKey: SeoPageKey = rawKey === 'blog-post' && !matchedPost ? 'blog' : rawKey;

  const logoUrl = `${origin}/logo.png`;
  const defaultHeroImage = `${origin}/og-british-sports.jpg`;
  const trialImage = `${origin}/og/og-trial.jpg`;
  const pricingImage = `${origin}/og/og-pricing.jpg`;
  const channelsImage = `${origin}/og/og-channels.jpg`;
  const devicesImage = `${origin}/og/og-devices.jpg`;
  const guideImage = `${origin}/og/og-guide.jpg`;

  const indexRobots =
    'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';

  const organizationNode = buildOrganizationNode(origin);
  const websiteNode = buildWebSiteNode(origin, htmlLang);

  // Admin panel is strictly private and non-indexed
  if (pageKey === 'admin') {
    const canonicalUrl = `${origin}/admin`;
    return {
      pageKey: 'admin',
      title: 'Admin Panel | British Sports IPTV',
      description: 'Protected British Sports IPTV editorial and auto-blogging management console.',
      keywords: 'British Sports IPTV admin',
      robots: 'noindex, nofollow, noarchive',
      canonicalUrl,
      ogType: 'website',
      ogLocale,
      ogLogo: logoUrl,
      ogImage: defaultHeroImage,
      ogImageAlt: 'British Sports IPTV',
      ogImageWidth: 1200,
      ogImageHeight: 630,
      ogImageType: 'image/jpeg',
      jsonLd: null,
    };
  }

  // Individual Blog Article (/blog/:slug) — dynamic BlogPosting + FAQPage + BreadcrumbList
  if (pageKey === 'blog-post' && matchedPost) {
    const canonicalUrl = `${origin}/blog/${encodeURIComponent(matchedPost.slug)}`;
    const title = formatBlogSeoTitle(matchedPost.title);
    const description = truncateText(matchedPost.metaDescription || matchedPost.excerpt, 158);
    const keywords = dedupeKeywords(
      [
        matchedPost.targetKeyword,
        ...(matchedPost.secondaryKeywords || []),
        ...(matchedPost.tags || []),
        matchedPost.category,
        'British Sports IPTV',
        'UK 4K sports streaming',
      ],
      14
    );

    const graph: Record<string, unknown>[] = [
      organizationNode,
      websiteNode,
      {
        '@type': 'WebPage',
        '@id': canonicalUrl,
        url: canonicalUrl,
        name: title,
        description,
        isPartOf: { '@id': `${origin}/#website` },
        primaryImageOfPage: {
          '@type': 'ImageObject',
          url: matchedPost.imageUrl || defaultHeroImage,
          caption: matchedPost.imageAlt || matchedPost.title,
        },
        datePublished: matchedPost.publishedAt,
        dateModified: matchedPost.publishedAt,
        breadcrumb: { '@id': `${canonicalUrl}#breadcrumb` },
        inLanguage: htmlLang,
      },
      buildBreadcrumbNode(origin, canonicalUrl, [
        { name: 'Home', path: '/' },
        { name: 'British Sports Blog', path: '/blog' },
        { name: matchedPost.title, path: `/blog/${encodeURIComponent(matchedPost.slug)}` },
      ]),
      buildBlogPostingNode(origin, matchedPost, true),
    ];

    if (matchedPost.faqs && matchedPost.faqs.length > 0) {
      graph.push(buildFaqNode(canonicalUrl, matchedPost.faqs));
    }

    return {
      pageKey: 'blog-post',
      title,
      description,
      keywords,
      robots: indexRobots,
      canonicalUrl,
      ogType: 'article',
      ogLocale,
      ogLogo: logoUrl,
      ogImage: matchedPost.imageUrl || defaultHeroImage,
      ogImageAlt: matchedPost.imageAlt || matchedPost.title,
      ogImageWidth: matchedPost.imageUrl ? undefined : 1200,
      ogImageHeight: matchedPost.imageUrl ? undefined : 630,
      ogImageType: 'image/jpeg',
      articleMeta: {
        publishedTime: matchedPost.publishedAt,
        modifiedTime: matchedPost.publishedAt,
        section: matchedPost.category,
        author: matchedPost.author || 'British Sports Editorial Desk',
        tags: [matchedPost.targetKeyword, ...(matchedPost.tags || [])].filter(Boolean).slice(0, 6),
      },
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': graph,
      },
    };
  }

  // Blog Index (/blog) — dynamically lists ALL live published posts in Blog schema
  if (pageKey === 'blog') {
    const canonicalUrl = `${origin}/blog`;
    const title = 'British Sports Blog – 4K Matchday & UK Streaming Guides';
    const description =
      'Read British Sports IPTV matchday guides for Premier League, Formula 1, Champions League, Boxing, Rugby, and Cricket with 4K 60fps UK streaming tips.';
    const dynamicKeywords = dedupeKeywords(
      [
        'British Sports Blog',
        'Premier League 4K streaming guide',
        'Formula 1 Silverstone 4K UK',
        'Champions League IPTV guide',
        'UK sports IPTV blog',
        'Firestick 4K sports setup',
        ...posts.slice(0, 8).map((p) => p.targetKeyword),
        ...posts.slice(0, 6).map((p) => p.category),
      ],
      16
    );
    const featuredImage = posts[0]?.imageUrl || defaultHeroImage;
    const latestPublishedAt = posts[0]?.publishedAt || new Date().toISOString();

    return {
      pageKey: 'blog',
      title,
      description,
      keywords: dynamicKeywords,
      robots: indexRobots,
      canonicalUrl,
      ogType: 'website',
      ogLocale,
      ogLogo: logoUrl,
      ogImage: featuredImage,
      ogImageAlt: posts[0]?.imageAlt || 'British Sports IPTV Editorial Blog',
      ogImageWidth: posts[0]?.imageUrl ? undefined : 1200,
      ogImageHeight: posts[0]?.imageUrl ? undefined : 630,
      ogImageType: 'image/jpeg',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          organizationNode,
          websiteNode,
          {
            '@type': 'CollectionPage',
            '@id': canonicalUrl,
            url: canonicalUrl,
            name: title,
            description,
            isPartOf: { '@id': `${origin}/#website` },
            primaryImageOfPage: {
              '@type': 'ImageObject',
              url: featuredImage,
            },
            dateModified: latestPublishedAt,
            breadcrumb: { '@id': `${canonicalUrl}#breadcrumb` },
            inLanguage: htmlLang,
          },
          buildBreadcrumbNode(origin, canonicalUrl, [
            { name: 'Home', path: '/' },
            { name: 'British Sports Blog', path: '/blog' },
          ]),
          {
            '@type': 'Blog',
            '@id': `${origin}/blog#blog`,
            url: canonicalUrl,
            name: 'British Sports IPTV Editorial Blog',
            description,
            image: featuredImage,
            publisher: { '@id': `${origin}/#organization` },
            inLanguage: htmlLang,
            blogPost: posts.slice(0, 30).map((post) => buildBlogPostingNode(origin, post, false)),
          },
        ],
      },
    };
  }

  // Pricing (/pricing)
  if (pageKey === 'pricing') {
    const canonicalUrl = `${origin}/pricing`;
    const title = 'UK IPTV Pricing & 4K Plans from £19.99 | British IPTV';
    const description =
      'Compare British Sports IPTV plans: 3M (£19.99), 6M (£29.99), 12M (£45), and Lifetime (£350). Up to 5 connections, 4K 60fps UK sports, VOD & instant setup.';
    const keywords = dedupeKeywords([
      'British Sports IPTV pricing',
      'UK IPTV subscription plans',
      'cheap 4K IPTV UK',
      '12 month IPTV UK',
      'lifetime IPTV UK',
      'multi-device IPTV subscription',
      'Premier League IPTV price',
      'IPTV free trial UK',
    ]);

    return {
      pageKey: 'pricing',
      title,
      description,
      keywords,
      robots: indexRobots,
      canonicalUrl,
      ogType: 'website',
      ogLocale,
      ogLogo: logoUrl,
      ogImage: pricingImage,
      ogImageAlt: 'British Sports IPTV 4K Subscription Plans',
      ogImageWidth: 1200,
      ogImageHeight: 630,
      ogImageType: 'image/jpeg',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          organizationNode,
          websiteNode,
          {
            '@type': 'WebPage',
            '@id': canonicalUrl,
            url: canonicalUrl,
            name: title,
            description,
            isPartOf: { '@id': `${origin}/#website` },
            primaryImageOfPage: {
              '@type': 'ImageObject',
              url: pricingImage,
              width: 1200,
              height: 630,
            },
            breadcrumb: { '@id': `${canonicalUrl}#breadcrumb` },
            inLanguage: htmlLang,
          },
          buildBreadcrumbNode(origin, canonicalUrl, [
            { name: 'Home', path: '/' },
            { name: 'Pricing Plans', path: '/pricing' },
          ]),
          buildProductNode(origin, canonicalUrl, description),
        ],
      },
    };
  }

  // Channel List (/channel-list)
  if (pageKey === 'channels') {
    const canonicalUrl = `${origin}/channel-list`;
    const title = '20,000+ UK & Global IPTV Channels List | British Sports';
    const description =
      'Explore 20,000+ live UK and international IPTV channels: Sky Sports, TNT Sports, Premier League 4K, F1, UFC, Sky Cinema, and global networks in 4K UHD.';
    const keywords = dedupeKeywords([
      'UK IPTV channel list',
      'Sky Sports IPTV channels',
      'TNT Sports 4K IPTV',
      'Premier League channels list',
      'global IPTV directory',
      'British TV channels live',
      '4K sports IPTV list',
      'international IPTV channels',
    ]);

    const featuredCategories = [
      'UK Sports 4K (Sky Sports, TNT Sports, Premier League)',
      'Formula 1, MotoGP & Live Motorsport',
      'Boxing PPV, UFC & Combat Sports',
      'UK Entertainment, BBC, ITV & Sky Cinema',
      'European, US, Arabic & Global Live Networks',
      '100,000+ 4K Movies & Boxset VOD Library',
    ];

    return {
      pageKey: 'channels',
      title,
      description,
      keywords,
      robots: indexRobots,
      canonicalUrl,
      ogType: 'website',
      ogLocale,
      ogLogo: logoUrl,
      ogImage: channelsImage,
      ogImageAlt: 'British Sports IPTV 20,000+ Channel List',
      ogImageWidth: 1200,
      ogImageHeight: 630,
      ogImageType: 'image/jpeg',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          organizationNode,
          websiteNode,
          {
            '@type': 'CollectionPage',
            '@id': canonicalUrl,
            url: canonicalUrl,
            name: title,
            description,
            isPartOf: { '@id': `${origin}/#website` },
            primaryImageOfPage: {
              '@type': 'ImageObject',
              url: channelsImage,
              width: 1200,
              height: 630,
            },
            breadcrumb: { '@id': `${canonicalUrl}#breadcrumb` },
            inLanguage: htmlLang,
          },
          buildBreadcrumbNode(origin, canonicalUrl, [
            { name: 'Home', path: '/' },
            { name: 'Channel List', path: '/channel-list' },
          ]),
          {
            '@type': 'ItemList',
            '@id': `${canonicalUrl}#channellist`,
            name: 'British Sports IPTV Global Channel Directory',
            description,
            numberOfItems: 20000,
            itemListElement: featuredCategories.map((name, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              name,
            })),
          },
        ],
      },
    };
  }

  // Devices (/devices)
  if (pageKey === 'devices') {
    const canonicalUrl = `${origin}/devices`;
    const title = 'IPTV Setup Guides: Firestick, Smart TV & Apple TV | UK';
    const description =
      'Step-by-step setup guides for British Sports IPTV on Amazon Firestick, Samsung & LG Smart TV, Android TV, Apple TV 4K, iOS, and PC in under 3 minutes.';
    const keywords = dedupeKeywords([
      'IPTV Firestick setup guide',
      'Samsung Smart TV IPTV',
      'LG webOS IPTV setup',
      'TiviMate setup UK',
      'IPTV Smarters Pro guide',
      'Apple TV 4K IPTV',
      'Android TV box IPTV',
      'IBO Player setup',
    ]);

    return {
      pageKey: 'devices',
      title,
      description,
      keywords,
      robots: indexRobots,
      canonicalUrl,
      ogType: 'website',
      ogLocale,
      ogLogo: logoUrl,
      ogImage: devicesImage,
      ogImageAlt: 'British Sports IPTV Compatible Streaming Devices',
      ogImageWidth: 1200,
      ogImageHeight: 630,
      ogImageType: 'image/jpeg',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          organizationNode,
          websiteNode,
          {
            '@type': 'WebPage',
            '@id': canonicalUrl,
            url: canonicalUrl,
            name: title,
            description,
            isPartOf: { '@id': `${origin}/#website` },
            primaryImageOfPage: {
              '@type': 'ImageObject',
              url: devicesImage,
              width: 1200,
              height: 630,
            },
            breadcrumb: { '@id': `${canonicalUrl}#breadcrumb` },
            inLanguage: htmlLang,
          },
          buildBreadcrumbNode(origin, canonicalUrl, [
            { name: 'Home', path: '/' },
            { name: 'Devices & Setup', path: '/devices' },
          ]),
          {
            '@type': 'HowTo',
            '@id': `${canonicalUrl}#howto`,
            name: 'How to Install British Sports IPTV on Firestick, Smart TV, and Android',
            description,
            image: {
              '@type': 'ImageObject',
              url: devicesImage,
              width: 1200,
              height: 630,
            },
            totalTime: 'PT3M',
            step: [
              {
                '@type': 'HowToStep',
                position: 1,
                name: 'Install an IPTV Player App',
                text: 'Install TiviMate, IPTV Smarters Pro, or IBO Player Pro on your Firestick, Smart TV, Apple TV, or mobile device.',
              },
              {
                '@type': 'HowToStep',
                position: 2,
                name: 'Request Your Credentials or Free 6-Hour Trial',
                text: 'Order a subscription or start a free 6-hour trial via WhatsApp to receive your Xtream Codes login and M3U playlist link.',
              },
              {
                '@type': 'HowToStep',
                position: 3,
                name: 'Sign In and Start Streaming in 4K',
                text: 'Enter your Server URL, Username, and Password to load 20,000+ live channels, 7-day EPG, and 4K sports immediately.',
              },
            ],
          },
        ],
      },
    };
  }

  // IPTV Guide (/iptv-guide)
  if (pageKey === 'guide') {
    const canonicalUrl = `${origin}/iptv-guide`;
    const title = 'UK IPTV Guide: Buffer-Free 4K, EPG & Xtream Codes Setup';
    const description =
      'Master buffer-free 4K IPTV streaming in the UK: Xtream Codes vs M3U playlists, 7-day EPG setup, 60fps player settings, and bypassing peak ISP throttling.';
    const keywords = dedupeKeywords([
      'UK IPTV guide 2026',
      'Xtream Codes vs M3U',
      'stop IPTV buffering UK',
      'EPG TV guide setup',
      'UK ISP throttling IPTV',
      '4K 60fps IPTV settings',
      'TiviMate optimization guide',
      'anti-freeze IPTV UK',
    ]);

    return {
      pageKey: 'guide',
      title,
      description,
      keywords,
      robots: indexRobots,
      canonicalUrl,
      ogType: 'article',
      ogLocale,
      ogLogo: logoUrl,
      ogImage: guideImage,
      ogImageAlt: 'British Sports IPTV Streaming Optimization Guide',
      ogImageWidth: 1200,
      ogImageHeight: 630,
      ogImageType: 'image/jpeg',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          organizationNode,
          websiteNode,
          {
            '@type': 'WebPage',
            '@id': canonicalUrl,
            url: canonicalUrl,
            name: title,
            description,
            isPartOf: { '@id': `${origin}/#website` },
            primaryImageOfPage: {
              '@type': 'ImageObject',
              url: guideImage,
              width: 1200,
              height: 630,
            },
            breadcrumb: { '@id': `${canonicalUrl}#breadcrumb` },
            inLanguage: htmlLang,
          },
          buildBreadcrumbNode(origin, canonicalUrl, [
            { name: 'Home', path: '/' },
            { name: 'IPTV Guide', path: '/iptv-guide' },
          ]),
          {
            '@type': 'TechArticle',
            '@id': `${canonicalUrl}#article`,
            headline: 'Complete UK IPTV Guide: Xtream Codes, 7-Day EPG & Zero-Buffering 4K Setup',
            description,
            image: {
              '@type': 'ImageObject',
              url: guideImage,
              width: 1200,
              height: 630,
            },
            author: { '@id': `${origin}/#organization` },
            publisher: { '@id': `${origin}/#organization` },
            mainEntityOfPage: { '@id': canonicalUrl },
            inLanguage: htmlLang,
            keywords,
          },
        ],
      },
    };
  }

  // Free IPTV Trial UK (/free-iptv-trial-uk)
  if (pageKey === 'free-trial') {
    const canonicalUrl = `${origin}/free-iptv-trial-uk`;
    const title = 'Free IPTV Trial UK – 6-Hour 4K Sports & TV Test Pass';
    const description =
      'Start a free 6-hour IPTV trial in the UK with no credit card. Test 20,000+ live UK channels, 4K Premier League, Sky Sports & VOD on Firestick and Smart TV.';
    const keywords = dedupeKeywords([
      'free IPTV trial UK',
      'IPTV free trial UK 2026',
      '6 hour IPTV trial UK',
      'free UK IPTV test line',
      'Firestick IPTV free trial UK',
      '4K Premier League IPTV trial',
      'Sky Sports IPTV trial',
      'no credit card IPTV trial',
      'best IPTV trial UK',
      'M3U free trial UK',
      'Xtream Codes test UK',
      'British Sports IPTV free trial',
    ]);

    return {
      pageKey: 'free-trial',
      title,
      description,
      keywords,
      robots: indexRobots,
      canonicalUrl,
      ogType: 'website',
      ogLocale,
      ogLogo: logoUrl,
      ogImage: trialImage,
      ogImageAlt: 'Free IPTV Trial UK – 6-Hour 4K Sports & Live UK TV Test Pass',
      ogImageWidth: 1200,
      ogImageHeight: 630,
      ogImageType: 'image/jpeg',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          organizationNode,
          websiteNode,
          {
            '@type': 'WebPage',
            '@id': canonicalUrl,
            url: canonicalUrl,
            name: title,
            description,
            isPartOf: { '@id': `${origin}/#website` },
            primaryImageOfPage: {
              '@type': 'ImageObject',
              url: trialImage,
              width: 1200,
              height: 630,
            },
            breadcrumb: { '@id': `${canonicalUrl}#breadcrumb` },
            inLanguage: htmlLang,
          },
          buildBreadcrumbNode(origin, canonicalUrl, [
            { name: 'Home', path: '/' },
            { name: 'Free IPTV Trial UK', path: '/free-iptv-trial-uk' },
          ]),
          {
            '@type': 'Service',
            '@id': `${canonicalUrl}#service`,
            name: 'Free 6-Hour UK IPTV Trial Pass',
            serviceType: '4K Live Sports & UK IPTV Free Trial',
            description,
            image: trialImage,
            provider: { '@id': `${origin}/#organization` },
            areaServed: {
              '@type': 'Country',
              name: 'United Kingdom',
            },
            offers: {
              '@type': 'Offer',
              name: 'Free 6-Hour UK IPTV Trial (No Credit Card)',
              price: '0.00',
              priceCurrency: 'GBP',
              availability: 'https://schema.org/InStock',
              url: canonicalUrl,
              description:
                'Full 6-hour UK IPTV trial with 20,000+ live channels, 4K Premier League & Sky Sports, 100,000+ VOD, and instant WhatsApp activation.',
            },
          },
          {
            '@type': 'HowTo',
            '@id': `${canonicalUrl}#howto`,
            name: 'How to Start Your Free IPTV Trial UK in Under 3 Minutes',
            description:
              'Activate a 6-hour free UK IPTV test line on Firestick, Samsung/LG Smart TV, Android TV, or Apple TV with zero credit card.',
            image: {
              '@type': 'ImageObject',
              url: devicesImage,
              width: 1200,
              height: 630,
            },
            totalTime: 'PT3M',
            step: [
              {
                '@type': 'HowToStep',
                position: 1,
                name: 'Request Your Free 6-Hour UK Trial Pass',
                text: 'Choose your streaming device and IPTV player app, then tap WhatsApp or Telegram to request your free test pass with no card required.',
              },
              {
                '@type': 'HowToStep',
                position: 2,
                name: 'Receive Instant Xtream Codes & M3U Credentials',
                text: 'Receive your Server URL, Username, Password, and M3U + EPG link within 2 to 3 minutes from British Sports IPTV support.',
              },
              {
                '@type': 'HowToStep',
                position: 3,
                name: 'Watch Live 4K UK Sports & Movies Free for 6 Hours',
                text: 'Sign in on TiviMate, IPTV Smarters Pro, or IBO Player and test live Premier League 4K, UK channels, and VOD for 6 full hours.',
              },
            ],
          },
          buildFaqNode(canonicalUrl, FREE_TRIAL_UK_FAQS),
        ],
      },
    };
  }

  // FAQ (/faq)
  if (pageKey === 'faq') {
    const canonicalUrl = `${origin}/faq`;
    const title = 'British Sports IPTV FAQ – Trials, 3pm Games & Support';
    const description =
      'Find answers on British Sports IPTV free 6-hour trials, Saturday 3pm Premier League matches, compatible devices, VPNs, payment options & 48h guarantee.';
    const keywords = dedupeKeywords([
      'British Sports IPTV FAQ',
      'UK IPTV questions',
      '3pm Premier League IPTV',
      'IPTV free trial FAQ',
      'do I need VPN for IPTV UK',
      'IPTV multi-connection',
      'British IPTV legal UK',
      'IPTV money back guarantee',
    ]);

    return {
      pageKey: 'faq',
      title,
      description,
      keywords,
      robots: indexRobots,
      canonicalUrl,
      ogType: 'website',
      ogLocale,
      ogLogo: logoUrl,
      ogImage: defaultHeroImage,
      ogImageAlt: 'British Sports IPTV Frequently Asked Questions',
      ogImageWidth: 1200,
      ogImageHeight: 630,
      ogImageType: 'image/jpeg',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          organizationNode,
          websiteNode,
          {
            '@type': 'WebPage',
            '@id': canonicalUrl,
            url: canonicalUrl,
            name: title,
            description,
            isPartOf: { '@id': `${origin}/#website` },
            primaryImageOfPage: {
              '@type': 'ImageObject',
              url: defaultHeroImage,
              width: 1200,
              height: 630,
            },
            breadcrumb: { '@id': `${canonicalUrl}#breadcrumb` },
            inLanguage: htmlLang,
          },
          buildBreadcrumbNode(origin, canonicalUrl, [
            { name: 'Home', path: '/' },
            { name: 'FAQ', path: '/faq' },
          ]),
          buildFaqNode(canonicalUrl, FAQS),
        ],
      },
    };
  }

  // Contact (/contact)
  if (pageKey === 'contact') {
    const canonicalUrl = `${origin}/contact`;
    const title = '24/7 UK Support: WhatsApp & Telegram | British Sports';
    const description = `Get 24/7 British Sports IPTV support via WhatsApp (${CONTACT_INFO.whatsappNumber}), Telegram (@${CONTACT_INFO.telegramUsername}), or email for instant 6-hour trial activation and setup help.`;
    const keywords = dedupeKeywords([
      'British Sports IPTV contact',
      'UK IPTV WhatsApp support',
      'IPTV Telegram support',
      'instant IPTV activation UK',
      '24/7 IPTV customer service',
      'free 6 hour IPTV trial UK',
    ]);

    return {
      pageKey: 'contact',
      title,
      description,
      keywords,
      robots: indexRobots,
      canonicalUrl,
      ogType: 'website',
      ogLocale,
      ogLogo: logoUrl,
      ogImage: defaultHeroImage,
      ogImageAlt: 'Contact British Sports IPTV 24/7 Support',
      ogImageWidth: 1200,
      ogImageHeight: 630,
      ogImageType: 'image/jpeg',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          organizationNode,
          websiteNode,
          {
            '@type': 'ContactPage',
            '@id': canonicalUrl,
            url: canonicalUrl,
            name: title,
            description,
            isPartOf: { '@id': `${origin}/#website` },
            primaryImageOfPage: {
              '@type': 'ImageObject',
              url: defaultHeroImage,
              width: 1200,
              height: 630,
            },
            mainEntity: { '@id': `${origin}/#organization` },
            breadcrumb: { '@id': `${canonicalUrl}#breadcrumb` },
            inLanguage: htmlLang,
          },
          buildBreadcrumbNode(origin, canonicalUrl, [
            { name: 'Home', path: '/' },
            { name: 'Contact Support', path: '/contact' },
          ]),
        ],
      },
    };
  }

  // Home (/) — full dynamic site schema including latest published blogs
  const canonicalUrl = `${origin}/`;
  const title = 'British Sports IPTV – 4K UK Live Sports & TV | Free Trial';
  const description =
    'Watch 20,000+ UK & global live sports channels, Premier League 4K 60fps, movies, and TV with instant activation and a free 6-hour trial on Firestick & TV.';
  const keywords = dedupeKeywords([
    'British Sports IPTV',
    'Best IPTV UK 2026',
    'Premier League 4K IPTV',
    'UK sports streaming',
    '4K IPTV UK',
    'Sky Sports IPTV',
    'TNT Sports IPTV',
    'IPTV free trial UK',
    'Firestick IPTV UK',
    'TiviMate UK',
    'IPTV Smarters UK',
    'anti-freeze IPTV',
  ]);

  const homeGraph: Record<string, unknown>[] = [
    organizationNode,
    websiteNode,
    {
      '@type': 'WebPage',
      '@id': canonicalUrl,
      url: canonicalUrl,
      name: title,
      description,
      isPartOf: { '@id': `${origin}/#website` },
      about: { '@id': `${origin}/#organization` },
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: defaultHeroImage,
        width: 1200,
        height: 630,
      },
      breadcrumb: { '@id': `${canonicalUrl}#breadcrumb` },
      inLanguage: htmlLang,
    },
    buildBreadcrumbNode(origin, canonicalUrl, [{ name: 'Home', path: '/' }]),
    buildProductNode(origin, canonicalUrl, description),
    buildFaqNode(canonicalUrl, FAQS),
  ];

  if (posts.length > 0) {
    homeGraph.push({
      '@type': 'Blog',
      '@id': `${origin}/blog#blog`,
      url: `${origin}/blog`,
      name: 'British Sports IPTV Editorial Blog',
      image: posts[0]?.imageUrl || defaultHeroImage,
      publisher: { '@id': `${origin}/#organization` },
      blogPost: posts.slice(0, 6).map((post) => buildBlogPostingNode(origin, post, false)),
    });
  }

  return {
    pageKey: 'home',
    title,
    description,
    keywords,
    robots: indexRobots,
    canonicalUrl,
    ogType: 'website',
    ogLocale,
    ogLogo: logoUrl,
    ogImage: defaultHeroImage,
    ogImageAlt: 'British Sports IPTV 4K Live Sports & UK TV Streaming',
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageType: 'image/jpeg',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': homeGraph,
    },
  };
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function generateSitemapXml(originInput: string | null | undefined, posts: BlogPost[]): string {
  const origin = normalizeOrigin(originInput);
  const today = new Date().toISOString().slice(0, 10);
  const latestBlogDate = posts[0]?.publishedAt
    ? new Date(posts[0].publishedAt).toISOString().slice(0, 10)
    : today;

  const staticRoutes: Array<{
    path: string;
    lastmod: string;
    changefreq: string;
    priority: string;
    images?: Array<{ url: string; title: string }>;
  }> = [
    {
      path: '/',
      lastmod: latestBlogDate,
      changefreq: 'daily',
      priority: '1.0',
      images: [
        { url: `${origin}/og-british-sports.jpg`, title: 'British Sports IPTV 4K Live Sports Stadium Broadcast' },
        { url: `${origin}/logo.png`, title: 'British Sports IPTV Brand Logo' },
      ],
    },
    {
      path: '/free-iptv-trial-uk',
      lastmod: today,
      changefreq: 'weekly',
      priority: '0.95',
      images: [
        { url: `${origin}/og/og-trial.jpg`, title: 'Free IPTV Trial UK 6-Hour 4K Sports Test Pass' },
      ],
    },
    {
      path: '/pricing',
      lastmod: today,
      changefreq: 'weekly',
      priority: '0.9',
      images: [
        { url: `${origin}/og/og-pricing.jpg`, title: 'British Sports IPTV UK 4K Subscription Plans' },
      ],
    },
    {
      path: '/channel-list',
      lastmod: today,
      changefreq: 'weekly',
      priority: '0.9',
      images: [
        { url: `${origin}/og/og-channels.jpg`, title: '20,000+ UK & Global IPTV Channel Directory' },
      ],
    },
    {
      path: '/devices',
      lastmod: today,
      changefreq: 'monthly',
      priority: '0.8',
      images: [
        { url: `${origin}/og/og-devices.jpg`, title: 'Firestick, Smart TV, Android & Apple TV IPTV Setup' },
      ],
    },
    {
      path: '/iptv-guide',
      lastmod: today,
      changefreq: 'monthly',
      priority: '0.8',
      images: [
        { url: `${origin}/og/og-guide.jpg`, title: 'UK IPTV Buffer-Free 4K & Xtream Codes Guide' },
      ],
    },
    {
      path: '/blog',
      lastmod: latestBlogDate,
      changefreq: 'daily',
      priority: '0.9',
      images: posts[0]?.imageUrl
        ? [{ url: posts[0].imageUrl, title: posts[0].title }]
        : [{ url: `${origin}/og-british-sports.jpg`, title: 'British Sports IPTV Editorial Blog' }],
    },
    { path: '/faq', lastmod: today, changefreq: 'monthly', priority: '0.7' },
    { path: '/contact', lastmod: today, changefreq: 'monthly', priority: '0.7' },
  ];

  const urlsXml: string[] = staticRoutes.map((route) => {
    const imgs = (route.images || [])
      .map(
        (img) => `
    <image:image>
      <image:loc>${escapeXml(img.url)}</image:loc>
      <image:title>${escapeXml(img.title)}</image:title>
    </image:image>`
      )
      .join('');
    return `  <url>
    <loc>${escapeXml(`${origin}${route.path}`)}</loc>
    <lastmod>${route.lastmod}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>${imgs}
  </url>`;
  });

  for (const post of posts) {
    const loc = `${origin}/blog/${encodeURIComponent(post.slug)}`;
    const lastmod = (() => {
      try {
        return new Date(post.publishedAt).toISOString().slice(0, 10);
      } catch {
        return today;
      }
    })();
    const imageBlock = post.imageUrl
      ? `
    <image:image>
      <image:loc>${escapeXml(post.imageUrl)}</image:loc>
      <image:title>${escapeXml(post.title)}</image:title>
      <image:caption>${escapeXml(post.imageAlt || post.title)}</image:caption>
    </image:image>`
      : '';
    urlsXml.push(`  <url>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>${imageBlock}
  </url>`);
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urlsXml.join('\n')}
</urlset>
`;
}

export function generateRobotsTxt(originInput: string | null | undefined): string {
  const origin = normalizeOrigin(originInput);
  return `User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/

Sitemap: ${origin}/sitemap.xml
`;
}

export function generateRssXml(originInput: string | null | undefined, posts: BlogPost[]): string {
  const origin = normalizeOrigin(originInput);
  const itemsXml = posts
    .slice(0, 30)
    .map((post) => {
      const link = `${origin}/blog/${encodeURIComponent(post.slug)}`;
      const pubDate = (() => {
        try {
          return new Date(post.publishedAt).toUTCString();
        } catch {
          return new Date().toUTCString();
        }
      })();
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${pubDate}</pubDate>
      <category>${escapeXml(post.category)}</category>
      <description>${escapeXml(post.metaDescription || post.excerpt)}</description>
    </item>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>British Sports IPTV Blog – 4K Matchday &amp; UK Streaming Guides</title>
    <link>${escapeXml(`${origin}/blog`)}</link>
    <description>Premier League, Formula 1, Champions League, Boxing, Rugby, and Cricket 4K streaming guides from British Sports IPTV.</description>
    <language>en-gb</language>
    <atom:link href="${escapeXml(`${origin}/rss.xml`)}" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>
`;
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeJsonLd(obj: Record<string, unknown>): string {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

export function injectSeoIntoHtml(html: string, seo: ResolvedSeoMetadata): string {
  const articleTagsHtml = seo.articleMeta
    ? [
        `<meta property="article:published_time" content="${escapeHtmlAttr(seo.articleMeta.publishedTime)}" />`,
        `<meta property="article:modified_time" content="${escapeHtmlAttr(seo.articleMeta.modifiedTime)}" />`,
        `<meta property="article:section" content="${escapeHtmlAttr(seo.articleMeta.section)}" />`,
        ...seo.articleMeta.tags.map(
          (tag) => `<meta property="article:tag" content="${escapeHtmlAttr(tag)}" />`
        ),
      ].join('\n    ')
    : '';

  const schemaScriptHtml = seo.jsonLd
    ? `<script id="site-schema" type="application/ld+json">${escapeJsonLd(seo.jsonLd)}</script>`
    : '';

  const imageMetaTags = [
    `<meta property="og:logo" content="${escapeHtmlAttr(seo.ogLogo)}" />`,
    `<meta property="og:image" content="${escapeHtmlAttr(seo.ogImage)}" />`,
    `<meta property="og:image:secure_url" content="${escapeHtmlAttr(seo.ogImage)}" />`,
    ...(seo.ogImageType ? [`<meta property="og:image:type" content="${escapeHtmlAttr(seo.ogImageType)}" />`] : []),
    ...(seo.ogImageWidth ? [`<meta property="og:image:width" content="${seo.ogImageWidth}" />`] : []),
    ...(seo.ogImageHeight ? [`<meta property="og:image:height" content="${seo.ogImageHeight}" />`] : []),
    `<meta property="og:image:alt" content="${escapeHtmlAttr(seo.ogImageAlt)}" />`,
  ].join('\n    ');

  const seoBlock = `<!-- SEO:START -->
    <title>${escapeHtmlText(seo.title)}</title>
    <meta name="description" content="${escapeHtmlAttr(seo.description)}" />
    <meta name="keywords" content="${escapeHtmlAttr(seo.keywords)}" />
    <meta name="robots" content="${escapeHtmlAttr(seo.robots)}" />
    <link rel="canonical" href="${escapeHtmlAttr(seo.canonicalUrl)}" />
    <meta property="og:locale" content="${escapeHtmlAttr(seo.ogLocale)}" />
    <meta property="og:type" content="${escapeHtmlAttr(seo.ogType)}" />
    <meta property="og:site_name" content="British Sports IPTV" />
    <meta property="og:url" content="${escapeHtmlAttr(seo.canonicalUrl)}" />
    <meta property="og:title" content="${escapeHtmlAttr(seo.title)}" />
    <meta property="og:description" content="${escapeHtmlAttr(seo.description)}" />
    ${imageMetaTags}
    ${articleTagsHtml}
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:site" content="@RanafaisalSKP" />
    <meta name="twitter:creator" content="@RanafaisalSKP" />
    <meta name="twitter:title" content="${escapeHtmlAttr(seo.title)}" />
    <meta name="twitter:description" content="${escapeHtmlAttr(seo.description)}" />
    <meta name="twitter:image" content="${escapeHtmlAttr(seo.ogImage)}" />
    <meta name="twitter:image:alt" content="${escapeHtmlAttr(seo.ogImageAlt)}" />
    ${schemaScriptHtml}
    <!-- SEO:END -->`;

  if (html.includes('<!-- SEO:START -->') && html.includes('<!-- SEO:END -->')) {
    return html.replace(/<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/, seoBlock);
  }
  return html.replace('</head>', `    ${seoBlock}\n  </head>`);
}
