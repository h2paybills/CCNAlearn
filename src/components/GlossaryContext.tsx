import { createContext, useContext } from 'react';
import type { GlossaryEntry } from '../types/ccna';

interface GlossaryContextValue {
  entries: GlossaryEntry[];
  onOpenTermInGlossary: (termino: string) => void;
}

const GlossaryContext = createContext<GlossaryContextValue>({
  entries: [],
  onOpenTermInGlossary: () => {},
});

export function GlossaryProvider({
  entries,
  onOpenTermInGlossary,
  children,
}: {
  entries: GlossaryEntry[];
  onOpenTermInGlossary: (termino: string) => void;
  children: React.ReactNode;
}) {
  return (
    <GlossaryContext.Provider value={{ entries, onOpenTermInGlossary }}>
      {children}
    </GlossaryContext.Provider>
  );
}

export function useGlossary() {
  return useContext(GlossaryContext);
}
