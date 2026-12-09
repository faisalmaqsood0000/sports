import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Tv,
  Film,
  Layers,
  MessageCircle,
  FileText,
  ChevronDown,
  Globe,
  Loader2,
  LayoutGrid,
  X,
} from 'lucide-react';
import {
  useGlobalCatalog,
  CountrySummary,
} from '../hooks/useGlobalCatalog';
import { useLanguage } from '../i18n/LanguageContext';
import { buildWhatsAppLink } from '../utils/whatsapp';

interface ChannelListViewProps {
  onOpenTrialModal: () => void;
}

type ContentTypeTab = 'all' | 'live' | 'movies' | 'series';

interface UnifiedTileItem {
  id: string;
  contentType: 'live' | 'movies' | 'series';
  title: string;
  countryCode: string;
  countryName: string;
  countryFlag: string;
  category: string;
  meta: string;
  extraDetail?: string;
}

const PAGE_SIZE = 48;

export const ChannelListView: React.FC<ChannelListViewProps> = ({ onOpenTrialModal }) => {
  const { t } = useLanguage();

  // Simple 3-control state: Country -> Content Tab -> Single Category Tab
  const [selectedCountry, setSelectedCountry] = useState<string>('ALL');
  const [activeTab, setActiveTab] = useState<ContentTypeTab>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Optional All-Countries Picker Drawer (closed by default to keep UI clean)
  const [isCountryDrawerOpen, setIsCountryDrawerOpen] = useState<boolean>(false);
  const [selectedRegion, setSelectedRegion] = useState<string>('All Regions');
  const [countrySearch, setCountrySearch] = useState<string>('');

  // Selection & pagination
  const [selectedItem, setSelectedItem] = useState<UnifiedTileItem | null>(null);
  const [visibleLimit, setVisibleLimit] = useState<number>(PAGE_SIZE);

  const isGlobalSearchTriggered =
    selectedCountry === 'ALL' && searchQuery.trim().length >= 2;

  const {
    manifest,
    liveChannels,
    globalSearchChannels,
    movies,
    series,
    isLoadingCountry,
    isLoadingSearchIndex,
  } = useGlobalCatalog(selectedCountry, isGlobalSearchTriggered);

  const countryLookup = useMemo(() => {
    const map = new Map<string, CountrySummary>();
    for (const c of manifest.countries) {
      map.set(c.code, c);
    }
    return map;
  }, [manifest.countries]);

  const activeCountryMeta =
    selectedCountry === 'ALL' ? null : countryLookup.get(selectedCountry) || null;

  useEffect(() => {
    setVisibleLimit(PAGE_SIZE);
  }, [selectedCountry, activeTab, selectedCategory, searchQuery]);

  // Top popular countries shown in the clean single-line horizontal strip
  const quickCountries = useMemo(() => {
    const top = manifest.countries.slice(0, 14);
    if (
      activeCountryMeta &&
      !top.some((c) => c.code === activeCountryMeta.code)
    ) {
      return [activeCountryMeta, ...top];
    }
    return top;
  }, [manifest.countries, activeCountryMeta]);

  // Filtered countries inside the optional "All 232 Countries" picker
  const drawerCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    return manifest.countries.filter((c) => {
      const matchesRegion =
        selectedRegion === 'All Regions' || c.region === selectedRegion;
      const matchesQuery =
        q === '' ||
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q);
      return matchesRegion && matchesQuery;
    });
  }, [manifest.countries, selectedRegion, countrySearch]);

  // Active dataset scoped to selected Country
  const scopedLive = useMemo(() => {
    if (selectedCountry === 'ALL' && isGlobalSearchTriggered && globalSearchChannels) {
      return globalSearchChannels;
    }
    return liveChannels;
  }, [selectedCountry, isGlobalSearchTriggered, globalSearchChannels, liveChannels]);

  const scopedMovies = useMemo(() => {
    if (selectedCountry === 'ALL') return movies;
    return movies.filter((m) => m.countryCode === selectedCountry);
  }, [movies, selectedCountry]);

  const scopedSeries = useMemo(() => {
    if (selectedCountry === 'ALL') return series;
    return series.filter((s) => s.countryCode === selectedCountry);
  }, [series, selectedCountry]);

  // Unified tile entries for current country scope
  const allScopedItems: UnifiedTileItem[] = useMemo(() => {
    const out: UnifiedTileItem[] = [];

    for (const ch of scopedLive) {
      const cm = countryLookup.get(ch.countryCode);
      out.push({
        id: `live:${ch.id}`,
        contentType: 'live',
        title: ch.name,
        countryCode: ch.countryCode,
        countryName: cm?.name || ch.countryCode,
        countryFlag: cm?.flag || '🌍',
        category: ch.category,
        meta: ch.format,
        extraDetail: ch.network ? `Network: ${ch.network}` : 'Live Broadcast Feed',
      });
    }

    for (const mv of scopedMovies) {
      const cm = countryLookup.get(mv.countryCode);
      out.push({
        id: `movie:${mv.id}`,
        contentType: 'movies',
        title: mv.title,
        countryCode: mv.countryCode,
        countryName: cm?.name || mv.country,
        countryFlag: cm?.flag || '🎬',
        category: mv.category,
        meta: `${mv.format} · ${mv.year}`,
        extraDetail: mv.rating ? `IMDb ${mv.rating}/10 · On-Demand Movie` : 'On-Demand Movie',
      });
    }

    for (const sr of scopedSeries) {
      const cm = countryLookup.get(sr.countryCode);
      out.push({
        id: `series:${sr.id}`,
        contentType: 'series',
        title: sr.title,
        countryCode: sr.countryCode,
        countryName: cm?.name || sr.country,
        countryFlag: cm?.flag || '📺',
        category: sr.category,
        meta: `${sr.genre} · ${sr.releaseDate}`,
        extraDetail: sr.seasons ? `${sr.seasons} · On-Demand Series` : 'On-Demand Series',
      });
    }

    return out;
  }, [scopedLive, scopedMovies, scopedSeries, countryLookup]);

  // Apply Search first so tab counts stay accurate while searching
  const searchMatchedItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allScopedItems;
    return allScopedItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.countryName.toLowerCase().includes(q) ||
        item.meta.toLowerCase().includes(q)
    );
  }, [allScopedItems, searchQuery]);

  // Counts for the 4 Content Type tabs
  const tabCounts = useMemo(() => {
    let live = 0;
    let mv = 0;
    let sr = 0;
    for (const item of searchMatchedItems) {
      if (item.contentType === 'live') live += 1;
      else if (item.contentType === 'movies') mv += 1;
      else sr += 1;
    }
    return {
      all: searchMatchedItems.length,
      live,
      movies: mv,
      series: sr,
    };
  }, [searchMatchedItems]);

  // Items filtered by Content Type Tab
  const tabFilteredItems = useMemo(() => {
    if (activeTab === 'all') return searchMatchedItems;
    return searchMatchedItems.filter((item) => item.contentType === activeTab);
  }, [searchMatchedItems, activeTab]);

  // Clean single-row categories available for the current Country + Content Tab
  const categoriesForTab = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of tabFilteredItems) {
      counts.set(item.category, (counts.get(item.category) || 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => {
        if (a.name === 'Sports') return -1;
        if (b.name === 'Sports') return 1;
        return b.count - a.count || a.name.localeCompare(b.name);
      });
  }, [tabFilteredItems]);

  // Final items filtered by single Category
  const finalItems = useMemo(() => {
    if (selectedCategory === 'All') return tabFilteredItems;
    return tabFilteredItems.filter((item) => item.category === selectedCategory);
  }, [tabFilteredItems, selectedCategory]);

  const visibleItems = useMemo(() => {
    return finalItems.slice(0, visibleLimit);
  }, [finalItems, visibleLimit]);

  const handleSelectCountry = (code: string) => {
    setSelectedCountry(code);
    setSelectedCategory('All');
    setSelectedItem(null);
    setIsCountryDrawerOpen(false);
  };

  const handleTabChange = (tab: ContentTypeTab) => {
    setActiveTab(tab);
    setSelectedCategory('All');
    setSelectedItem(null);
  };

  const handleReset = () => {
    setSelectedCountry('ALL');
    setActiveTab('all');
    setSelectedCategory('All');
    setSearchQuery('');
    setSelectedItem(null);
  };

  const getTypeLabel = (type: 'live' | 'movies' | 'series') => {
    if (type === 'live') return t.explorer.tabLive;
    if (type === 'movies') return t.explorer.tabMovies;
    return t.explorer.tabSeries;
  };

  const selectedItemWhatsAppUrl = selectedItem
    ? buildWhatsAppLink({
        source: 'Global Content Explorer — Item Details',
        message: `Hello! I want to watch "${selectedItem.title}" on British Sports IPTV. Please confirm availability or activate a free 6-hour trial.`,
        details: [
          `Title: ${selectedItem.title}`,
          `Type: ${selectedItem.contentType.toUpperCase()}`,
          `Country: ${selectedItem.countryName}`,
          `Category: ${selectedItem.category}`,
        ],
      })
    : '';

  const explorerBottomWhatsAppUrl = buildWhatsAppLink({
    source: `Global Content Explorer (${activeCountryMeta ? activeCountryMeta.name : 'Global'})`,
    message: `Hello! I was browsing the ${activeCountryMeta ? activeCountryMeta.name : 'Global'} content catalog on British Sports IPTV and would like a free 6-hour trial or subscription details.`,
    details: [
      `Selected Country: ${activeCountryMeta ? activeCountryMeta.name : 'Global'}`,
      `Selected Tab: ${activeTab.toUpperCase()}`,
      `Category Filter: ${selectedCategory}`,
    ],
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      {/* Compact Header */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight text-balance">
          {t.explorer.title}
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 tabular-nums">
          {manifest.totals.countries} {t.explorer.countriesLabel} ·{' '}
          {manifest.totals.liveChannels.toLocaleString()} {t.explorer.liveLabel} ·{' '}
          {manifest.totals.movies} {t.explorer.moviesLabel} · {manifest.totals.series}{' '}
          {t.explorer.seriesLabel}
        </p>
      </div>

      {/* Clean Unified Explorer Toolbar (Mobile-First & Zero Clutter) */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 sm:p-5 space-y-4">
        {/* 1. Search Bar */}
        <div className="relative">
          <Search className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder={
              activeCountryMeta
                ? `${activeCountryMeta.name}: ${t.explorer.searchCountryPlaceholder}`
                : t.explorer.searchGlobalPlaceholder
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full ps-10 pe-16 py-3 text-sm bg-slate-950 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute end-3 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-semibold text-slate-400 hover:text-white"
            >
              {t.explorer.clear}
            </button>
          )}
        </div>

        {/* 2. Country Strip (Single-Row Scrollable on Mobile + All 232 Picker) */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-blue-400" />
              <span>{t.explorer.country}</span>
              {activeCountryMeta && (
                <span className="text-blue-400 font-bold">
                  · {activeCountryMeta.flag} {activeCountryMeta.name}
                </span>
              )}
            </span>

            <button
              onClick={() => setIsCountryDrawerOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              <span>
                {t.explorer.allCountriesBtn} ({manifest.totals.countries})
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-blue-400 transition-transform duration-200 ${
                  isCountryDrawerOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>

          {/* Horizontal Scrollable Popular Countries Bar */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
            <button
              onClick={() => handleSelectCountry('ALL')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border ${
                selectedCountry === 'ALL'
                  ? 'bg-blue-600 border-blue-500 text-white'
                  : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
              }`}
            >
              <span aria-hidden="true">🌐</span>
              <span>{t.explorer.globalChip}</span>
            </button>

            {quickCountries.map((country) => {
              const isSelected = selectedCountry === country.code;
              return (
                <button
                  key={country.code}
                  onClick={() => handleSelectCountry(country.code)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border ${
                    isSelected
                      ? 'bg-blue-600 border-blue-500 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  <span aria-hidden="true">{country.flag}</span>
                  <span>{country.name}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      isSelected ? 'text-blue-100' : 'text-slate-500'
                    }`}
                  >
                    {country.counts.total}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Expandable All-Countries Picker (Only shown when user taps "All Countries") */}
          {isCountryDrawerOpen && (
            <div className="p-3.5 sm:p-4 rounded-xl bg-slate-950 border border-slate-700/80 space-y-3 animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                <div className="relative flex-1">
                  <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder={t.explorer.findCountryPlaceholder}
                    value={countrySearch}
                    onChange={(e) => setCountrySearch(e.target.value)}
                    className="w-full ps-9 pe-8 py-2 text-xs bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                  {countrySearch && (
                    <button
                      onClick={() => setCountrySearch('')}
                      className="absolute end-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                      aria-label={t.explorer.clear}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Region Pills inside Picker */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  {manifest.regions.map((region) => (
                    <button
                      key={region}
                      onClick={() => setSelectedRegion(region)}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        selectedRegion === region
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                      }`}
                    >
                      {region}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 max-h-60 overflow-y-auto pe-1">
                {drawerCountries.map((country) => {
                  const isSelected = selectedCountry === country.code;
                  return (
                    <button
                      key={country.code}
                      onClick={() => handleSelectCountry(country.code)}
                      className={`px-3 py-2 rounded-lg text-start text-xs font-medium transition-colors flex items-center justify-between gap-2 border ${
                        isSelected
                          ? 'bg-blue-600 border-blue-500 text-white'
                          : 'bg-slate-900 border-slate-800 text-slate-200 hover:border-slate-700'
                      }`}
                    >
                      <span className="truncate">
                        {country.flag} {country.name}
                      </span>
                      <span
                        className={`font-mono text-[10px] tabular-nums shrink-0 ${
                          isSelected ? 'text-blue-100' : 'text-slate-500'
                        }`}
                      >
                        {country.counts.total}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* 3. Content Type Tabs (Responsive 2x2 on Mobile, 4-col on Desktop) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1.5 rounded-xl bg-slate-950 border border-slate-800">
          <button
            onClick={() => handleTabChange('all')}
            className={`px-3 py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
              activeTab === 'all'
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
            <span>{t.explorer.tabAll}</span>
            <span className="font-mono text-[11px] opacity-80 tabular-nums">
              ({tabCounts.all.toLocaleString()})
            </span>
          </button>

          <button
            onClick={() => handleTabChange('live')}
            className={`px-3 py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
              activeTab === 'live'
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Tv className="w-3.5 h-3.5 shrink-0" />
            <span>{t.explorer.tabLive}</span>
            <span className="font-mono text-[11px] opacity-80 tabular-nums">
              ({tabCounts.live.toLocaleString()})
            </span>
          </button>

          <button
            onClick={() => handleTabChange('movies')}
            className={`px-3 py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
              activeTab === 'movies'
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Film className="w-3.5 h-3.5 shrink-0" />
            <span>{t.explorer.tabMovies}</span>
            <span className="font-mono text-[11px] opacity-80 tabular-nums">
              ({tabCounts.movies.toLocaleString()})
            </span>
          </button>

          <button
            onClick={() => handleTabChange('series')}
            className={`px-3 py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
              activeTab === 'series'
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5 shrink-0" />
            <span>{t.explorer.tabSeries}</span>
            <span className="font-mono text-[11px] opacity-80 tabular-nums">
              ({tabCounts.series.toLocaleString()})
            </span>
          </button>
        </div>

        {/* 4. Lightweight Single-Row Category Strip (Scrollable on Mobile) */}
        {categoriesForTab.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1 -mx-1 px-1">
            <button
              onClick={() => {
                setSelectedCategory('All');
                setSelectedItem(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === 'All'
                  ? 'bg-slate-100 text-slate-950'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {t.explorer.allCategories}
            </button>
            {categoriesForTab.map((cat) => {
              const isSelected = selectedCategory === cat.name;
              return (
                <button
                  key={cat.name}
                  onClick={() => {
                    setSelectedCategory(cat.name);
                    setSelectedItem(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-slate-100 text-slate-950'
                      : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  <span>{cat.name}</span>
                  <span
                    className={`font-mono text-[10px] tabular-nums ${
                      isSelected ? 'text-slate-700' : 'text-slate-500'
                    }`}
                  >
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Results Summary Line */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-slate-400">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-white font-semibold">
            {activeCountryMeta
              ? `${activeCountryMeta.flag} ${activeCountryMeta.name}`
              : `🌐 ${t.explorer.globalChip}`}
          </span>
          {selectedCategory !== 'All' && (
            <>
              <span aria-hidden="true">/</span>
              <span className="text-blue-400 font-semibold">{selectedCategory}</span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {t.explorer.showing} {visibleItems.length.toLocaleString()} {t.explorer.of}{' '}
            {finalItems.length.toLocaleString()}
          </span>
        </div>

        {(selectedCountry !== 'ALL' ||
          activeTab !== 'all' ||
          selectedCategory !== 'All' ||
          searchQuery !== '') && (
          <button
            onClick={handleReset}
            className="text-xs font-semibold text-blue-400 hover:text-blue-300"
          >
            {t.explorer.reset}
          </button>
        )}
      </div>

      {/* Loading Indicator */}
      {(isLoadingCountry || isLoadingSearchIndex) && (
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-center gap-2.5 text-sm text-slate-300">
          <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />
          <span>
            {isLoadingSearchIndex
              ? t.explorer.searchingGlobal
              : `${t.explorer.loadingCountry} (${activeCountryMeta?.name || selectedCountry})`}
          </span>
        </div>
      )}

      {/* Selected Tile Detail Card */}
      {selectedItem && (
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-blue-500/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fadeIn">
          <div className="space-y-1">
            <div className="text-xs text-blue-400 font-semibold">
              {selectedItem.countryFlag} {selectedItem.countryName} · {selectedItem.category} ·{' '}
              {getTypeLabel(selectedItem.contentType)}
            </div>
            <h3 className="text-base sm:text-lg font-bold text-white">{selectedItem.title}</h3>
            <p className="text-xs text-slate-400">
              <span className="text-slate-200 font-medium">{selectedItem.meta}</span>
              {selectedItem.extraDetail ? ` · ${selectedItem.extraDetail}` : ''}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={selectedItemWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs whitespace-nowrap transition-colors inline-flex items-center justify-center gap-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{t.explorer.askWhatsappBtn}</span>
            </a>
            <button
              onClick={onOpenTrialModal}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs whitespace-nowrap transition-colors"
            >
              {t.explorer.testTrialBtn}
            </button>
            <button
              onClick={() => setSelectedItem(null)}
              className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
            >
              {t.explorer.close}
            </button>
          </div>
        </div>
      )}

      {/* Tiles-Only Content Grid */}
      {!isLoadingCountry && visibleItems.length > 0 ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {visibleItems.map((item) => {
              const isFocused = selectedItem?.id === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setSelectedItem(isFocused ? null : item)}
                  className={`text-start p-4 rounded-xl border transition-all duration-200 flex flex-col justify-between gap-3 min-h-[104px] ${
                    isFocused
                      ? 'bg-blue-950/60 border-blue-500 text-white'
                      : 'bg-slate-900/80 border-slate-800 hover:border-slate-700 hover:bg-slate-900 text-slate-100'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                      <span className="shrink-0">
                        {item.countryFlag} {item.countryName}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{item.category}</span>
                    </div>
                    <div className="text-sm font-bold text-white leading-snug line-clamp-2">
                      {item.title}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[11px] pt-2 border-t border-slate-800/70">
                    <span className="text-slate-400 font-medium">
                      {getTypeLabel(item.contentType)}
                    </span>
                    <span className="font-mono text-blue-400 font-semibold tabular-nums truncate">
                      {item.meta}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Load More Pagination */}
          {finalItems.length > visibleLimit && (
            <div className="flex justify-center pt-2">
              <button
                onClick={() => setVisibleLimit((prev) => prev + PAGE_SIZE)}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors whitespace-nowrap"
              >
                {t.explorer.loadMore} ({(finalItems.length - visibleLimit).toLocaleString()}{' '}
                {t.explorer.remaining})
              </button>
            </div>
          )}
        </div>
      ) : !isLoadingCountry ? (
        <div className="text-center py-12 p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
          <FileText className="w-9 h-9 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-white">{t.explorer.noResultsTitle}</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">{t.explorer.noResultsSub}</p>
          <button
            onClick={handleReset}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl"
          >
            {t.explorer.resetFilters}
          </button>
        </div>
      ) : null}

      {/* Bottom Trial CTA */}
      <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-blue-950/60 via-slate-900 to-indigo-950/60 border border-blue-500/30 text-center space-y-3">
        <h3 className="text-lg sm:text-xl font-bold text-white">{t.explorer.bottomTitle}</h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto">{t.explorer.bottomSub}</p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
          <button
            onClick={onOpenTrialModal}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2"
          >
            <span>{t.explorer.bottomBtn}</span>
          </button>
          <a
            href={explorerBottomWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{t.explorer.askWhatsappBtn}</span>
          </a>
        </div>
      </div>
    </div>
  );
};
