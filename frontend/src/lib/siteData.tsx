import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { fallbackData } from '../data/fallbackData';
import { api } from './api';
import type { SiteData } from './types';

const CACHE_KEY = 'codeon-bootstrap-v2';

interface Ctx {
  data: SiteData;
  live: boolean; // true once the API responded
  refresh: () => Promise<void>;
}

const SiteDataContext = createContext<Ctx>({ data: fallbackData, live: false, refresh: async () => {} });

function readCache(): SiteData | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as SiteData) : null;
  } catch { return null; }
}

function merge(incoming: Partial<SiteData>): SiteData {
  const rawSettings = { ...fallbackData.settings, ...(incoming.settings || {}) };
  if (rawSettings.ursb_note && /being verified/i.test(rawSettings.ursb_note)) {
    rawSettings.ursb_note = fallbackData.settings.ursb_note;
  }
  if (!rawSettings.linkedin_url) {
    rawSettings.linkedin_url = fallbackData.settings.linkedin_url;
  }
  const team = (incoming.team || fallbackData.team).map((m) =>
    m.is_founder && !m.image_url ? { ...m, image_url: '/images/founder_mercy.jpg' } : m,
  );
  return {
    ...fallbackData,
    ...incoming,
    settings: rawSettings,
    impact: { ...fallbackData.impact, ...(incoming.impact || {}) },
    partners: incoming.partners || fallbackData.partners,
    team,
  };
}

export function SiteDataProvider({ children }: { children: ReactNode }) {
  // Render instantly (0 ms) from the last cached CMS payload, or the bundled verified data.
  const [data, setData] = useState<SiteData>(() => merge(readCache() || fallbackData));
  const [live, setLive] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const fresh = await api<SiteData>('/api/bootstrap', { timeoutMs: 60000 });
      const merged = merge(fresh);
      setData(merged);
      setLive(true);
      try { localStorage.setItem(CACHE_KEY, JSON.stringify(fresh)); } catch { /* quota */ }
    } catch {
      /* API asleep or offline - keep showing bundled data */
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  return <SiteDataContext.Provider value={{ data, live, refresh }}>{children}</SiteDataContext.Provider>;
}

export const useSiteData = () => useContext(SiteDataContext);
export const useSettings = () => useContext(SiteDataContext).data.settings;
