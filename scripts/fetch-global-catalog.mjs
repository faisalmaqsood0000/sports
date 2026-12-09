#!/usr/bin/env node
/**
 * Fetch & Download Global IPTV Catalog (Text-Only Verification Metadata)
 *
 * Downloads the complete public global channel directory (countries, categories, live channels)
 * from iptv-org's open metadata API, merges flagship British Sports IPTV channels plus global
 * Movies VOD & TV Series catalogs, and writes structured offline JSON files to:
 *   - public/data/catalog/manifest.json
 *   - public/data/catalog/live-by-country/<CODE>.json
 *   - public/data/catalog/live-featured.json
 *   - public/data/catalog/live-search-index.json
 *   - public/data/catalog/movies.json
 *   - public/data/catalog/series.json
 *   - src/data/content/catalog.json (compact initial snapshot for SSR & instant paint)
 */

import fs from 'node:fs';
import path from 'node:path';
import {
  GLOBAL_MOVIES_SEED,
  GLOBAL_SERIES_SEED,
  FLAGSHIP_SPORTS_CHANNELS,
} from './global-vod-seed.mjs';

const API_BASE = 'https://iptv-org.github.io/api';

const PRIORITY_COUNTRY_ORDER = [
  'UK', 'US', 'CA', 'IE', 'PK', 'IN', 'AE', 'SA', 'TR', 'ES',
  'FR', 'DE', 'IT', 'NL', 'AU', 'KR', 'JP', 'BR', 'MX', 'PT',
  'PL', 'SE', 'EG', 'ZA', 'INT',
];

const REGION_BY_CODE = {
  // Europe
  UK: 'Europe', GB: 'Europe', IE: 'Europe', FR: 'Europe', DE: 'Europe', ES: 'Europe', IT: 'Europe',
  NL: 'Europe', BE: 'Europe', PT: 'Europe', PL: 'Europe', SE: 'Europe', NO: 'Europe',
  DK: 'Europe', FI: 'Europe', CH: 'Europe', AT: 'Europe', GR: 'Europe', CZ: 'Europe',
  RO: 'Europe', HU: 'Europe', UA: 'Europe', RU: 'Europe', BG: 'Europe', HR: 'Europe',
  RS: 'Europe', SK: 'Europe', SI: 'Europe', LT: 'Europe', LV: 'Europe', EE: 'Europe',
  IS: 'Europe', LU: 'Europe', MT: 'Europe', CY: 'Europe', AL: 'Europe', BA: 'Europe',
  MK: 'Europe', ME: 'Europe', MD: 'Europe', BY: 'Europe', GE: 'Europe', AM: 'Europe',
  TR: 'Europe',
  // Americas
  US: 'Americas', CA: 'Americas', MX: 'Americas', BR: 'Americas', AR: 'Americas',
  CO: 'Americas', CL: 'Americas', PE: 'Americas', VE: 'Americas', EC: 'Americas',
  UY: 'Americas', PY: 'Americas', BO: 'Americas', CR: 'Americas', PA: 'Americas',
  DO: 'Americas', PR: 'Americas', JM: 'Americas', CU: 'Americas', GT: 'Americas',
  HN: 'Americas', SV: 'Americas', NI: 'Americas', TT: 'Americas',
  // South Asia
  PK: 'South Asia', IN: 'South Asia', BD: 'South Asia', LK: 'South Asia',
  NP: 'South Asia', AF: 'South Asia', MV: 'South Asia', BT: 'South Asia',
  // Middle East
  AE: 'Middle East', SA: 'Middle East', QA: 'Middle East', KW: 'Middle East',
  BH: 'Middle East', OM: 'Middle East', JO: 'Middle East', LB: 'Middle East',
  IQ: 'Middle East', EG: 'Middle East', SY: 'Middle East', YE: 'Middle East',
  PS: 'Middle East', IL: 'Middle East', IR: 'Middle East', MA: 'Middle East',
  DZ: 'Middle East', TN: 'Middle East', LY: 'Middle East', SD: 'Middle East',
  // Asia-Pacific
  AU: 'Asia-Pacific', NZ: 'Asia-Pacific', JP: 'Asia-Pacific', KR: 'Asia-Pacific',
  CN: 'Asia-Pacific', TW: 'Asia-Pacific', HK: 'Asia-Pacific', SG: 'Asia-Pacific',
  MY: 'Asia-Pacific', ID: 'Asia-Pacific', PH: 'Asia-Pacific', TH: 'Asia-Pacific',
  VN: 'Asia-Pacific', KH: 'Asia-Pacific', MM: 'Asia-Pacific', KZ: 'Asia-Pacific',
  UZ: 'Asia-Pacific', MN: 'Asia-Pacific',
  // Africa
  ZA: 'Africa', NG: 'Africa', KE: 'Africa', GH: 'Africa', ET: 'Africa',
  TZ: 'Africa', UG: 'Africa', SN: 'Africa', CM: 'Africa', CI: 'Africa',
  AO: 'Africa', MZ: 'Africa', ZW: 'Africa', BW: 'Africa', NA: 'Africa',
  // International
  INT: 'International',
};

function normalizeLiveCategory(rawCategories = [], channelName = '') {
  const lowerName = channelName.toLowerCase();
  const cats = (rawCategories || []).map((c) => String(c).toLowerCase());

  if (
    cats.includes('sports') ||
    /\b(sport|sports|football|soccer|cricket|f1|ufc|boxing|espn|bein|dazn|tsn|ten sports|supersport)\b/i.test(lowerName)
  ) {
    return 'Sports';
  }
  if (cats.includes('movies') || /\b(cinema|movie|movies|film|hbo|showtime)\b/i.test(lowerName)) {
    return 'Movies';
  }
  if (cats.includes('kids') || cats.includes('animation') || cats.includes('family')) {
    return 'Kids & Family';
  }
  if (cats.includes('news') || cats.includes('weather') || cats.includes('business')) {
    return 'News & Business';
  }
  if (cats.includes('documentary') || cats.includes('science') || cats.includes('education')) {
    return 'Documentary';
  }
  if (cats.includes('comedy')) {
    return 'Comedy';
  }
  if (cats.includes('series')) {
    return 'Drama & Crime';
  }
  if (cats.includes('music')) {
    return 'Music';
  }
  if (cats.includes('classic')) {
    return 'Classic';
  }
  if (cats.includes('entertainment')) {
    return 'Entertainment';
  }
  if (cats.includes('religious')) {
    return 'Religious';
  }
  if (
    cats.includes('culture') ||
    cats.includes('lifestyle') ||
    cats.includes('cooking') ||
    cats.includes('travel') ||
    cats.includes('auto') ||
    cats.includes('outdoor') ||
    cats.includes('woman')
  ) {
    return 'Culture & Lifestyle';
  }
  return 'General';
}

function detectFormat(name) {
  if (/4k|uhd|2160/i.test(name)) return '4K UHD';
  if (/fhd|1080|60fps/i.test(name)) return 'FHD 60fps';
  if (/\bhd\b/i.test(name)) return 'FHD 60fps';
  return 'HD';
}

async function fetchJson(endpoint) {
  const url = `${API_BASE}/${endpoint}`;
  const res = await fetch(url, {
    headers: { Accept: 'application/json', 'User-Agent': 'BritishSportsIPTV-CatalogSync/1.0' },
  });
  if (!res.ok) {
    throw new Error(`Failed fetching ${url}: HTTP ${res.status}`);
  }
  return res.json();
}

async function main() {
  console.log('Downloading global countries, categories, and live channels metadata...');
  const [rawCountries, rawChannels] = await Promise.all([
    fetchJson('countries.json'),
    fetchJson('channels.json'),
  ]);

  const countryMetaMap = new Map();
  for (const c of rawCountries) {
    if (!c?.code) continue;
    const code = String(c.code).toUpperCase();
    countryMetaMap.set(code, {
      code,
      name: c.name,
      flag: c.flag || '🌍',
      region: REGION_BY_CODE[code] || 'International',
    });
  }
  // Add International Sports & Global entry
  countryMetaMap.set('INT', {
    code: 'INT',
    name: 'International',
    flag: '🌍',
    region: 'International',
  });

  // Group live channels by country
  const liveByCountry = new Map();
  const seenNamesByCountry = new Map();

  function addLiveChannel(item) {
    const code = item.countryCode;
    if (!countryMetaMap.has(code)) return;
    if (!liveByCountry.has(code)) {
      liveByCountry.set(code, []);
      seenNamesByCountry.set(code, new Set());
    }
    const key = item.name.trim().toLowerCase();
    const seen = seenNamesByCountry.get(code);
    if (seen.has(key)) return;
    seen.add(key);
    liveByCountry.get(code).push(item);
  }

  // 1. Add flagship British Sports & Global Premium channels first
  for (const ch of FLAGSHIP_SPORTS_CHANNELS) {
    addLiveChannel(ch);
  }

  // 2. Add all clean, active, non-NSFW channels from global dataset
  for (const ch of rawChannels) {
    if (!ch || !ch.name || !ch.country) continue;
    if (ch.is_nsfw || ch.closed) continue;
    const rawCats = Array.isArray(ch.categories) ? ch.categories : [];
    if (rawCats.some((cat) => String(cat).toLowerCase() === 'xxx')) continue;

    const code = String(ch.country).toUpperCase();
    const category = normalizeLiveCategory(rawCats, ch.name);
    addLiveChannel({
      id: String(ch.id),
      name: String(ch.name).trim(),
      countryCode: code,
      category,
      format: detectFormat(ch.name),
      network: ch.network ? String(ch.network).trim() : undefined,
    });
  }

  // Enrich movies & series with country name
  const movies = GLOBAL_MOVIES_SEED.map((m) => ({
    ...m,
    country: countryMetaMap.get(m.countryCode)?.name || 'International',
  }));

  const series = GLOBAL_SERIES_SEED.map((s) => ({
    ...s,
    country: countryMetaMap.get(s.countryCode)?.name || 'International',
  }));

  // Count movies & series per country
  const movieCountsByCountry = new Map();
  const seriesCountsByCountry = new Map();
  const categorySetByCountry = new Map();

  function trackCategory(code, cat) {
    if (!categorySetByCountry.has(code)) categorySetByCountry.set(code, new Set());
    categorySetByCountry.get(code).add(cat);
  }

  for (const [code, list] of liveByCountry.entries()) {
    for (const item of list) trackCategory(code, item.category);
  }
  for (const m of movies) {
    movieCountsByCountry.set(m.countryCode, (movieCountsByCountry.get(m.countryCode) || 0) + 1);
    trackCategory(m.countryCode, m.category);
  }
  for (const s of series) {
    seriesCountsByCountry.set(s.countryCode, (seriesCountsByCountry.get(s.countryCode) || 0) + 1);
    trackCategory(s.countryCode, s.category);
  }

  // Build sorted countries index (only countries with >= 1 content item)
  const countries = [];
  for (const [code, meta] of countryMetaMap.entries()) {
    const liveCount = (liveByCountry.get(code) || []).length;
    const movieCount = movieCountsByCountry.get(code) || 0;
    const seriesCount = seriesCountsByCountry.get(code) || 0;
    const total = liveCount + movieCount + seriesCount;
    if (total === 0) continue;

    countries.push({
      code,
      name: meta.name,
      flag: meta.flag,
      region: meta.region,
      counts: {
        live: liveCount,
        movies: movieCount,
        series: seriesCount,
        total,
      },
      categories: Array.from(categorySetByCountry.get(code) || []).sort(),
    });
  }

  // Sort countries: Priority countries first in curated order, then by total count descending
  countries.sort((a, b) => {
    const pa = PRIORITY_COUNTRY_ORDER.indexOf(a.code);
    const pb = PRIORITY_COUNTRY_ORDER.indexOf(b.code);
    if (pa !== -1 && pb !== -1) return pa - pb;
    if (pa !== -1) return -1;
    if (pb !== -1) return 1;
    return b.counts.total - a.counts.total || a.name.localeCompare(b.name);
  });

  // Collect global categories sorted by prominence
  const categoryOrder = [
    'Sports',
    'Movies',
    'Entertainment',
    'Drama & Crime',
    'Action & Thriller',
    'News & Business',
    'Kids & Family',
    'Documentary',
    'Comedy',
    'Sci-Fi & Fantasy',
    'Horror & Mystery',
    'Music',
    'General',
    'Culture & Lifestyle',
    'Classic',
    'Religious',
  ];

  const allCategoryCounts = new Map();
  let totalLive = 0;
  for (const list of liveByCountry.values()) {
    totalLive += list.length;
    for (const ch of list) {
      allCategoryCounts.set(ch.category, (allCategoryCounts.get(ch.category) || 0) + 1);
    }
  }
  for (const m of movies) {
    allCategoryCounts.set(m.category, (allCategoryCounts.get(m.category) || 0) + 1);
  }
  for (const s of series) {
    allCategoryCounts.set(s.category, (allCategoryCounts.get(s.category) || 0) + 1);
  }

  const allCategories = Array.from(allCategoryCounts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => {
      const ia = categoryOrder.indexOf(a.name);
      const ib = categoryOrder.indexOf(b.name);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return b.count - a.count;
    });

  // Output directories
  const publicCatalogDir = path.resolve('public/data/catalog');
  const perCountryDir = path.join(publicCatalogDir, 'live-by-country');
  fs.mkdirSync(perCountryDir, { recursive: true });

  // Write per-country live JSON files
  const liveFeatured = [];
  const searchIndex = [];

  for (const c of countries) {
    const list = liveByCountry.get(c.code) || [];
    // Sort channels inside each country: Flagship VIP first, then Sports/Movies/Entertainment, then alphabetically
    list.sort((a, b) => {
      const aVip = a.id.startsWith('vip-') ? 0 : 1;
      const bVip = b.id.startsWith('vip-') ? 0 : 1;
      if (aVip !== bVip) return aVip - bVip;
      const ia = categoryOrder.indexOf(a.category);
      const ib = categoryOrder.indexOf(b.category);
      if (ia !== ib) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      return a.name.localeCompare(b.name);
    });

    if (list.length > 0) {
      fs.writeFileSync(
        path.join(perCountryDir, `${c.code}.json`),
        JSON.stringify(list),
        'utf8'
      );
    }

    // Build global compact search index tuple: [id, name, countryCode, category, format, network?]
    for (const ch of list) {
      searchIndex.push(
        ch.network
          ? [ch.id, ch.name, ch.countryCode, ch.category, ch.format, ch.network]
          : [ch.id, ch.name, ch.countryCode, ch.category, ch.format]
      );
    }

    // Pick top channels from priority countries for featured global view
    if (PRIORITY_COUNTRY_ORDER.includes(c.code)) {
      const limit = c.code === 'UK' ? 40 : c.code === 'US' ? 32 : 18;
      liveFeatured.push(...list.slice(0, limit));
    }
  }

  const syncedAt = new Date().toISOString();

  const manifest = {
    source: 'Global Broadcast Directory + British Sports IPTV',
    syncedAt,
    textOnlyVerification: true,
    totals: {
      countries: countries.length,
      liveChannels: totalLive,
      movies: movies.length,
      series: series.length,
      totalItems: totalLive + movies.length + series.length,
      categories: allCategories.length,
    },
    regions: ['All Regions', 'Europe', 'Americas', 'South Asia', 'Middle East', 'Asia-Pacific', 'Africa', 'International'],
    categories: allCategories,
    countries,
  };

  fs.writeFileSync(path.join(publicCatalogDir, 'manifest.json'), JSON.stringify(manifest), 'utf8');
  fs.writeFileSync(path.join(publicCatalogDir, 'live-featured.json'), JSON.stringify(liveFeatured), 'utf8');
  fs.writeFileSync(path.join(publicCatalogDir, 'live-search-index.json'), JSON.stringify(searchIndex), 'utf8');
  fs.writeFileSync(path.join(publicCatalogDir, 'movies.json'), JSON.stringify(movies), 'utf8');
  fs.writeFileSync(path.join(publicCatalogDir, 'series.json'), JSON.stringify(series), 'utf8');

  // Also write a compact initial snapshot into src/data/content/catalog.json for instant SSR & initial hydration
  const ssrSnapshot = {
    sourceServer: 'global-offline-catalog',
    syncedAt,
    textOnlyVerification: true,
    totals: manifest.totals,
    regions: manifest.regions,
    categories: allCategories,
    featuredCountries: countries.slice(0, 25),
    liveChannels: liveFeatured.slice(0, 120),
    movies,
    series,
  };

  const srcContentDir = path.resolve('src/data/content');
  fs.mkdirSync(srcContentDir, { recursive: true });
  fs.writeFileSync(
    path.join(srcContentDir, 'catalog.json'),
    JSON.stringify(ssrSnapshot, null, 2),
    'utf8'
  );

  console.log('Global offline catalog downloaded and saved successfully!');
  console.log({
    countries: countries.length,
    liveChannels: totalLive,
    movies: movies.length,
    series: series.length,
    liveFeatured: liveFeatured.length,
    searchIndexEntries: searchIndex.length,
  });
}

main().catch((err) => {
  console.error('Global catalog fetch failed:', err);
  process.exit(1);
});
