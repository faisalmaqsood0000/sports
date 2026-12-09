#!/usr/bin/env node
/**
 * Sync Xtream Codes / M3U Content into public/data/catalog/* and src/data/content/catalog.json
 * Stores text-only verification metadata (no stream URLs, no cover images, no credentials).
 * Automatically parses Country -> Category -> Live Channels / Movies / Series.
 *
 * Usage:
 *   XTREAM_SERVER_URL="http://your-server" XTREAM_USERNAME="user" XTREAM_PASSWORD="pass" node scripts/sync-xtream-content.mjs
 */

import fs from 'node:fs';
import path from 'node:path';

const serverUrl = (process.env.XTREAM_SERVER_URL || '').replace(/\/+$/, '');
const username = process.env.XTREAM_USERNAME || '';
const password = process.env.XTREAM_PASSWORD || '';

if (!serverUrl || !username || !password) {
  console.error('Missing XTREAM_SERVER_URL, XTREAM_USERNAME, or XTREAM_PASSWORD environment variables.');
  process.exit(1);
}

const headers = {
  'User-Agent': 'IPTVSmartersPlayer',
  Accept: 'application/json',
};

const COUNTRY_PREFIX_MAP = {
  UK: { code: 'UK', name: 'United Kingdom', flag: '🇬🇧', region: 'Europe' },
  GB: { code: 'UK', name: 'United Kingdom', flag: '🇬🇧', region: 'Europe' },
  US: { code: 'US', name: 'United States', flag: '🇺🇸', region: 'Americas' },
  USA: { code: 'US', name: 'United States', flag: '🇺🇸', region: 'Americas' },
  CA: { code: 'CA', name: 'Canada', flag: '🇨🇦', region: 'Americas' },
  IE: { code: 'IE', name: 'Ireland', flag: '🇮🇪', region: 'Europe' },
  PK: { code: 'PK', name: 'Pakistan', flag: '🇵🇰', region: 'South Asia' },
  IN: { code: 'IN', name: 'India', flag: '🇮🇳', region: 'South Asia' },
  AE: { code: 'AE', name: 'United Arab Emirates', flag: '🇦🇪', region: 'Middle East' },
  AR: { code: 'AE', name: 'Arabic / Middle East', flag: '🇦🇪', region: 'Middle East' },
  SA: { code: 'SA', name: 'Saudi Arabia', flag: '🇸🇦', region: 'Middle East' },
  TR: { code: 'TR', name: 'Turkey', flag: '🇹🇷', region: 'Europe' },
  ES: { code: 'ES', name: 'Spain', flag: '🇪🇸', region: 'Europe' },
  FR: { code: 'FR', name: 'France', flag: '🇫🇷', region: 'Europe' },
  DE: { code: 'DE', name: 'Germany', flag: '🇩🇪', region: 'Europe' },
  IT: { code: 'IT', name: 'Italy', flag: '🇮🇹', region: 'Europe' },
  NL: { code: 'NL', name: 'Netherlands', flag: '🇳🇱', region: 'Europe' },
  AU: { code: 'AU', name: 'Australia', flag: '🇦🇺', region: 'Asia-Pacific' },
  PT: { code: 'PT', name: 'Portugal', flag: '🇵🇹', region: 'Europe' },
  PL: { code: 'PL', name: 'Poland', flag: '🇵🇱', region: 'Europe' },
  BR: { code: 'BR', name: 'Brazil', flag: '🇧🇷', region: 'Americas' },
  MX: { code: 'MX', name: 'Mexico', flag: '🇲🇽', region: 'Americas' },
  KR: { code: 'KR', name: 'South Korea', flag: '🇰🇷', region: 'Asia-Pacific' },
  JP: { code: 'JP', name: 'Japan', flag: '🇯🇵', region: 'Asia-Pacific' },
};

function parseCountryAndCategory(rawCategoryName = 'General') {
  const clean = String(rawCategoryName).trim();
  const match = clean.match(/^([A-Z]{2,3})\s*[|:\-]\s*(.+)$/i);
  if (match) {
    const prefix = match[1].toUpperCase();
    const mapped = COUNTRY_PREFIX_MAP[prefix];
    if (mapped) {
      return { country: mapped, category: match[2].trim() || 'General' };
    }
  }
  return {
    country: { code: 'INT', name: 'International', flag: '🌍', region: 'International' },
    category: clean || 'General',
  };
}

async function fetchAction(action) {
  const url = `${serverUrl}/player_api.php?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}&action=${action}`;
  const res = await fetch(url, { headers });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} while fetching ${action}`);
  }
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`Non-JSON response for ${action}: ${text.slice(0, 120)}`);
  }
}

async function main() {
  console.log(`Fetching text-only global catalog from ${serverUrl}...`);

  const [liveCats, liveStreams, vodCats, vodStreams, seriesCats, seriesList] = await Promise.all([
    fetchAction('get_live_categories'),
    fetchAction('get_live_streams'),
    fetchAction('get_vod_categories'),
    fetchAction('get_vod_streams'),
    fetchAction('get_series_categories'),
    fetchAction('get_series'),
  ]);

  const liveCatMap = Object.fromEntries((liveCats || []).map((c) => [String(c.category_id), c.category_name]));
  const vodCatMap = Object.fromEntries((vodCats || []).map((c) => [String(c.category_id), c.category_name]));
  const seriesCatMap = Object.fromEntries((seriesCats || []).map((c) => [String(c.category_id), c.category_name]));

  const countryMetaMap = new Map();
  const liveByCountry = new Map();
  const categoryCounts = new Map();
  const categorySetByCountry = new Map();

  function registerMeta(country, category) {
    if (!countryMetaMap.has(country.code)) countryMetaMap.set(country.code, country);
    if (!categorySetByCountry.has(country.code)) categorySetByCountry.set(country.code, new Set());
    categorySetByCountry.get(country.code).add(category);
    categoryCounts.set(category, (categoryCounts.get(category) || 0) + 1);
  }

  for (const s of liveStreams || []) {
    const rawCat = liveCatMap[String(s.category_id)] || 'General';
    const { country, category } = parseCountryAndCategory(rawCat);
    registerMeta(country, category);
    if (!liveByCountry.has(country.code)) liveByCountry.set(country.code, []);
    liveByCountry.get(country.code).push({
      id: String(s.stream_id),
      name: String(s.name || '').trim(),
      countryCode: country.code,
      category,
      format: /4k|uhd/i.test(s.name) ? '4K UHD' : /fhd|1080/i.test(s.name) ? 'FHD 60fps' : 'HD',
    });
  }

  const movies = (vodStreams || []).map((m) => {
    const rawCat = vodCatMap[String(m.category_id)] || 'Movies';
    const { country, category } = parseCountryAndCategory(rawCat);
    registerMeta(country, category);
    return {
      id: String(m.stream_id),
      title: String(m.name || '').trim(),
      countryCode: country.code,
      country: country.name,
      category,
      format: m.container_extension ? String(m.container_extension).toUpperCase() : '4K UHD',
      year: m.added ? new Date(Number(m.added) * 1000).getFullYear().toString() : '2025',
      rating: m.rating ? String(m.rating) : undefined,
    };
  });

  const series = (seriesList || []).map((sr) => {
    const rawCat = seriesCatMap[String(sr.category_id)] || 'Series';
    const { country, category } = parseCountryAndCategory(rawCat);
    registerMeta(country, category);
    return {
      id: String(sr.series_id),
      title: String(sr.name || '').trim(),
      countryCode: country.code,
      country: country.name,
      category,
      genre: sr.genre || category,
      releaseDate: sr.releaseDate || sr.year || '2025',
    };
  });

  const countries = Array.from(countryMetaMap.values()).map((meta) => {
    const liveCount = (liveByCountry.get(meta.code) || []).length;
    const movieCount = movies.filter((m) => m.countryCode === meta.code).length;
    const seriesCount = series.filter((s) => s.countryCode === meta.code).length;
    return {
      ...meta,
      counts: {
        live: liveCount,
        movies: movieCount,
        series: seriesCount,
        total: liveCount + movieCount + seriesCount,
      },
      categories: Array.from(categorySetByCountry.get(meta.code) || []).sort(),
    };
  }).sort((a, b) => b.counts.total - a.counts.total);

  const allCategories = Array.from(categoryCounts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  const publicCatalogDir = path.resolve('public/data/catalog');
  const perCountryDir = path.join(publicCatalogDir, 'live-by-country');
  fs.mkdirSync(perCountryDir, { recursive: true });

  const searchIndex = [];
  const liveFeatured = [];
  let totalLive = 0;

  for (const c of countries) {
    const list = liveByCountry.get(c.code) || [];
    totalLive += list.length;
    fs.writeFileSync(path.join(perCountryDir, `${c.code}.json`), JSON.stringify(list), 'utf8');
    liveFeatured.push(...list.slice(0, 25));
    for (const ch of list) {
      searchIndex.push([ch.id, ch.name, ch.countryCode, ch.category, ch.format]);
    }
  }

  const syncedAt = new Date().toISOString();
  const manifest = {
    source: serverUrl,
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
  fs.writeFileSync(path.join(publicCatalogDir, 'live-featured.json'), JSON.stringify(liveFeatured.slice(0, 400)), 'utf8');
  fs.writeFileSync(path.join(publicCatalogDir, 'live-search-index.json'), JSON.stringify(searchIndex), 'utf8');
  fs.writeFileSync(path.join(publicCatalogDir, 'movies.json'), JSON.stringify(movies), 'utf8');
  fs.writeFileSync(path.join(publicCatalogDir, 'series.json'), JSON.stringify(series), 'utf8');

  const srcContentDir = path.resolve('src/data/content');
  fs.mkdirSync(srcContentDir, { recursive: true });
  fs.writeFileSync(
    path.join(srcContentDir, 'catalog.json'),
    JSON.stringify(
      {
        sourceServer: serverUrl,
        syncedAt,
        textOnlyVerification: true,
        totals: manifest.totals,
        regions: manifest.regions,
        categories: allCategories,
        featuredCountries: countries.slice(0, 25),
        liveChannels: liveFeatured.slice(0, 120),
        movies: movies.slice(0, 300),
        series: series.slice(0, 300),
      },
      null,
      2
    ),
    'utf8'
  );

  console.log(`Synced ${countries.length} countries, ${totalLive} live channels, ${movies.length} movies, and ${series.length} series.`);
}

main().catch((err) => {
  console.error('Sync failed:', err.message);
  process.exit(1);
});
