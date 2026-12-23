import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { DEFAULT_PORTFOLIO_DATA } from '@/data/defaultPortfolio';
import { PortfolioContext } from '@/context/usePortfolio';
import {
  fetchPublicPortfolio,
  subscribePortfolioUpdates,
} from '@/lib/portfolioService';
import { isSupabaseConfigured, supabaseConfigError } from '@/lib/supabase';
import type { PortfolioData } from '@/types/portfolio';

const FOCUS_SYNC_THROTTLE_MS = 1500;

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PortfolioData>(DEFAULT_PORTFOLIO_DATA);
  const [isLoading, setIsLoading] = useState<boolean>(isSupabaseConfigured);
  const [error, setError] = useState<string | null>(supabaseConfigError);
  const lastSyncRef = useRef<number>(0);

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setData(DEFAULT_PORTFOLIO_DATA);
      setError(supabaseConfigError);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const result = await fetchPublicPortfolio();
      lastSyncRef.current = Date.now();
      setData(result);
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to fetch portfolio content from Supabase.',
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    let active = true;

    const silentSync = (force = false) => {
      const now = Date.now();
      if (!force && now - lastSyncRef.current < FOCUS_SYNC_THROTTLE_MS) {
        return;
      }
      lastSyncRef.current = now;
      void fetchPublicPortfolio()
        .then((result) => {
          if (active) {
            setData(result);
            setError(null);
            setIsLoading(false);
          }
        })
        .catch((err) => {
          if (active) {
            setError(
              err instanceof Error
                ? err.message
                : 'Unable to fetch portfolio content from Supabase.',
            );
            setIsLoading(false);
          }
        });
    };

    silentSync(true);

    // Synchronize immediately when changes are saved in another tab (e.g., Admin Dashboard)
    const unsubscribe = subscribePortfolioUpdates(() => silentSync(true));

    // Synchronize when returning to a tab or separate/incognito window
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        silentSync(false);
      }
    };
    const handleFocus = () => silentSync(false);

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', handleFocus);

    return () => {
      active = false;
      unsubscribe();
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  return (
    <PortfolioContext.Provider value={{ data, isLoading, error, refresh }}>
      {children}
    </PortfolioContext.Provider>
  );
}
