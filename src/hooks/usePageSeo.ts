import { useEffect } from 'react';
import { NavView } from '../components/Navbar';
import { useLanguage } from '../i18n/LanguageContext';
import { BlogPost } from '../types/blog';
import { getLocaleInfo, resolveSeoMetadata } from '../seo/seoEngine';

function upsertMeta(attrName: 'name' | 'property', attrValue: string, content: string) {
  let el = document.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function removeMetas(selector: string) {
  document.querySelectorAll(selector).forEach((el) => el.remove());
}

function viewToSeoPath(view: NavView, activeBlogSlug: string | null): string {
  switch (view) {
    case 'pricing':
      return '/pricing';
    case 'channels':
      return '/channel-list';
    case 'devices':
      return '/devices';
    case 'guide':
      return '/iptv-guide';
    case 'blog':
      return activeBlogSlug ? `/blog/${encodeURIComponent(activeBlogSlug)}` : '/blog';
    case 'free-trial':
      return '/free-iptv-trial-uk';
    case 'faq':
      return '/faq';
    case 'contact':
      return '/contact';
    case 'admin':
      return '/admin';
    case 'home':
    default:
      return '/';
  }
}

export const usePageSeo = (
  view: NavView,
  options?: {
    activeBlogSlug?: string | null;
    activeBlogPost?: BlogPost | null;
    blogPosts?: BlogPost[];
  }
) => {
  const { language } = useLanguage();
  const activeBlogSlug = options?.activeBlogSlug ?? null;
  const activeBlogPost = options?.activeBlogPost ?? null;
  const blogPosts = options?.blogPosts ?? [];

  useEffect(() => {
    const pathname = viewToSeoPath(view, activeBlogSlug);
    const origin =
      typeof window !== 'undefined' && window.location.origin
        ? window.location.origin
        : 'https://britishsportsiptv.com';

    const seo = resolveSeoMetadata({
      origin,
      pathname,
      posts: blogPosts,
      activePost: activeBlogPost,
      languageCode: language,
    });

    const { htmlLang } = getLocaleInfo(language);

    // Language attribute & Document Title
    document.documentElement.lang = htmlLang;
    document.title = seo.title;

    // Standard On-Page SEO Meta Tags
    upsertMeta('name', 'description', seo.description);
    upsertMeta('name', 'keywords', seo.keywords);
    upsertMeta('name', 'robots', seo.robots);
    upsertMeta('name', 'language', htmlLang);

    // Canonical URL
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', seo.canonicalUrl);

    // OpenGraph Tags (including og:logo & full image dimensions)
    upsertMeta('property', 'og:locale', seo.ogLocale);
    upsertMeta('property', 'og:type', seo.ogType);
    upsertMeta('property', 'og:site_name', 'British Sports IPTV');
    upsertMeta('property', 'og:url', seo.canonicalUrl);
    upsertMeta('property', 'og:title', seo.title);
    upsertMeta('property', 'og:description', seo.description);
    upsertMeta('property', 'og:logo', seo.ogLogo);
    upsertMeta('property', 'og:image', seo.ogImage);
    upsertMeta('property', 'og:image:secure_url', seo.ogImage);
    upsertMeta('property', 'og:image:alt', seo.ogImageAlt);
    if (seo.ogImageType) {
      upsertMeta('property', 'og:image:type', seo.ogImageType);
    }
    if (seo.ogImageWidth) {
      upsertMeta('property', 'og:image:width', String(seo.ogImageWidth));
    } else {
      removeMetas('meta[property="og:image:width"]');
    }
    if (seo.ogImageHeight) {
      upsertMeta('property', 'og:image:height', String(seo.ogImageHeight));
    } else {
      removeMetas('meta[property="og:image:height"]');
    }

    // Article-specific OpenGraph tags (cleaned up on non-article routes)
    removeMetas(
      'meta[property="article:published_time"], meta[property="article:modified_time"], meta[property="article:section"], meta[property="article:tag"]'
    );
    if (seo.articleMeta) {
      upsertMeta('property', 'article:published_time', seo.articleMeta.publishedTime);
      upsertMeta('property', 'article:modified_time', seo.articleMeta.modifiedTime);
      upsertMeta('property', 'article:section', seo.articleMeta.section);
      for (const tag of seo.articleMeta.tags) {
        const tagMeta = document.createElement('meta');
        tagMeta.setAttribute('property', 'article:tag');
        tagMeta.setAttribute('content', tag);
        document.head.appendChild(tagMeta);
      }
    }

    // Twitter / X Cards
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', seo.title);
    upsertMeta('name', 'twitter:description', seo.description);
    upsertMeta('name', 'twitter:image', seo.ogImage);
    upsertMeta('name', 'twitter:image:alt', seo.ogImageAlt);

    // Unified Dynamic Site & Blog JSON-LD Structured Data (prevent duplicate scripts)
    const legacyDynamic = document.getElementById('dynamic-page-schema');
    if (legacyDynamic) legacyDynamic.remove();

    let scriptEl = document.getElementById('site-schema');
    if (seo.jsonLd) {
      if (!scriptEl) {
        scriptEl = document.createElement('script');
        scriptEl.id = 'site-schema';
        scriptEl.setAttribute('type', 'application/ld+json');
        document.head.appendChild(scriptEl);
      }
      scriptEl.textContent = JSON.stringify(seo.jsonLd);
    } else if (scriptEl) {
      scriptEl.remove();
    }
  }, [view, activeBlogSlug, activeBlogPost, blogPosts, language]);
};
