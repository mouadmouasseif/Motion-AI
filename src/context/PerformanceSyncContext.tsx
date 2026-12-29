import React, { createContext, useCallback, useContext, useState } from 'react';

interface PerformanceSyncContextValue {
  isSynced: boolean;
  setSynced: (next: boolean) => void;
  toggleSync: () => void;
}

const PerformanceSyncContext = createContext<PerformanceSyncContextValue>({
  isSynced: false,
  setSynced: () => {},
  toggleSync: () => {},
});

export const PerformanceSyncProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isSynced, setIsSynced] = useState(false);

  const toggleSync = useCallback(() => {
    setIsSynced((prev) => !prev);
  }, []);

  return (
    <PerformanceSyncContext.Provider
      value={{
        isSynced,
        setSynced: setIsSynced,
        toggleSync,
      }}
    >
      {children}
    </PerformanceSyncContext.Provider>
  );
};

export function usePerformanceSync(): PerformanceSyncContextValue {
  return useContext(PerformanceSyncContext);
}
