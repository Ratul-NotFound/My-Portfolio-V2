'use client';
import { createContext, useContext } from 'react';

const PortfolioDataContext = createContext(null);

export function PortfolioDataProvider({ value, children }) {
  return (
    <PortfolioDataContext.Provider value={value}>
      {children}
    </PortfolioDataContext.Provider>
  );
}

export function useSyncedPortfolioData() {
  return useContext(PortfolioDataContext);
}
