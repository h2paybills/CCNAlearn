import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookMarked,
  Compass,
  Cpu,
  Terminal,
  User,
} from 'lucide-react';
import worldsJson from './data/worlds.json';
import exercisesJson from './data/exercises.json';
import labsJson from './data/labs.json';
import glosarioJson from './data/glosario.json';
import catalogoJson from './data/catalogo.json';
import type {
  AppScreen,
  CatalogData,
  Exercise,
  GlossaryEntry,
  LabScenario,
  LessonNode,
  MissionDef,
  UserSettings,
  UserState,
  WorldDefinition,
} from './types/ccna';
import {
  applyDailyActivityStreak,
  claimMissionReward,
  completeLessonProgress,
  createInitialUserState,
  evaluateAchievements,
  getTodayIso,
  loadUserState,
  recordMistakeForReview,
  recordReviewSuccess,
  saveUserState,
} from './utils/gamificationEngine';
import { NetworkGlyph } from './components/NetworkIcons';
import { OnboardingView } from './components/OnboardingView';
import { WorldMapView } from './components/WorldMapView';
import {
  LessonPlayerView,
  type LessonCompletionPayload,
} from './components/LessonPlayerView';
import { ResultsView, type SessionSummary } from './components/ResultsView';
import { PracticeHubView } from './components/PracticeHubView';
import { ProfileView } from './components/ProfileView';
import { SettingsView } from './components/SettingsView';
import { GlossaryProvider } from './components/GlossaryContext';
import { GlossaryView } from './components/GlossaryView';
import { CatalogView } from './components/CatalogView';

const WORLDS = worldsJson as WorldDefinition[];
const EXERCISES = exercisesJson as Exercise[];
const LABS = labsJson as unknown as LabScenario[];
const GLOSSARY = glosarioJson as GlossaryEntry[];
const CATALOG = catalogoJson as unknown as CatalogData;

export default function App() {
  const [userState, setUserState] = useState<UserState>(() => {
    const loaded = loadUserState();
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1' && !loaded.onboarded) {
        return { ...loaded, onboarded: true };
      }
    }
    return loaded;
  });

  const [screen, setScreen] = useState<AppScreen>(() =>
    userState.onboarded ? 'map' : 'onboarding'
  );
  const [selectedWorldId, setSelectedWorldId] = useState<number>(1);
  const [activeSession, setActiveSession] = useState<{
    lesson: LessonNode;
    exercises: Exercise[];
    mode: 'lesson' | 'daily' | 'review';
  } | null>(null);
  const [lastSummary, setLastSummary] = useState<SessionSummary | null>(null);
  const [highlightedGlossaryTerm, setHighlightedGlossaryTerm] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Persist userState to localStorage
  useEffect(() => {
    saveUserState(userState);
  }, [userState]);

  // Sync Tailwind v4 .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (userState.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [userState.settings.theme]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  const exerciseMap = useMemo(
    () => new Map(EXERCISES.map((ex) => [ex.id, ex])),
    []
  );

  const handleCompleteOnboarding = (payload: {
    name: string;
    dailyGoalMinutes: 5 | 10 | 20;
    startingLevel: 'principiante' | 'intermedio' | 'repaso';
  }) => {
    setUserState((prev) => ({
      ...prev,
      onboarded: true,
      name: payload.name,
      startingLevel: payload.startingLevel,
      settings: {
        ...prev.settings,
        dailyGoalMinutes: payload.dailyGoalMinutes,
        freeStudyMode: payload.startingLevel === 'repaso',
      },
    }));
    setScreen('map');
  };

  const handleStartLesson = (lesson: LessonNode) => {
    const resolved = lesson.exerciseIds
      .map((id) => exerciseMap.get(id))
      .filter((e): e is Exercise => Boolean(e));
    if (resolved.length === 0) return;
    setActiveSession({ lesson, exercises: resolved, mode: 'lesson' });
    setScreen('lesson');
  };

  const handleStartDailyChallenge = () => {
    // Deterministic daily pick of 4 varied non-CLI exercises across worlds
    const today = getTodayIso();
    let seed = 0;
    for (let i = 0; i < today.length; i++) seed += today.charCodeAt(i) * (i + 7);
    const pool = EXERCISES.filter((e) => e.type !== 'cli-lab');
    const chosen: Exercise[] = [];
    for (let i = 0; i < 4; i++) {
      const pick = pool[(seed + i * 11) % pool.length];
      if (pick && !chosen.includes(pick)) chosen.push(pick);
    }
    const dailyNode: LessonNode = {
      id: `daily-${today}`,
      worldId: 1,
      order: 0,
      title: 'Reto Diario CCNA 200-301',
      subtitle: 'Mezcla diaria multitema',
      durationMin: 3,
      xpReward: 45,
      coinReward: 25,
      theory: [],
      exerciseIds: chosen.map((c) => c.id),
    };
    setActiveSession({ lesson: dailyNode, exercises: chosen, mode: 'daily' });
    setScreen('lesson');
  };

  const handleStartErrorReview = () => {
    const ids = Object.keys(userState.reviewQueue);
    const resolved = ids
      .map((id) => exerciseMap.get(id))
      .filter((e): e is Exercise => Boolean(e))
      .slice(0, 5);
    if (resolved.length === 0) return;

    const reviewNode: LessonNode = {
      id: 'spaced-review',
      worldId: resolved[0].worldId,
      order: 0,
      title: 'Sesión de Repaso Espaciado',
      subtitle: 'Refuerza tus errores guardados',
      durationMin: 3,
      xpReward: 35,
      coinReward: 15,
      theory: [],
      exerciseIds: resolved.map((r) => r.id),
    };
    setActiveSession({ lesson: reviewNode, exercises: resolved, mode: 'review' });
    setScreen('lesson');
  };

  const handleLessonFinish = (payload: LessonCompletionPayload) => {
    const todayIso = getTodayIso();
    let updated = userState;

    // Record mistakes into spaced repetition queue
    for (const missed of payload.missedExercises) {
      updated = recordMistakeForReview(updated, missed.exerciseId, missed.worldId, todayIso);
    }

    // If review session, advance spaced repetition on correctly answered items
    if (payload.mode === 'review') {
      const missedSet = new Set(payload.missedExercises.map((m) => m.exerciseId));
      for (const exId of payload.lesson.exerciseIds) {
        if (!missedSet.has(exId)) {
          updated = recordReviewSuccess(updated, exId, todayIso);
        }
      }
      // Restore +1 energy on finishing a review session
      updated = {
        ...updated,
        energy: Math.min(updated.maxEnergy, updated.energy + 1),
      };
    }

    if (payload.mode === 'daily') {
      updated = {
        ...updated,
        dailyChallengeCompletedDate: todayIso,
      };
    }

    const res = completeLessonProgress(updated, {
      lessonId: payload.lesson.id,
      accuracy: payload.accuracy,
      baseXp: payload.lesson.xpReward,
      baseCoins: payload.lesson.coinReward,
      completedLabIds: payload.completedLabIds,
      todayIso,
      worlds: WORLDS,
    });

    setUserState(res.nextState);
    setLastSummary({
      title: payload.lesson.title,
      accuracy: payload.accuracy,
      correctCount: payload.correctCount,
      totalCount: payload.totalCount,
      stars: res.stars,
      earnedXp: res.earnedXp,
      earnedCoins: res.earnedCoins,
      streak: res.nextState.streak,
      newlyUnlocked: res.newlyUnlocked,
      hasErrors: Object.keys(res.nextState.reviewQueue).length > 0,
    });
    setActiveSession(null);
    setScreen('results');
  };

  const handleStandaloneLabComplete = (labId: string) => {
    const todayIso = getTodayIso();
    setUserState((prev) => {
      if (prev.completedLabs.includes(labId)) {
        return prev;
      }
      let next = applyDailyActivityStreak(prev, todayIso);
      next = {
        ...next,
        xp: next.xp + 40,
        coins: next.coins + 20,
        completedLabs: [...next.completedLabs, labId],
        weeklyStats: {
          ...next.weeklyStats,
          xp: next.weeklyStats.xp + 40,
          labs: next.weeklyStats.labs + 1,
        },
      };
      const evalRes = evaluateAchievements(next, WORLDS);
      if (evalRes.newlyUnlocked.length > 0) {
        showToast(`Logro desbloqueado: ${evalRes.newlyUnlocked[0].title}`);
      } else {
        showToast('Laboratorio IOS completado: +40 XP y +20 monedas');
      }
      return evalRes.state;
    });
  };

  const handleClaimMission = (mission: MissionDef) => {
    setUserState((prev) => claimMissionReward(prev, mission));
    showToast(`Misión completada: +${mission.xpReward} XP y +${mission.coinReward} monedas`);
  };

  const handleUpdateSettings = (patch: Partial<UserSettings>) => {
    setUserState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const handleNextRecommendedLesson = () => {
    const world = WORLDS.find((w) => w.id === selectedWorldId) ?? WORLDS[0];
    const nextLesson =
      world.lessons.find((l) => !userState.lessons[l.id]?.completed) ?? world.lessons[0];
    handleStartLesson(nextLesson);
  };

  const handleOpenTermInGlossary = (termino: string) => {
    setHighlightedGlossaryTerm(termino);
    setActiveSession(null);
    setScreen('glossary');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleToggleFavoriteCatalog = (deviceId: string) => {
    setUserState((prev) => {
      const current = prev.favoriteCatalogIds ?? [];
      const exists = current.includes(deviceId);
      return {
        ...prev,
        favoriteCatalogIds: exists
          ? current.filter((id) => id !== deviceId)
          : [...current, deviceId],
      };
    });
  };

  if (screen === 'onboarding') {
    return <OnboardingView onComplete={handleCompleteOnboarding} />;
  }

  const showTopNav = screen !== 'lesson';

  return (
    <GlossaryProvider entries={GLOSSARY} onOpenTermInGlossary={handleOpenTermInGlossary}>
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Clean 3-Zone Top Bar Contract (Desktop & Mobile Header) */}
      {showTopNav && (
        <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
            {/* Zone 1: Single-line Brand Wordmark */}
            <button
              type="button"
              onClick={() => setScreen('map')}
              className="inline-flex items-center gap-2.5 text-lg font-extrabold font-display tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
            >
              <span className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
                <NetworkGlyph icon="router" className="w-4 h-4" />
              </span>
              <span>PacketPath CCNA</span>
            </button>

            {/* Zone 2: Concise single-line text nav links */}
            <nav
              aria-label="Navegación principal"
              className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-semibold"
            >
              {([
                { id: 'map' as const, label: 'Ruta' },
                { id: 'practice' as const, label: 'Práctica' },
                { id: 'glossary' as const, label: 'Glosario' },
                { id: 'catalog' as const, label: 'Catálogo' },
                { id: 'profile' as const, label: 'Perfil' },
                { id: 'settings' as const, label: 'Ajustes' },
              ]).map((nav) => {
                const active = screen === nav.id;
                return (
                  <button
                    key={nav.id}
                    type="button"
                    onClick={() => setScreen(nav.id)}
                    className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'border-blue-600 text-blue-700 dark:text-blue-400'
                        : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {nav.label}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: 1 Primary CTA */}
            <div className="shrink-0">
              <button
                type="button"
                onClick={handleNextRecommendedLesson}
                className="btn-tactile px-4 py-2 min-h-[40px] rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold border-b-2 border-b-blue-800 whitespace-nowrap shrink-0"
              >
                Continuar estudio
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Main Content */}
      <main className={`flex-1 ${showTopNav ? 'pb-20 md:pb-10' : ''}`}>
        {screen === 'map' && (
          <WorldMapView
            worlds={WORLDS}
            userState={userState}
            selectedWorldId={selectedWorldId}
            onSelectWorld={setSelectedWorldId}
            onStartLesson={handleStartLesson}
            onStartDailyChallenge={handleStartDailyChallenge}
            onStartErrorReview={handleStartErrorReview}
            onClaimMission={handleClaimMission}
            onGoToProfile={() => setScreen('profile')}
            onToggleFreeStudy={() =>
              handleUpdateSettings({ freeStudyMode: !userState.settings.freeStudyMode })
            }
          />
        )}

        {screen === 'lesson' && activeSession && (
          <LessonPlayerView
            lesson={activeSession.lesson}
            exercises={activeSession.exercises}
            energy={userState.energy}
            maxEnergy={userState.maxEnergy}
            unlimitedEnergy={userState.settings.unlimitedEnergy}
            soundEnabled={userState.settings.soundEnabled}
            mode={activeSession.mode}
            onToggleSound={() =>
              handleUpdateSettings({ soundEnabled: !userState.settings.soundEnabled })
            }
            onLoseEnergy={() =>
              setUserState((prev) => ({ ...prev, energy: Math.max(0, prev.energy - 1) }))
            }
            onExit={() => {
              setActiveSession(null);
              setScreen('map');
            }}
            onComplete={handleLessonFinish}
          />
        )}

        {screen === 'results' && lastSummary && (
          <ResultsView
            summary={lastSummary}
            onContinue={() => setScreen('map')}
            onReviewErrors={handleStartErrorReview}
          />
        )}

        {screen === 'practice' && (
          <PracticeHubView
            userState={userState}
            labs={LABS}
            exercises={EXERCISES}
            onStartErrorReview={handleStartErrorReview}
            onStartDailyChallenge={handleStartDailyChallenge}
            onLabCompleted={handleStandaloneLabComplete}
          />
        )}

        {screen === 'glossary' && (
          <GlossaryView
            entries={GLOSSARY}
            highlightedTerm={highlightedGlossaryTerm}
            onClearHighlight={() => setHighlightedGlossaryTerm(null)}
          />
        )}

        {screen === 'catalog' && (
          <CatalogView
            catalog={CATALOG}
            favoriteIds={userState.favoriteCatalogIds ?? []}
            onToggleFavorite={handleToggleFavoriteCatalog}
          />
        )}

        {screen === 'profile' && (
          <ProfileView
            userState={userState}
            worlds={WORLDS}
            onOpenSettings={() => setScreen('settings')}
            onBuyStreakFreeze={() => {
              setUserState((prev) => {
                if (prev.coins < 40) return prev;
                return {
                  ...prev,
                  coins: prev.coins - 40,
                  streakFreezes: prev.streakFreezes + 1,
                };
              });
              showToast('Congelador de racha añadido a tu inventario.');
            }}
            onRefillEnergy={() => {
              setUserState((prev) => {
                if (prev.coins < 25 || prev.energy >= prev.maxEnergy) return prev;
                return {
                  ...prev,
                  coins: prev.coins - 25,
                  energy: prev.maxEnergy,
                };
              });
              showToast('Energía recargada al máximo.');
            }}
          />
        )}

        {screen === 'settings' && (
          <SettingsView
            userState={userState}
            onUpdateSettings={handleUpdateSettings}
            onUpdateName={(name) => setUserState((prev) => ({ ...prev, name }))}
            onResetProgress={() => {
              const fresh = createInitialUserState();
              setUserState({ ...fresh, onboarded: true });
              setSelectedWorldId(1);
            }}
            onImportState={(jsonText) => {
              try {
                const parsed = JSON.parse(jsonText) as Partial<UserState>;
                if (typeof parsed.xp !== 'number' || typeof parsed.settings !== 'object') {
                  return false;
                }
                const base = createInitialUserState();
                setUserState({
                  ...base,
                  ...parsed,
                  onboarded: true,
                  favoriteCatalogIds: Array.isArray(parsed.favoriteCatalogIds)
                    ? parsed.favoriteCatalogIds
                    : [],
                  weeklyStats: { ...base.weeklyStats, ...(parsed.weeklyStats ?? {}) },
                  settings: { ...base.settings, ...(parsed.settings ?? {}) },
                });
                return true;
              } catch {
                return false;
              }
            }}
          />
        )}
      </main>

      {/* Mobile Compact Bottom Tab Bar (<= 15% mobile height combined with header) */}
      {showTopNav && (
        <nav
          aria-label="Navegación móvil"
          className="md:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-t border-slate-200 dark:border-slate-800 grid grid-cols-5"
        >
          {([
            { id: 'map' as const, label: 'Mapa', icon: Compass },
            { id: 'practice' as const, label: 'Práctica', icon: Terminal },
            { id: 'glossary' as const, label: 'Glosario', icon: BookMarked },
            { id: 'catalog' as const, label: 'Catálogo', icon: Cpu },
            { id: 'profile' as const, label: 'Perfil', icon: User },
          ]).map((tab) => {
            const Icon = tab.icon;
            const active = screen === tab.id || (tab.id === 'profile' && screen === 'settings');
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setScreen(tab.id)}
                className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
                  active
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      )}

      {/* Achievement / Action Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-16 md:bottom-6 right-4 z-50 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-4 py-3 text-sm font-semibold shadow-lg flex items-center gap-2 animate-pop-in"
        >
          <Award className="w-4 h-4 text-amber-400 dark:text-amber-600 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
    </GlossaryProvider>
  );
}
