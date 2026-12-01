import { useMemo, useState } from 'react';
import {
  Calculator,
  CheckCircle2,
  Plus,
  RotateCcw,
  Terminal,
  Trash2,
  Zap,
} from 'lucide-react';
import type { Exercise, LabScenario, UserState } from '../types/ccna';
import {
  allocateVlsm,
  calculateSubnet,
  expandIpv6,
  shortenIpv6,
  type VlsmRequirement,
} from '../utils/subnetting';
import { IosTerminal } from './IosTerminal';

interface PracticeHubViewProps {
  userState: UserState;
  labs: LabScenario[];
  exercises: Exercise[];
  onStartErrorReview: () => void;
  onStartDailyChallenge: () => void;
  onLabCompleted: (labId: string) => void;
}

export function PracticeHubView({
  userState,
  labs,
  exercises,
  onStartErrorReview,
  onStartDailyChallenge,
  onLabCompleted,
}: PracticeHubViewProps) {
  const [tab, setTab] = useState<'cli' | 'subnet' | 'review'>('cli');

  // CLI Lab selector
  const [activeLabId, setActiveLabId] = useState<string>(labs[0]?.id ?? '');
  const activeLab = labs.find((l) => l.id === activeLabId) ?? labs[0];

  // Subnet & VLSM Calculator state
  const [cidrInput, setCidrInput] = useState('192.168.10.75/26');
  const [vlsmBase, setVlsmBase] = useState('192.168.50.0/24');
  const [vlsmRows, setVlsmRows] = useState<VlsmRequirement[]>([
    { name: 'Ventas', hosts: 50 },
    { name: 'Ingeniería', hosts: 24 },
    { name: 'Enlace WAN', hosts: 2 },
  ]);
  const [ipv6Input, setIpv6Input] = useState('2001:0db8:0000:0000:0000:0000:0042:0001');

  const subnetResult = useMemo(() => calculateSubnet(cidrInput), [cidrInput]);
  const vlsmResult = useMemo(
    () => allocateVlsm(vlsmBase, vlsmRows),
    [vlsmBase, vlsmRows]
  );
  const ipv6Short = useMemo(() => shortenIpv6(ipv6Input), [ipv6Input]);
  const ipv6Full = useMemo(() => expandIpv6(ipv6Input), [ipv6Input]);

  const reviewItems = Object.values(userState.reviewQueue);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Centro de Práctica y Laboratorios
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Entrena en la terminal Cisco IOS, domina Subnetting/VLSM e IPv6 y limpia tu cola de repaso espaciado.
          </p>
        </div>

        {/* Clean segmented control tabs */}
        <div
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 self-start"
          role="tablist"
          aria-label="Herramientas de práctica CCNA"
        >
          {[
            { id: 'cli' as const, label: 'Terminal IOS', icon: Terminal },
            { id: 'subnet' as const, label: 'Subnetting & VLSM', icon: Calculator },
            { id: 'review' as const, label: `Repaso (${reviewItems.length})`, icon: RotateCcw },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: CISCO IOS LABS */}
      {tab === 'cli' && activeLab && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-2.5">
            <h2 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
              Escenarios de Laboratorio ({labs.length})
            </h2>
            {labs.map((lab) => {
              const selected = lab.id === activeLab.id;
              const solved = userState.completedLabs.includes(lab.id);
              return (
                <button
                  key={lab.id}
                  type="button"
                  onClick={() => setActiveLabId(lab.id)}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-colors ${
                    selected
                      ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      Nivel {lab.worldId} · {lab.difficulty}
                    </span>
                    {solved && (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Superado
                      </span>
                    )}
                  </div>
                  <div className="font-bold text-sm text-slate-900 dark:text-white mt-1">
                    {lab.title}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8">
            <IosTerminal
              lab={activeLab}
              onAllObjectivesComplete={(id) => onLabCompleted(id)}
            />
          </div>
        </div>
      )}

      {/* TAB 2: SUBNETTING, VLSM & IPV6 CALCULATOR */}
      {tab === 'subnet' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* IPv4 CIDR Calculator */}
          <section className="lg:col-span-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Calculadora de Subnetting IPv4
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Introduce cualquier IP con prefijo CIDR para verificar red, broadcast, máscara, wildcard y hosts útiles.
              </p>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="calc-cidr-input"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Dirección IPv4 / CIDR
              </label>
              <input
                id="calc-cidr-input"
                type="text"
                value={cidrInput}
                onChange={(e) => setCidrInput(e.target.value)}
                placeholder="Ej. 192.168.10.75/26"
                className="w-full px-4 py-2.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
              />
            </div>

            {subnetResult ? (
              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  { label: 'ID de Red', val: `${subnetResult.network}/${subnetResult.prefix}` },
                  { label: 'Broadcast', val: subnetResult.broadcast },
                  { label: 'Primer Host', val: subnetResult.firstHost },
                  { label: 'Último Host', val: subnetResult.lastHost },
                  { label: 'Máscara Decimal', val: subnetResult.mask },
                  { label: 'Wildcard (ACLs/OSPF)', val: subnetResult.wildcard },
                  { label: 'Hosts Utilizables', val: subnetResult.usableHosts.toLocaleString('es-ES') },
                  {
                    label: 'Tipo / Clase',
                    val: `Clase ${subnetResult.ipClass} · ${subnetResult.isPrivate ? 'Privada' : 'Pública'}`,
                  },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3"
                  >
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {row.label}
                    </div>
                    <div className="font-mono font-bold text-slate-900 dark:text-white tabular-nums mt-0.5 break-all">
                      {row.val}
                    </div>
                  </div>
                ))}
                <div className="col-span-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Máscara en Binario · Salto de bloque: {subnetResult.blockSize}
                  </div>
                  <div className="font-mono text-xs sm:text-sm text-blue-700 dark:text-blue-300 mt-1 break-all">
                    {subnetResult.binaryMask}
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-4 text-sm text-rose-800 dark:text-rose-200">
                Formato inválido. Usa una dirección IPv4 seguida de /0 a /32 (ejemplo: 10.20.30.40/25).
              </div>
            )}

            {/* IPv6 Shortener / Expander */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Compresor y Expansor IPv6
              </h3>
              <input
                type="text"
                aria-label="Dirección IPv6 a acortar o expandir"
                value={ipv6Input}
                onChange={(e) => setIpv6Input(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
              />
              {ipv6Short && ipv6Full ? (
                <div className="grid grid-cols-1 gap-2 font-mono text-xs">
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <span className="text-slate-500">Acortada: </span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-300">
                      {ipv6Short}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 break-all">
                    <span className="text-slate-500">Expandida: </span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {ipv6Full}
                    </span>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-rose-600 dark:text-rose-400">
                  Dirección IPv6 no válida.
                </p>
              )}
            </div>
          </section>

          {/* VLSM Designer */}
          <section className="lg:col-span-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Diseñador VLSM (Subredes de Longitud Variable)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Ordena automáticamente los requisitos de mayor a menor y calcula bloques sin solapamiento.
              </p>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="vlsm-base-input"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Bloque de Red Base
              </label>
              <input
                id="vlsm-base-input"
                type="text"
                value={vlsmBase}
                onChange={(e) => setVlsmBase(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="space-y-2">
              {vlsmRows.map((row, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    aria-label={`Nombre de subred ${idx + 1}`}
                    value={row.name}
                    onChange={(e) => {
                      const next = [...vlsmRows];
                      next[idx] = { ...next[idx], name: e.target.value };
                      setVlsmRows(next);
                    }}
                    placeholder="Nombre"
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                  />
                  <input
                    type="number"
                    min={1}
                    max={65534}
                    aria-label={`Hosts requeridos para ${row.name}`}
                    value={row.hosts}
                    onChange={(e) => {
                      const next = [...vlsmRows];
                      next[idx] = { ...next[idx], hosts: Math.max(1, Number(e.target.value) || 1) };
                      setVlsmRows(next);
                    }}
                    className="w-24 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    aria-label={`Eliminar subred ${row.name}`}
                    onClick={() => setVlsmRows(vlsmRows.filter((_, i) => i !== idx))}
                    className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setVlsmRows([...vlsmRows, { name: `VLAN ${vlsmRows.length + 1}`, hosts: 10 }])
                }
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline pt-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Añadir subred
              </button>
            </div>

            {vlsmResult.error && (
              <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-3 text-xs text-rose-800 dark:text-rose-200">
                {vlsmResult.error}
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2 pr-3 font-semibold">Subred</th>
                    <th className="py-2 pr-3 font-semibold">Red / Prefijo</th>
                    <th className="py-2 pr-3 font-semibold">Rango útil</th>
                    <th className="py-2 font-semibold text-right">Útiles</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono tabular-nums">
                  {vlsmResult.allocations.map((alloc) => (
                    <tr key={`${alloc.name}-${alloc.network}`}>
                      <td className="py-2.5 pr-3 font-sans font-semibold text-slate-900 dark:text-white">
                        {alloc.name} ({alloc.requestedHosts})
                      </td>
                      <td className="py-2.5 pr-3 text-blue-700 dark:text-blue-300 font-semibold">
                        {alloc.network}/{alloc.prefix}
                      </td>
                      <td className="py-2.5 pr-3 text-slate-600 dark:text-slate-300">
                        {alloc.firstHost} – {alloc.lastHost}
                      </td>
                      <td className="py-2.5 text-right text-emerald-700 dark:text-emerald-300 font-semibold">
                        {alloc.usableHosts}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: SPACED REPETITION & DAILY CHALLENGE */}
      {tab === 'review' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Cola de Repaso Espaciado
              </h2>
              <span className="text-xs font-mono font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                {reviewItems.length} ejercicios
              </span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Cada ejercicio que fallas se programa automáticamente aquí. Aciértalo dos veces en repasos sucesivos para dominarlo y recuperar +1 energía.
            </p>

            {reviewItems.length > 0 ? (
              <>
                <ul className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                  {reviewItems.slice(0, 6).map((item) => {
                    const ex = exercises.find((e) => e.id === item.exerciseId);
                    return (
                      <li key={item.exerciseId} className="py-2.5 flex items-center justify-between gap-3">
                        <span className="text-slate-800 dark:text-slate-200 line-clamp-1">
                          {ex?.prompt ?? item.exerciseId}
                        </span>
                        <span className="text-xs font-mono text-slate-500 shrink-0 tabular-nums">
                          N{item.worldId} · {item.wrongCount} fallos
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <button
                  type="button"
                  onClick={onStartErrorReview}
                  className="btn-tactile w-full py-3 px-5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm border-b-4 border-b-rose-800"
                >
                  Iniciar sesión de repaso (+1 energía al terminar)
                </button>
              </>
            ) : (
              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-4 text-sm text-emerald-800 dark:text-emerald-200">
                ¡Excelente! No tienes errores acumulados en tu cola de repaso.
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Reto Diario Mixto 200-301
                </h2>
                <Zap className="w-5 h-5 text-amber-500" />
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Resuelve 4 preguntas seleccionadas al azar entre los 9 niveles (OSI, Subnetting, VLANs, OSPF, WLAN, Seguridad y SDN) para poner a prueba tu memoria activa.
              </p>
            </div>
            <button
              type="button"
              onClick={onStartDailyChallenge}
              className="btn-tactile w-full py-3 px-5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm border-b-4 border-b-amber-700"
            >
              Lanzar Reto Diario (+45 XP)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
