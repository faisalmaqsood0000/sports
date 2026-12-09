import { useState, useEffect, useCallback, useRef } from 'react';
import initialSnapshot from '../data/content/catalog.json';

export interface CountrySummary {
  code: string;
  name: string;
  flag: string;
  region: string;
  counts: {
    live: number;
    movies: number;
    series: number;
    total: number;
  };
  categories: string[];
}

export interface LiveChannelEntry {
  id: string;
  name: string;
  countryCode: string;
  category: string;
  format: string;
  network?: string;
}

export interface MovieEntry {
  id: string;
  title: string;
  countryCode: string;
  country: string;
  category: string;
  format: string;
  year: string;
  rating?: string;
}

export interface SeriesEntry {
  id: string;
  title: string;
  countryCode: string;
  country: string;
  category: string;
  genre: string;
  releaseDate: string;
  seasons?: string;
}

export interface CatalogManifest {
  source: string;
  syncedAt: string;
  textOnlyVerification: boolean;
  totals: {
    countries: number;
    liveChannels: number;
    movies: number;
    series: number;
    totalItems: number;
    categories: number;
  };
  regions: string[];
  categories: { name: string; count: number }[];
  countries: CountrySummary[];
}

type SearchIndexTuple = [
  id: string,
  name: string,
  countryCode: string,
  category: string,
  format: string,
  network?: string
];

// Module-level caches so navigating back and forth is instant
let cachedManifest: CatalogManifest | null = null;
let cachedFeaturedLive: LiveChannelEntry[] | null = null;
let cachedGlobalSearchIndex: LiveChannelEntry[] | null = null;
const cachedCountryLive = new Map<string, LiveChannelEntry[]>();

const FALLBACK_MANIFEST: CatalogManifest = {
  source: initialSnapshot.sourceServer,
  syncedAt: initialSnapshot.syncedAt,
  textOnlyVerification: initialSnapshot.textOnlyVerification,
  totals: initialSnapshot.totals,
  regions: initialSnapshot.regions,
  categories: initialSnapshot.categories,
  countries: initialSnapshot.featuredCountries as CountrySummary[],
};

export function useGlobalCatalog(selectedCountry: string, globalSearchActive: boolean) {
  const [manifest, setManifest] = useState<CatalogManifest>(cachedManifest || FALLBACK_MANIFEST);
  const [manifestLoaded, setManifestLoaded] = useState<boolean>(cachedManifest !== null);
  const [liveChannels, setLiveChannels] = useState<LiveChannelEntry[]>(
    cachedFeaturedLive || (initialSnapshot.liveChannels as LiveChannelEntry[])
  );
  const [globalSearchChannels, setGlobalSearchChannels] = useState<LiveChannelEntry[] | null>(
    cachedGlobalSearchIndex
  );
  const [isLoadingCountry, setIsLoadingCountry] = useState(false);
  const [isLoadingSearchIndex, setIsLoadingSearchIndex] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const activeCountryRef = useRef(selectedCountry);
  activeCountryRef.current = selectedCountry;

  const movies = initialSnapshot.movies as MovieEntry[];
  const series = initialSnapshot.series as SeriesEntry[];

  // Load full manifest (all 232 countries) + full featured live list once in browser
  useEffect(() => {
    let cancelled = false;
    if (!cachedManifest) {
      fetch('/data/catalog/manifest.json')
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .then((data: CatalogManifest) => {
          if (cancelled) return;
          cachedManifest = data;
          setManifest(data);
          setManifestLoaded(true);
        })
        .catch(() => {
          // Gracefully keep initial snapshot if offline/static preview
          if (!cancelled) setManifestLoaded(true);
        });
    }

    if (!cachedFeaturedLive) {
      fetch('/data/catalog/live-featured.json')
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .then((data: LiveChannelEntry[]) => {
          if (cancelled) return;
          cachedFeaturedLive = data;
          if (activeCountryRef.current === 'ALL') {
            setLiveChannels(data);
          }
        })
        .catch(() => {
          // Keep initial snapshot channels
        });
    }

    return () => {
      cancelled = true;
    };
  }, []);

  // Load per-country live channels when a specific country is selected
  useEffect(() => {
    let cancelled = false;
    setLoadError(null);

    if (selectedCountry === 'ALL') {
      setLiveChannels(cachedFeaturedLive || (initialSnapshot.liveChannels as LiveChannelEntry[]));
      setIsLoadingCountry(false);
      return;
    }

    const cached = cachedCountryLive.get(selectedCountry);
    if (cached) {
      setLiveChannels(cached);
      setIsLoadingCountry(false);
      return;
    }

    setIsLoadingCountry(true);
    fetch(`/data/catalog/live-by-country/${encodeURIComponent(selectedCountry)}.json`)
      .then((res) => {
        if (res.status === 404) return [];
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: LiveChannelEntry[]) => {
        if (cancelled) return;
        cachedCountryLive.set(selectedCountry, data);
        setLiveChannels(data);
        setIsLoadingCountry(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err instanceof Error ? err.message : 'Unable to load country channels');
        setLiveChannels(
          (initialSnapshot.liveChannels as LiveChannelEntry[]).filter(
            (c) => c.countryCode === selectedCountry
          )
        );
        setIsLoadingCountry(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedCountry]);

  // Lazily load global search index (~30,000 channels) when user searches in ALL countries mode
  useEffect(() => {
    let cancelled = false;
    if (!globalSearchActive || cachedGlobalSearchIndex) return;

    setIsLoadingSearchIndex(true);
    fetch('/data/catalog/live-search-index.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((tuples: SearchIndexTuple[]) => {
        if (cancelled) return;
        const hydrated: LiveChannelEntry[] = tuples.map((t) => ({
          id: t[0],
          name: t[1],
          countryCode: t[2],
          category: t[3],
          format: t[4],
          network: t[5],
        }));
        cachedGlobalSearchIndex = hydrated;
        setGlobalSearchChannels(hydrated);
        setIsLoadingSearchIndex(false);
      })
      .catch(() => {
        if (!cancelled) setIsLoadingSearchIndex(false);
      });

    return () => {
      cancelled = true;
    };
  }, [globalSearchActive]);

  const downloadOfflineCatalog = useCallback(
    (payload: unknown, filename: string) => {
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    },
    []
  );

  return {
    manifest,
    manifestLoaded,
    liveChannels,
    globalSearchChannels,
    movies,
    series,
    isLoadingCountry,
    isLoadingSearchIndex,
    loadError,
    downloadOfflineCatalog,
  };
}
