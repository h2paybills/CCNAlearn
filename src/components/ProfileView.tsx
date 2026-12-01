import { Award, Coins, Flame, Settings, Shield, Snowflake, Trophy, Zap } from 'lucide-react';
import type { AchievementDef, UserState, WorldDefinition } from '../types/ccna';
import {
  addDaysIso,
  getLeaderboard,
  getTodayIso,
  getUserRank,
} from '../utils/gamificationEngine';
import { WORLD_ACCENTS } from '../utils/worldTheme';
import gamificationJson from '../data/gamification.json';

const ACHIEVEMENTS = gamificationJson.achievements as AchievementDef[];

interface ProfileViewProps {
  userState: UserState;
  worlds: WorldDefinition[];
  onBuyStreakFreeze: () => void;
  onRefillEnergy: () => void;
  onOpenSettings?: () => void;
}

export function ProfileView({
  userState,
  worlds,
  onBuyStreakFreeze,
  onRefillEnergy,
  onOpenSettings,
}: ProfileViewProps) {
  const rank = getUserRank(userState.xp);
  const leaderboard = getLeaderboard(userState);
  const todayIso = getTodayIso();

  // Build last 14 days calendar
  const last14Days = Array.from({ length: 14 }, (_, idx) => {
    const iso = addDaysIso(todayIso, idx - 13);
    const dayNum = iso.slice(8);
    const active = userState.activeDates.includes(iso);
    const frozen = userState.frozenDates.includes(iso);
    return { iso, dayNum, active, frozen, isToday: iso === todayIso };
  });

  const totalLessons = worlds.reduce((acc, w) => acc + w.lessons.length, 0);
  const completedLessons = Object.values(userState.lessons).filter((l) => l.completed).length;
  const totalStars = Object.values(userState.lessons).reduce((acc, l) => acc + (l.stars ?? 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-8">
      {/* Header Profile Banner */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <div className="text-xs font-semibold text-blue-700 dark:text-blue-300">
              Nivel {rank.level} · {rank.title}
            </div>
            {onOpenSettings && (
              <button
                type="button"
                onClick={onOpenSettings}
                className="md:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Ajustes</span>
              </button>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {userState.name}
          </h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600 dark:text-slate-400">
            <span className="tabular-nums">{completedLessons}/{totalLessons} lecciones</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{totalStars} estrellas</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{userState.completedLabs.length} laboratorios IOS</span>
          </div>
        </div>

        <div className="w-full lg:w-80 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
            <span className="tabular-nums">{userState.xp} XP totales</span>
            <span className="tabular-nums">
              {rank.nextMinXp ? `Siguiente nivel: ${rank.nextMinXp} XP` : 'Nivel máximo'}
            </span>
          </div>
          <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-blue-600 dark:bg-blue-500 transition-all duration-300"
              style={{ width: `${rank.progressPercent}%` }}
            />
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Streak Calendar & Store */}
        <section className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Flame className="w-5 h-5 text-amber-500" />
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    Calendario de Racha (14 días)
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    Actual: {userState.streak} {userState.streak === 1 ? 'día' : 'días'} · Récord: {userState.longestStreak} {userState.longestStreak === 1 ? 'día' : 'días'} · Congeladores: {userState.streakFreezes}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-sm font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                <Coins className="w-4 h-4" />
                <span>{userState.coins} monedas</span>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {last14Days.map((day) => (
                <div
                  key={day.iso}
                  title={day.iso}
                  className={`rounded-xl py-2.5 text-center border text-xs font-mono font-bold tabular-nums ${
                    day.active
                      ? 'bg-amber-500/15 border-amber-400 text-amber-800 dark:text-amber-200'
                      : day.frozen
                      ? 'bg-cyan-500/15 border-cyan-400 text-cyan-800 dark:text-cyan-200'
                      : day.isToday
                      ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-400 text-blue-700 dark:text-blue-300'
                      : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-400'
                  }`}
                >
                  <div>{day.dayNum}</div>
                  <div className="text-[10px] font-sans font-medium mt-0.5">
                    {day.active ? 'Activo' : day.frozen ? 'Hielo' : day.isToday ? 'Hoy' : '—'}
                  </div>
                </div>
              ))}
            </div>

            {/* Utility Shop */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Snowflake className="w-4 h-4 text-cyan-500" />
                    Congelador de racha
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Protege tu racha si faltas 1 día.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={userState.coins < 40}
                  onClick={onBuyStreakFreeze}
                  className="btn-tactile px-3 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white text-xs font-bold whitespace-nowrap shrink-0"
                >
                  40 monedas
                </button>
              </div>

              <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-rose-500" />
                    Recargar energía
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Restaura tus {userState.maxEnergy} cargas de red.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={userState.coins < 25 || userState.energy >= userState.maxEnergy}
                  onClick={onRefillEnergy}
                  className="btn-tactile px-3 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white text-xs font-bold whitespace-nowrap shrink-0"
                >
                  25 monedas
                </button>
              </div>
            </div>
          </div>

          {/* 9-World Mastery Breakdown */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Dominio por Nivel CCNA 200-301 v1.1
            </h2>
            <div className="space-y-3">
              {worlds.map((w) => {
                const done = w.lessons.filter((l) => userState.lessons[l.id]?.completed).length;
                const pct = Math.round((done / w.lessons.length) * 100);
                const palette = WORLD_ACCENTS[w.accent];
                return (
                  <div key={w.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {w.code}. {w.title}
                      </span>
                      <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        {done}/{w.lessons.length} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${palette.progressBar} transition-all duration-300`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right Column: Badges & Full Local League */}
        <section className="lg:col-span-5 space-y-6">
          {/* Achievements */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-violet-500" />
                <span>Logros ({userState.unlockedAchievements.length}/{ACHIEVEMENTS.length})</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ACHIEVEMENTS.map((ach) => {
                const unlocked = userState.unlockedAchievements.includes(ach.id);
                return (
                  <div
                    key={ach.id}
                    className={`rounded-xl p-3.5 border transition-colors ${
                      unlocked
                        ? 'bg-violet-50/70 dark:bg-violet-950/40 border-violet-300 dark:border-violet-800'
                        : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 opacity-60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Shield
                        className={`w-4 h-4 ${
                          unlocked ? 'text-violet-600 dark:text-violet-400' : 'text-slate-400'
                        }`}
                      />
                      <span className="text-[11px] font-mono font-bold text-violet-700 dark:text-violet-300 tabular-nums">
                        +{ach.xpBonus} XP
                      </span>
                    </div>
                    <div className="font-bold text-xs text-slate-900 dark:text-white mt-2">
                      {ach.title}
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-snug">
                      {ach.description}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Local League Ranking */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" />
                <span>Ranking Local de Liga</span>
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">Simulado offline</span>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {leaderboard.map((entry, idx) => (
                <div
                  key={entry.id}
                  className={`py-3 px-2.5 rounded-lg flex items-center justify-between gap-3 text-sm ${
                    entry.isUser
                      ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-900 dark:text-blue-100 font-bold'
                      : 'text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 font-mono font-bold text-slate-400 tabular-nums">
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate">
                        {entry.name} {entry.isUser ? '(Tú)' : ''}
                      </div>
                      <div className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                        {entry.role} · {entry.streak}d racha
                      </div>
                    </div>
                  </div>
                  <span className="font-mono font-bold tabular-nums shrink-0">
                    {entry.xp} XP
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
