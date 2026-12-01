import { ArrowRight, Award, Coins, Flame, RotateCcw, Star, Target, Zap } from 'lucide-react';
import type { AchievementDef } from '../types/ccna';
import { ConfettiBurst } from './ConfettiBurst';

export interface SessionSummary {
  title: string;
  accuracy: number;
  correctCount: number;
  totalCount: number;
  stars: number;
  earnedXp: number;
  earnedCoins: number;
  streak: number;
  newlyUnlocked: AchievementDef[];
  hasErrors: boolean;
}

interface ResultsViewProps {
  summary: SessionSummary;
  onContinue: () => void;
  onReviewErrors: () => void;
}

export function ResultsView({ summary, onContinue, onReviewErrors }: ResultsViewProps) {
  const passed = summary.accuracy >= 50;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950 flex items-center justify-center px-4 py-10">
      <ConfettiBurst active={passed} />

      <div className="max-w-xl w-full rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-7 sm:p-9 text-center space-y-6 shadow-sm animate-pop-in">
        {/* Stars */}
        <div className="flex items-center justify-center gap-3" aria-label={`${summary.stars} de 3 estrellas`}>
          {[1, 2, 3].map((s) => (
            <Star
              key={s}
              className={`w-11 h-11 transition-transform ${
                s <= summary.stars
                  ? 'fill-amber-400 text-amber-500 scale-110'
                  : 'text-slate-200 dark:text-slate-800'
              }`}
            />
          ))}
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            {summary.accuracy === 100
              ? 'Ronda impecable'
              : passed
              ? 'Lección completada'
              : 'Buen intento, sigue practicando'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {summary.title} · {summary.correctCount} de {summary.totalCount} respuestas correctas
          </p>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-3 gap-3 pt-2">
          <div className="rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/70 p-4 space-y-1">
            <Zap className="w-5 h-5 text-blue-600 dark:text-blue-400 mx-auto" />
            <div className="text-xl font-extrabold text-blue-800 dark:text-blue-200 tabular-nums">
              +{summary.earnedXp}
            </div>
            <div className="text-xs font-medium text-slate-600 dark:text-slate-400">XP ganado</div>
          </div>

          <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 p-4 space-y-1">
            <Coins className="w-5 h-5 text-amber-600 dark:text-amber-400 mx-auto" />
            <div className="text-xl font-extrabold text-amber-800 dark:text-amber-200 tabular-nums">
              +{summary.earnedCoins}
            </div>
            <div className="text-xs font-medium text-slate-600 dark:text-slate-400">Monedas</div>
          </div>

          <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 p-4 space-y-1">
            <Target className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mx-auto" />
            <div className="text-xl font-extrabold text-emerald-800 dark:text-emerald-200 tabular-nums">
              {summary.accuracy}%
            </div>
            <div className="text-xs font-medium text-slate-600 dark:text-slate-400">Precisión</div>
          </div>
        </div>

        {/* Streak update */}
        <div className="flex items-center justify-center gap-2 text-sm font-semibold text-amber-700 dark:text-amber-300">
          <Flame className="w-4 h-4 text-amber-500" />
          <span className="tabular-nums">
            Racha actual: {summary.streak}{' '}
            {summary.streak === 1 ? 'día consecutivo' : 'días consecutivos'}
          </span>
        </div>

        {/* Newly Unlocked Achievements */}
        {summary.newlyUnlocked.length > 0 && (
          <div className="rounded-2xl bg-violet-50 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800/70 p-4 text-left space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-violet-800 dark:text-violet-300">
              <Award className="w-4 h-4" />
              <span>Logros desbloqueados</span>
            </div>
            {summary.newlyUnlocked.map((ach) => (
              <div key={ach.id} className="flex items-center justify-between gap-2 text-sm">
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">{ach.title}</div>
                  <div className="text-xs text-slate-600 dark:text-slate-400">
                    {ach.description}
                  </div>
                </div>
                <span className="text-xs font-bold text-violet-700 dark:text-violet-300 tabular-nums shrink-0">
                  +{ach.xpBonus} XP
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          {summary.hasErrors && (
            <button
              type="button"
              onClick={onReviewErrors}
              className="btn-tactile flex-1 py-3.5 px-5 min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 font-bold text-sm text-slate-800 dark:text-slate-100 hover:border-rose-400 inline-flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Repasar errores</span>
            </button>
          )}
          <button
            type="button"
            onClick={onContinue}
            className="btn-tactile flex-1 py-3.5 px-6 min-h-[48px] rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm sm:text-base border-b-4 border-b-blue-800 inline-flex items-center justify-center gap-2"
          >
            <span>Continuar al mapa</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
