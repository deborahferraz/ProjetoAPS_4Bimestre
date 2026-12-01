import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const PendingScoreContext = createContext(null);

export function PendingScoreProvider({ children }) {
  const [pendingScore, setPendingScore] = useState(null);
  const clearPendingScore = useCallback(() => setPendingScore(null), []);
  const value = useMemo(
    () => ({ pendingScore, setPendingScore, clearPendingScore }),
    [pendingScore, clearPendingScore]
  );
  return <PendingScoreContext.Provider value={value}>{children}</PendingScoreContext.Provider>;
}

export function usePendingScore() {
  const ctx = useContext(PendingScoreContext);
  if (!ctx) throw new Error('usePendingScore deve ser usado dentro de PendingScoreProvider');
  return ctx;
}
