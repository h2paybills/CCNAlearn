import { useMemo, useState } from 'react';
import {
  BookOpen,
  Cpu,
  GraduationCap,
  Heart,
  Info,
  Lightbulb,
  Search,
  Sparkles,
} from 'lucide-react';
import type { CatalogData, CatalogDevice } from '../types/ccna';
import { WORLD_ACCENTS } from '../utils/worldTheme';
import { CiscoHardwareVisual } from './CiscoHardwareVisual';
import { GlossaryText } from './GlossaryText';

interface CatalogViewProps {
  catalog: CatalogData;
  favoriteIds: string[];
  onToggleFavorite: (deviceId: string) => void;
}

const CATEGORIES: Array<'Todos' | CatalogDevice['categoria']> = [
  'Todos',
  'Router',
  'Switch',
  'Firewall',
  'Wireless',
  'Seguridad',
];

export function CatalogView({
  catalog,
  favoriteIds,
  onToggleFavorite,
}: CatalogViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'Todos' | CatalogDevice['categoria']>('Todos');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [showQuickConcepts, setShowQuickConcepts] = useState(true);

  const filteredDevices = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.equipos.filter((eq) => {
      if (category !== 'Todos' && eq.categoria !== category) return false;
      if (onlyFavorites && !favoriteIds.includes(eq.id)) return false;
      if (!q) return true;
      return (
        eq.nombre.toLowerCase().includes(q) ||
        eq.familia.toLowerCase().includes(q) ||
        eq.usoTipico.toLowerCase().includes(q) ||
        eq.nomenclatura.toLowerCase().includes(q) ||
        eq.enExamenCCNA.toLowerCase().includes(q)
      );
    });
  }, [catalog.equipos, query, category, onlyFavorites, favoriteIds]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-8">
      {/* Editorial Magazine Hero Header */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 text-white p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="text-xs font-semibold text-cyan-300 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <Cpu className="w-4 h-4 shrink-0" />
                <span>Revista Hardware CCNA</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="whitespace-nowrap">Equipos Cisco</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Catálogo Cisco para Futuros Ingenieros
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              Aprende a identificar routers ISR/ASR/Catalyst 8000, switches Catalyst, firewalls Firepower y equipos Wi-Fi leyendo su nomenclatura, puertos, uplinks SFP y LEDs frontales.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowQuickConcepts((v) => !v)}
            className="btn-tactile self-start lg:self-end px-4 py-2.5 min-h-[42px] rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs sm:text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors"
          >
            {showQuickConcepts ? 'Ocultar guía de conceptos rápidos' : 'Mostrar guía de conceptos rápidos'}
          </button>
        </div>

        {/* Official Orientation Disclaimer */}
        <div className="rounded-xl bg-white/10 border border-white/15 px-4 py-3 flex items-start gap-2.5 text-xs text-slate-200 leading-relaxed">
          <Info className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
          <span>{catalog.aviso}</span>
        </div>
      </section>

      {/* Quick Hardware Concepts Magazine Strip */}
      {showQuickConcepts && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <span>Conceptos Rápidos de Hardware y Nomenclatura</span>
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {catalog.conceptosRapidos.length} guías clave
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {catalog.conceptosRapidos.map((concept, idx) => (
              <article
                key={concept.id}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-2.5 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                    0{idx + 1}. Fundamento de hardware
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                    {concept.titulo}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    <GlossaryText text={concept.resumen} maxHighlights={4} />
                  </p>
                </div>
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    Pista visual:{' '}
                  </span>
                  {concept.pistaVisual}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Search & Category Filter Toolbar */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <label htmlFor="catalog-search" className="sr-only">
              Buscar equipo Cisco por modelo o familia
            </label>
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="catalog-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar Catalyst 9300, ISR, Firepower, WLC..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
              role="tablist"
              aria-label="Filtrar catálogo por categoría"
            >
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={category === cat}
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    category === cat
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <button
              type="button"
              aria-pressed={onlyFavorites}
              onClick={() => setOnlyFavorites((v) => !v)}
              className={`btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                onlyFavorites
                  ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-200'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-rose-400'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-current' : ''}`} />
              <span className="tabular-nums">Favoritos ({favoriteIds.length})</span>
            </button>
          </div>
        </div>
      </section>

      {/* Magazine Device Grid */}
      {filteredDevices.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center space-y-2">
          <p className="text-base font-bold text-slate-900 dark:text-white">
            {onlyFavorites
              ? 'Todavía no tienes equipos marcados como favoritos'
              : 'No se encontraron equipos con ese filtro'}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {onlyFavorites
              ? 'Pulsa el botón de corazón en cualquier ficha para guardarla aquí.'
              : 'Prueba con otro modelo o vuelve a la categoría Todos.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredDevices.map((device) => {
            const palette = WORLD_ACCENTS[device.accent];
            const isFav = favoriteIds.includes(device.id);

            return (
              <article
                key={device.id}
                className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col shadow-sm"
              >
                {/* Colorful Magazine Card Header Strip */}
                <div
                  className={`bg-gradient-to-r ${palette.gradientBanner} text-white px-6 py-4 flex items-start justify-between gap-3`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white/85 flex items-center gap-2">
                      <span>{device.categoria}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{device.familia}</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight mt-0.5">
                      {device.nombre}
                    </h3>
                  </div>

                  <button
                    type="button"
                    aria-pressed={isFav}
                    aria-label={
                      isFav
                        ? `Quitar ${device.nombre} de favoritos`
                        : `Guardar ${device.nombre} en favoritos`
                    }
                    onClick={() => onToggleFavorite(device.id)}
                    className={`p-2.5 rounded-xl border transition-colors shrink-0 ${
                      isFav
                        ? 'bg-white text-rose-600 border-white'
                        : 'bg-white/15 hover:bg-white/25 text-white border-white/25'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                  </button>
                </div>

                {/* Card Body */}
                <div className="p-6 space-y-5 flex-1 flex flex-col justify-between">
                  <div className="space-y-4">
                    <CiscoHardwareVisual type={device.visualType} name={device.nombre} />

                    <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      <GlossaryText text={device.usoTipico} maxHighlights={4} />
                    </p>

                    {/* How to Identify & Nomenclature */}
                    <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs leading-relaxed">
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white">
                          Cómo leer el modelo:{' '}
                        </span>
                        <span className="text-slate-600 dark:text-slate-300 font-mono">
                          {device.nomenclatura}
                        </span>
                      </div>
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white">
                          Pistas visuales y LEDs:{' '}
                        </span>
                        <span className="text-slate-600 dark:text-slate-300">
                          {device.pistasVisuales}
                        </span>
                      </div>
                    </div>

                    {/* Key Specs Grid */}
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                      {[
                        { label: 'Capa', val: device.capacidades.capa },
                        { label: 'Puertos', val: device.capacidades.puertos },
                        { label: 'PoE', val: device.capacidades.poe },
                        { label: 'Uplinks', val: device.capacidades.uplinks },
                        { label: 'Throughput orientativo', val: device.capacidades.throughput },
                      ].map((spec) => (
                        <div
                          key={spec.label}
                          className={`rounded-xl border border-slate-200/80 dark:border-slate-800 p-3 ${
                            spec.label === 'Throughput orientativo' ? 'sm:col-span-2' : ''
                          }`}
                        >
                          <dt className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                            {spec.label}
                          </dt>
                          <dd className="font-medium text-slate-900 dark:text-slate-100 mt-0.5">
                            {spec.val}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  {/* Magazine Callouts: Did You Know + CCNA Exam Connection */}
                  <div className="space-y-3 pt-2">
                    <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/70 p-4 space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-800 dark:text-amber-300">
                        <Lightbulb className="w-4 h-4" />
                        <span>¿Sabías que...?</span>
                      </div>
                      <p className="text-xs sm:text-sm text-amber-950 dark:text-amber-100 leading-relaxed">
                        {device.datoCurioso}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-blue-50 dark:bg-blue-950/35 border border-blue-200 dark:border-blue-800/70 p-4 space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-extrabold text-blue-800 dark:text-blue-300">
                        <GraduationCap className="w-4 h-4" />
                        <span>¿Dónde lo verías en un examen CCNA?</span>
                      </div>
                      <p className="text-xs sm:text-sm text-blue-950 dark:text-blue-100 leading-relaxed">
                        <GlossaryText text={device.enExamenCCNA} maxHighlights={4} />
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Subtle footer reminder */}
      <div className="flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400 pt-2">
        <Sparkles className="w-3.5 h-3.5" />
        <span>
          Puedes añadir más modelos Cisco fácilmente editando <code className="font-mono">src/data/catalogo.json</code>.
        </span>
      </div>
    </div>
  );
}
