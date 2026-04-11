import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

export type SummaryState = {
  responseId: string | null;
  summaryMarkdown: string | null;
  suggestProviders: boolean;
  providerNote: string | null;
};

const defaultState: SummaryState = {
  responseId: null,
  summaryMarkdown: null,
  suggestProviders: false,
  providerNote: null,
};

type SummaryContextValue = {
  summary: SummaryState;
  setSummary: (patch: Partial<SummaryState>) => void;
  reset: () => void;
};

const SummaryContext = createContext<SummaryContextValue | null>(null);

export function SummaryProvider({ children }: { children: React.ReactNode }) {
  const [summary, setSummaryState] = useState<SummaryState>(defaultState);

  const setSummary = useCallback((patch: Partial<SummaryState>) => {
    setSummaryState((prev) => ({ ...prev, ...patch }));
  }, []);

  const reset = useCallback(() => setSummaryState(defaultState), []);

  const value = useMemo(
    () => ({ summary, setSummary, reset }),
    [summary, setSummary, reset]
  );

  return <SummaryContext.Provider value={value}>{children}</SummaryContext.Provider>;
}

export function useSummary() {
  const ctx = useContext(SummaryContext);
  if (!ctx) {
    throw new Error('useSummary must be used within SummaryProvider');
  }
  return ctx;
}
