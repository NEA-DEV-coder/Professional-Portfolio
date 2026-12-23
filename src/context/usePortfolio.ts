import { createContext, useContext } from 'react';
import { DEFAULT_PORTFOLIO_DATA } from '@/data/defaultPortfolio';
import type { PortfolioData } from '@/types/portfolio';

export interface PortfolioContextValue {
  data: PortfolioData;
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export const PortfolioContext = createContext<PortfolioContextValue>({
  data: DEFAULT_PORTFOLIO_DATA,
  isLoading: false,
  error: null,
  refresh: async () => {},
});

export function usePortfolio() {
  return useContext(PortfolioContext);
}
