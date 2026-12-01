import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDownAZ, BookOpen, Search, X } from 'lucide-react';
import type { GlossaryEntry } from '../types/ccna';
import { formatGlossarySummary } from '../utils/glossaryMatcher';

interface GlossaryViewProps {
  entries: GlossaryEntry[];
  highlightedTerm: string | null;
  onClearHighlight: () => void;
}

export function GlossaryView({
  entries,
  highlightedTerm,
  onClearHighlight,
}: GlossaryViewProps) {
  const [query, setQuery] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<number | 'all'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortMode, setSortMode] = useState<'az' | 'za' | 'level'>('az');
  const [selectedLetter, setSelectedLetter] = useState<string>('all');
  const highlightedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (highlightedTerm) {
      setQuery('');
      setSelectedLevel('all');
      setSelectedCategory('all');
      setSelectedLetter('all');
      setTimeout(() => {
        highlightedRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 80);
    }
  }, [highlightedTerm]);

  const categories = useMemo(() => {
    const set = new Set(entries.map((e) => e.categoria));
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'es'));
  }, [entries]);

  const letters = useMemo(() => {
    const set = new Set(entries.map((e) => e.termino.charAt(0).toUpperCase()));
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'es'));
  }, [entries]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries
      .filter((item) => {
        if (selectedLevel !== 'all' && item.nivel !== selectedLevel) return false;
        if (selectedCategory !== 'all' && item.categoria !== selectedCategory) return false;
        if (
          selectedLetter !== 'all' &&
          item.termino.charAt(0).toUpperCase() !== selectedLetter
        ) {
          return false;
        }
        if (!q) return true;
        return (
          item.termino.toLowerCase().includes(q) ||
          item.definicion.toLowerCase().includes(q) ||
          item.uso.toLowerCase().includes(q) ||
          item.sinonimos.some((s) => s.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (sortMode === 'az') return a.termino.localeCompare(b.termino, 'es');
        if (sortMode === 'za') return b.termino.localeCompare(a.termino, 'es');
        return a.nivel - b.nivel || a.termino.localeCompare(b.termino, 'es');
      });
  }, [entries, query, selectedLevel, selectedCategory, selectedLetter, sortMode]);

  const activeHighlightEntry = useMemo(
    () =>
      highlightedTerm
        ? entries.find((e) => e.termino.toLowerCase() === highlightedTerm.toLowerCase()) ?? null
        : null,
    [entries, highlightedTerm]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-blue-700 dark:text-blue-300 flex items-center gap-2">
            <BookOpen className="w-4 h-4" />
            <span>Diccionario técnico CCNA 200-301 v1.1</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{entries.length} términos</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            Glosario Interactivo de Redes
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
            Consulta al instante cualquier concepto de los 9 niveles. En las lecciones, toca o pasa el cursor sobre las palabras con subrayado punteado para ver su definición rápida.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 self-start">
          {([
            { id: 'az' as const, label: 'A–Z' },
            { id: 'za' as const, label: 'Z–A' },
            { id: 'level' as const, label: 'Por nivel' },
          ]).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSortMode(opt.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1 ${
                sortMode === opt.id
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {opt.id === 'az' && <ArrowDownAZ className="w-3.5 h-3.5" />}
              <span>{opt.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Focused term callout when coming from "Ver más" tooltip */}
      {activeHighlightEntry && (
        <section
          ref={highlightedRef}
          className="rounded-2xl bg-blue-50 dark:bg-blue-950/50 border-2 border-blue-400 dark:border-blue-600 p-5 sm:p-6 space-y-2.5 animate-pop-in"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-xs font-semibold text-blue-700 dark:text-blue-300">
                Término seleccionado desde lección · Nivel {activeHighlightEntry.nivel} · {activeHighlightEntry.categoria}
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                {activeHighlightEntry.termino}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClearHighlight}
              aria-label="Cerrar destacado"
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-blue-100 dark:hover:bg-blue-900/60"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-sm sm:text-base text-slate-800 dark:text-slate-100 leading-relaxed">
            {formatGlossarySummary(activeHighlightEntry)}
          </p>
          {activeHighlightEntry.sinonimos.length > 0 && (
            <div className="text-xs text-slate-600 dark:text-slate-300">
              <span className="font-semibold">También aparece como: </span>
              {activeHighlightEntry.sinonimos.join(' · ')}
            </div>
          )}
        </section>
      )}

      {/* Search & Filters */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <label htmlFor="glossary-search" className="sr-only">
              Buscar término en el glosario
            </label>
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="glossary-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar OSPF, VLAN, subnetting, CAPWAP, 802.1X..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="glossary-level-select" className="sr-only">
              Filtrar por nivel CCNA
            </label>
            <select
              id="glossary-level-select"
              value={selectedLevel === 'all' ? 'all' : String(selectedLevel)}
              onChange={(e) =>
                setSelectedLevel(e.target.value === 'all' ? 'all' : Number(e.target.value))
              }
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
            >
              <option value="all">Todos los niveles (1–9)</option>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((lvl) => (
                <option key={lvl} value={lvl}>
                  Nivel {lvl}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="glossary-category-select" className="sr-only">
              Filtrar por categoría
            </label>
            <select
              id="glossary-category-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
            >
              <option value="all">Todas las categorías</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Alphabet Quick Filter */}
        <div className="flex flex-wrap items-center gap-1 pt-1">
          <button
            type="button"
            onClick={() => setSelectedLetter('all')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
              selectedLetter === 'all'
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Todos
          </button>
          {letters.map((letter) => (
            <button
              key={letter}
              type="button"
              onClick={() => setSelectedLetter((prev) => (prev === letter ? 'all' : letter))}
              className={`w-7 h-7 rounded-lg text-xs font-mono font-bold transition-colors ${
                selectedLetter === letter
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {letter}
            </button>
          ))}
        </div>
      </section>

      {/* Result Count */}
      <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
        <span className="tabular-nums">
          Mostrando {filtered.length} de {entries.length} términos
        </span>
        {(query || selectedLevel !== 'all' || selectedCategory !== 'all' || selectedLetter !== 'all') && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedLevel('all');
              setSelectedCategory('all');
              setSelectedLetter('all');
            }}
            className="text-blue-600 dark:text-blue-400 font-semibold hover:underline"
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {/* Terms Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center space-y-2">
          <p className="text-base font-bold text-slate-900 dark:text-white">
            No encontramos términos con esos filtros
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Prueba otra palabra clave o restablece el filtro de nivel y categoría.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => {
            const isHighlighted =
              highlightedTerm?.toLowerCase() === item.termino.toLowerCase();
            return (
              <article
                key={item.termino}
                className={`rounded-2xl p-5 border transition-colors flex flex-col justify-between gap-3 ${
                  isHighlighted
                    ? 'bg-blue-50/70 dark:bg-blue-950/40 border-blue-500'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-blue-700 dark:text-blue-300 whitespace-nowrap">
                      Nivel {item.nivel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{item.categoria}</span>
                  </div>

                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {item.termino}
                  </h3>

                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {formatGlossarySummary(item)}
                  </p>
                </div>

                {item.sinonimos.length > 0 && (
                  <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold">Sinónimos: </span>
                    {item.sinonimos.join(' · ')}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
