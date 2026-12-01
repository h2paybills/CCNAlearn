import { useState } from 'react';
import {
  Award,
  Check,
  Coins,
  Flame,
  Heart,
  Lock,
  Play,
  RotateCcw,
  Star,
  Trophy,
  Zap,
} from 'lucide-react';
import type { LessonNode, MissionDef, UserState, WorldDefinition } from '../types/ccna';
import {
  getLeaderboard,
  getMissionProgress,
  getTodayIso,
  getUserRank,
  isLessonUnlocked,
} from '../utils/gamificationEngine';
import { WORLD_ACCENTS } from '../utils/worldTheme';
import { NetworkGlyph } from './NetworkIcons';
import gamificationJson from '../data/gamification.json';

const MISSIONS = gamificationJson.weeklyMissions as MissionDef[];

interface WorldMapViewProps {
  worlds: WorldDefinition[];
  userState: UserState;
  selectedWorldId: number;
  onSelectWorld: (worldId: number) => void;
  onStartLesson: (lesson: LessonNode) => void;
  onStartDailyChallenge: () => void;
  onStartErrorReview: () => void;
  onClaimMission: (mission: MissionDef) => void;
  onGoToProfile: () => void;
  onToggleFreeStudy: () => void;
}

export function WorldMapView({
  worlds,
  userState,
  selectedWorldId,
  onSelectWorld,
  onStartLesson,
  onStartDailyChallenge,
  onStartErrorReview,
  onClaimMission,
  onGoToProfile,
  onToggleFreeStudy,
}: WorldMapViewProps) {
  const [showSyllabus, setShowSyllabus] = useState(false);

  const activeWorld = worlds.find((w) => w.id === selectedWorldId) ?? worlds[0];
  const palette = WORLD_ACCENTS[activeWorld.accent];
  const rank = getUserRank(userState.xp);
  const leaderboard = getLeaderboard(userState).slice(0, 4);
  const reviewCount = Object.keys(userState.reviewQueue).length;
  const dailyDone = userState.dailyChallengeCompletedDate === getTodayIso();

  const worldCompletedLessons = activeWorld.lessons.filter(
    (l) => userState.lessons[l.id]?.completed
  ).length;
  const worldProgressPct = Math.round(
    (worldCompletedLessons / activeWorld.lessons.length) * 100
  );

  // Serpentine horizontal offset classes for visual Duolingo path rhythm
  const nodeOffsets = [
    'sm:translate-x-0',
    'sm:translate-x-10',
    'sm:translate-x-16',
    'sm:translate-x-8',
    'sm:-translate-x-8',
    'sm:-translate-x-14',
    'sm:translate-x-0',
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Compact Stats Strip (clean unboxed metrics separated by hairline dividers) */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
            <Flame className="w-4 h-4 text-amber-500" />
            <span className="tabular-nums">
              {userState.streak} {userState.streak === 1 ? 'día' : 'días'}
            </span>
            <span className="text-slate-400 font-normal">·</span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Racha
            </span>
          </div>
          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
            <Zap className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span className="tabular-nums">{userState.xp} XP</span>
            <span className="text-slate-400 font-normal">·</span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Nivel {rank.level} ({rank.title})
            </span>
          </div>
          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
            <Coins className="w-4 h-4 text-amber-500" />
            <span className="tabular-nums">{userState.coins} monedas</span>
          </div>
          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
            <Heart className="w-4 h-4 text-rose-500" />
            <span className="tabular-nums">
              {userState.settings.unlimitedEnergy
                ? 'Infinita'
                : `${userState.energy}/${userState.maxEnergy}`}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleFreeStudy}
          className="text-xs font-semibold text-blue-700 dark:text-blue-300 hover:underline whitespace-nowrap shrink-0"
        >
          {userState.settings.freeStudyMode
            ? 'Modo libre activo (9 mundos abiertos)'
            : 'Desbloquear los 9 mundos'}
        </button>
      </div>

      {/* 9-World Selector Tabs (all 9 visible at once on xl desktop, smooth horizontal scroll on smaller screens) */}
      <div
        className="flex xl:grid xl:grid-cols-9 items-stretch gap-2 overflow-x-auto xl:overflow-visible pb-2 xl:pb-0"
        role="tablist"
        aria-label="Seleccionar mundo CCNA del 1 al 9"
      >
        {worlds.map((world) => {
          const isSelected = world.id === activeWorld.id;
          const wPalette = WORLD_ACCENTS[world.accent];
          const doneCount = world.lessons.filter(
            (l) => userState.lessons[l.id]?.completed
          ).length;
          const unlocked = isLessonUnlocked(userState, world, 0, worlds);
          const shortLabels: Record<number, string> = {
            1: 'Fundamentos',
            2: 'IPv4 / IPv6',
            3: 'VLAN / STP',
            4: 'Routing',
            5: 'WLAN',
            6: 'Servicios',
            7: 'Seguridad',
            8: 'HSRP / WAN',
            9: 'SDN / APIs',
          };

          return (
            <button
              key={world.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onSelectWorld(world.id)}
              className={`btn-tactile shrink-0 xl:shrink px-3 xl:px-2.5 py-2.5 min-h-[44px] rounded-xl border-2 flex items-center gap-2 text-left transition-colors min-w-0 ${
                isSelected
                  ? `${wPalette.border} ${wPalette.softBg} ${wPalette.text}`
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <span
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                  isSelected
                    ? `${wPalette.solidBg} text-white`
                    : unlocked
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                }`}
              >
                {unlocked ? (
                  <NetworkGlyph icon={world.icon} className="w-4 h-4" />
                ) : (
                  <Lock className="w-3.5 h-3.5" />
                )}
              </span>
              <div className="min-w-0">
                <div className="text-xs font-bold leading-tight truncate">
                  {world.code} · {shortLabels[world.id] ?? world.title.split(' ')[0]}
                </div>
                <div className="text-[11px] opacity-75 tabular-nums">
                  {doneCount}/{world.lessons.length}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main 2-Column Learning Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left/Center: Active World Banner + Serpentine Path */}
        <div className="lg:col-span-8 space-y-6">
          {/* World Banner */}
          <div
            className={`rounded-2xl bg-gradient-to-r ${palette.gradientBanner} text-white p-6 sm:p-7 shadow-sm`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1.5 min-w-0 max-w-xl">
                <div className="text-xs font-semibold text-white/85 flex items-center gap-2">
                  <span>Nivel {activeWorld.id} de 9</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeWorld.examDomain}</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  {activeWorld.title}
                </h1>
                <p className="text-sm text-white/90 leading-relaxed">
                  {activeWorld.subtitle}
                </p>
              </div>
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                <NetworkGlyph icon={activeWorld.icon} className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
              </div>
            </div>

            <div className="mt-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-white/90">
                <span>Progreso del mundo</span>
                <span className="tabular-nums">
                  {worldCompletedLessons}/{activeWorld.lessons.length} nodos ({worldProgressPct}%)
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-black/20 overflow-hidden">
                <div
                  className="h-full rounded-full bg-white transition-all duration-300"
                  style={{ width: `${worldProgressPct}%` }}
                />
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setShowSyllabus((v) => !v)}
                className="text-xs font-semibold text-white/95 hover:text-white underline underline-offset-4"
              >
                {showSyllabus ? 'Ocultar temario oficial' : 'Ver temario oficial del nivel'}
              </button>
              <span className="text-xs text-white/80">
                Cisco CCNA 200-301 v1.1
              </span>
            </div>

            {showSyllabus && (
              <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-white/95">
                {activeWorld.topics.map((t) => (
                  <li key={t} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Serpentine Duolingo-style Node Path */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
            <div className="flex flex-col items-center relative">
              {activeWorld.lessons.map((lesson, idx) => {
                const unlocked = isLessonUnlocked(userState, activeWorld, idx, worlds);
                const progress = userState.lessons[lesson.id];
                const completed = Boolean(progress?.completed);
                const prevCompleted =
                  idx > 0 && Boolean(userState.lessons[activeWorld.lessons[idx - 1].id]?.completed);
                const isNextActive =
                  unlocked &&
                  !completed &&
                  activeWorld.lessons
                    .slice(0, idx)
                    .every((prev) => userState.lessons[prev.id]?.completed);
                const offset = nodeOffsets[idx % nodeOffsets.length];

                return (
                  <div
                    key={lesson.id}
                    className={`w-full max-w-md flex flex-col items-center transition-transform ${offset}`}
                  >
                    {idx > 0 && (
                      <div
                        aria-hidden="true"
                        className={`h-5 w-0.5 rounded-full my-0.5 ${
                          prevCompleted
                            ? 'bg-emerald-400 dark:bg-emerald-600'
                            : 'bg-slate-200 dark:bg-slate-800'
                        }`}
                      />
                    )}
                    <button
                      type="button"
                      disabled={!unlocked}
                      onClick={() => onStartLesson(lesson)}
                      aria-label={`${lesson.title} — ${
                        completed
                          ? `Completada con ${progress?.stars ?? 0} estrellas`
                          : unlocked
                          ? 'Disponible para iniciar'
                          : 'Bloqueada'
                      }`}
                      className={`btn-tactile w-full text-left p-4 rounded-2xl border-2 flex items-center gap-4 transition-colors ${
                        isNextActive
                          ? `${palette.border} ${palette.softBg} ring-2 ring-offset-2 ring-blue-500/40 dark:ring-offset-slate-900`
                          : completed
                          ? 'border-emerald-300 dark:border-emerald-800/80 bg-emerald-50/50 dark:bg-emerald-950/25 hover:border-emerald-400'
                          : unlocked
                          ? 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-400 dark:hover:border-blue-600'
                          : 'border-slate-200/70 dark:border-slate-800/70 bg-slate-50 dark:bg-slate-950/60 opacity-65 cursor-not-allowed'
                      }`}
                    >
                      {/* Circular Tactile Node Icon */}
                      <div
                        className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border-b-4 font-display font-bold ${
                          completed
                            ? 'bg-emerald-600 border-b-emerald-800 text-white'
                            : unlocked
                            ? `${palette.solidBg} ${palette.solidBorderBottom} text-white`
                            : 'bg-slate-200 dark:bg-slate-800 border-b-slate-300 dark:border-b-slate-900 text-slate-500'
                        }`}
                      >
                        {!unlocked ? (
                          <Lock className="w-6 h-6" />
                        ) : lesson.isQuiz ? (
                          <Trophy className="w-6 h-6" />
                        ) : completed ? (
                          <Check className="w-6 h-6" />
                        ) : (
                          <Play className="w-6 h-6 fill-current" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                            {lesson.isQuiz
                              ? 'Quiz Final'
                              : `Lección ${lesson.order}`}
                            {' · '}
                            <span className="tabular-nums">{lesson.durationMin} min</span>
                            {' · '}
                            <span className="tabular-nums">+{lesson.xpReward} XP</span>
                          </span>
                          {completed && (
                            <div
                              className="flex items-center gap-0.5 text-amber-500 shrink-0"
                              aria-label={`${progress.stars} de 3 estrellas`}
                            >
                              {[1, 2, 3].map((s) => (
                                <Star
                                  key={s}
                                  className={`w-3.5 h-3.5 ${
                                    s <= (progress?.stars ?? 0)
                                      ? 'fill-amber-400 text-amber-500'
                                      : 'text-slate-300 dark:text-slate-700'
                                  }`}
                                />
                              ))}
                            </div>
                          )}
                        </div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-white truncate mt-0.5">
                          {lesson.title}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-1 mt-0.5">
                          {lesson.subtitle}
                        </p>
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Sidebar: Daily Challenge, Error Review, Weekly Missions & Mini League */}
        <aside className="lg:col-span-4 space-y-5">
          {/* Daily Challenge Card */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Reto Diario CCNA
              </h2>
              <span className="text-xs font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
                +45 XP · +25 monedas
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Mezcla rápida de 4 preguntas reales de distintos niveles para mantener tu racha activa y sumar energía.
            </p>
            <button
              type="button"
              onClick={onStartDailyChallenge}
              className={`btn-tactile w-full py-2.5 px-4 min-h-[44px] rounded-xl font-bold text-sm border-b-4 transition-colors ${
                dailyDone
                  ? 'bg-emerald-600 hover:bg-emerald-700 border-b-emerald-800 text-white'
                  : 'bg-amber-500 hover:bg-amber-600 border-b-amber-700 text-slate-950'
              }`}
            >
              {dailyDone ? 'Reto completado hoy · Repetir práctica' : 'Jugar Reto Diario'}
            </button>
          </div>

          {/* Spaced Repetition Error Vault */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-rose-500" />
                <span>Repaso de Errores</span>
              </h2>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                {reviewCount} pendientes
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {reviewCount > 0
                ? 'Refuerza los ejercicios que fallaste con repetición espaciada y recupera +1 energía.'
                : 'Sin errores pendientes por ahora. Cuando falles una pregunta se guardará automáticamente aquí.'}
            </p>
            <button
              type="button"
              disabled={reviewCount === 0}
              onClick={onStartErrorReview}
              className="btn-tactile w-full py-2.5 px-4 min-h-[44px] rounded-xl font-bold text-sm border-2 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-rose-400 disabled:opacity-45 transition-colors"
            >
              {reviewCount > 0 ? `Repasar ${reviewCount} ejercicios` : 'Cola despejada'}
            </button>
          </div>

          {/* Weekly Missions */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Misiones Semanales
              </h2>
              <Award className="w-4 h-4 text-violet-500" />
            </div>

            <div className="space-y-3.5">
              {MISSIONS.map((mission) => {
                const current = getMissionProgress(userState, mission);
                const pct = Math.min(100, Math.round((current / mission.target) * 100));
                const claimed = userState.claimedMissions.includes(mission.id);
                const ready = current >= mission.target && !claimed;

                return (
                  <div key={mission.id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {mission.title}
                      </span>
                      <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        {Math.min(current, mission.target)}/{mission.target}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          claimed
                            ? 'bg-emerald-500'
                            : ready
                            ? 'bg-amber-500'
                            : 'bg-blue-600 dark:bg-blue-400'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    {ready && (
                      <button
                        type="button"
                        onClick={() => onClaimMission(mission)}
                        className="mt-1 text-xs font-bold text-amber-700 dark:text-amber-300 hover:underline"
                      >
                        Reclamar +{mission.xpReward} XP y +{mission.coinReward} monedas
                      </button>
                    )}
                    {claimed && (
                      <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                        Recompensa reclamada
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Local League Mini Leaderboard */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Liga Local CCNA
              </h2>
              <button
                type="button"
                onClick={onGoToProfile}
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                Ver tabla completa
              </button>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {leaderboard.map((row, idx) => (
                <div
                  key={row.id}
                  className={`py-2.5 flex items-center justify-between gap-2 text-xs ${
                    row.isUser
                      ? 'font-bold text-blue-700 dark:text-blue-300'
                      : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-5 font-mono font-bold tabular-nums text-slate-400">
                      #{idx + 1}
                    </span>
                    <span className="truncate">
                      {row.name} {row.isUser ? '(Tú)' : ''}
                    </span>
                  </div>
                  <span className="font-mono font-semibold tabular-nums shrink-0">
                    {row.xp} XP
                  </span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
