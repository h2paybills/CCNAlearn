import { useState } from 'react';
import { ArrowRight, Check, Layers, ShieldCheck, Terminal } from 'lucide-react';
import { NetworkGlyph, TopologyDiagram } from './NetworkIcons';

interface OnboardingViewProps {
  onComplete: (payload: {
    name: string;
    dailyGoalMinutes: 5 | 10 | 20;
    startingLevel: 'principiante' | 'intermedio' | 'repaso';
  }) => void;
}

export function OnboardingView({ onComplete }: OnboardingViewProps) {
  const [name, setName] = useState('');
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState<5 | 10 | 20>(10);
  const [startingLevel, setStartingLevel] = useState<'principiante' | 'intermedio' | 'repaso'>('principiante');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onComplete({
      name: name.trim() || 'Estudiante CCNA',
      dailyGoalMinutes,
      startingLevel,
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        {/* Left Hero Column */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2.5 text-blue-700 dark:text-blue-400 font-bold text-base">
              <span className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                <NetworkGlyph icon="router" className="w-5 h-5" />
              </span>
              <span className="font-display text-xl tracking-tight text-slate-900 dark:text-white">
                PacketPath CCNA
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              Domina Cisco CCNA 200-301 v1.1 practicando cada día
            </h1>

            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              Aprende redes paso a paso en 9 mundos progresivos: desde OSI y Subnetting VLSM hasta OSPF, Seguridad Capa 2 y Automatización SDN. 100% gratuito, sin anuncios y guardado offline en tu navegador.
            </p>
          </div>

          <TopologyDiagram type="network-components" className="w-full h-48" />

          <div className="grid grid-cols-3 gap-4 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 font-bold text-sm">
                <Layers className="w-4 h-4" />
                <span className="tabular-nums">9 Mundos</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Temario 2025–2026 completo
              </p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                <Terminal className="w-4 h-4" />
                <span>CLI Realista</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Terminal Cisco IOS y VLSM
              </p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-violet-600 dark:text-violet-400 font-bold text-sm">
                <ShieldCheck className="w-4 h-4" />
                <span>Sin Trackers</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Offline-first en localStorage
              </p>
            </div>
          </div>
        </div>

        {/* Right Setup Form Card */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-sm"
        >
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                Configura tu ruta de estudio
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Personaliza tu perfil local. Podrás cambiar estos ajustes cuando quieras.
              </p>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="onboarding-name"
                className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Tu nombre o alias de ingeniero
              </label>
              <input
                id="onboarding-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Alex NetOps"
                maxLength={32}
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="space-y-2">
              <span className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                Meta diaria de estudio
              </span>
              <div className="grid grid-cols-3 gap-2.5">
                {([
                  { min: 5 as const, label: '5 min', sub: 'Constante' },
                  { min: 10 as const, label: '10 min', sub: 'Recomendado' },
                  { min: 20 as const, label: '20 min', sub: 'Intensivo' },
                ]).map((opt) => {
                  const active = dailyGoalMinutes === opt.min;
                  return (
                    <button
                      key={opt.min}
                      type="button"
                      onClick={() => setDailyGoalMinutes(opt.min)}
                      className={`btn-tactile px-3 py-3 rounded-xl border-2 text-center transition-colors ${
                        active
                          ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-200'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-blue-400'
                      }`}
                    >
                      <div className="font-bold text-sm tabular-nums">{opt.label}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{opt.sub}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                Experiencia actual en redes
              </span>
              <div className="space-y-2">
                {([
                  {
                    id: 'principiante' as const,
                    title: 'Desde cero (Nivel 1)',
                    desc: 'Empieza por hardware, topologías y modelos OSI/TCP-IP.',
                  },
                  {
                    id: 'intermedio' as const,
                    title: 'Conocimientos base',
                    desc: 'Refuerza subnetting, VLANs y enrutamiento práctico.',
                  },
                  {
                    id: 'repaso' as const,
                    title: 'Repaso examen 200-301 (desbloquear los 9 mundos)',
                    desc: 'Activa acceso libre a los 9 mundos y laboratorios CLI.',
                  },
                ]).map((lvl) => {
                  const active = startingLevel === lvl.id;
                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => setStartingLevel(lvl.id)}
                      className={`w-full text-left px-4 py-3 rounded-xl border-2 flex items-start justify-between gap-3 transition-colors ${
                        active
                          ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/60'
                          : 'border-slate-200 dark:border-slate-800 hover:border-blue-400'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-bold text-slate-900 dark:text-white">
                          {lvl.title}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-400">
                          {lvl.desc}
                        </div>
                      </div>
                      {active && <Check className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="btn-tactile w-full py-3.5 px-6 min-h-[52px] rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-base border-b-4 border-b-blue-800 flex items-center justify-center gap-2 transition-colors"
          >
            <span>Comenzar ruta CCNA</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
}
