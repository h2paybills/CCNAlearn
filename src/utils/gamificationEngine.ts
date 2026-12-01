import type {
  AchievementDef,
  LeaderboardEntry,
  MissionDef,
  UserState,
  WorldDefinition,
} from '../types/ccna';
import gamificationData from '../data/gamification.json';

export const STORAGE_KEY = 'packetpath_ccna_state_v1';

export function getTodayIso(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d + days);
  return getTodayIso(dt);
}

export function daysBetweenIso(fromIso: string, toIso: string): number {
  const [y1, m1, d1] = fromIso.split('-').map(Number);
  const [y2, m2, d2] = toIso.split('-').map(Number);
  const t1 = Date.UTC(y1, m1 - 1, d1);
  const t2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((t2 - t1) / (1000 * 60 * 60 * 24));
}

export function createInitialUserState(): UserState {
  return {
    onboarded: false,
    name: 'Estudiante CCNA',
    startingLevel: 'principiante',
    xp: 0,
    coins: 50,
    energy: 5,
    maxEnergy: 5,
    streak: 0,
    longestStreak: 0,
    lastActiveDate: null,
    activeDates: [],
    streakFreezes: 1,
    frozenDates: [],
    lessons: {},
    reviewQueue: {},
    unlockedAchievements: [],
    claimedMissions: [],
    completedLabs: [],
    favoriteCatalogIds: [],
    dailyChallengeCompletedDate: null,
    weeklyStats: {
      lessons: 0,
      xp: 0,
      labs: 0,
      perfect: 0,
    },
    settings: {
      theme: 'light',
      soundEnabled: true,
      dailyGoalMinutes: 10,
      freeStudyMode: false,
      unlimitedEnergy: false,
    },
  };
}

export function calculateStars(accuracyPercent: number): number {
  if (accuracyPercent >= 95) return 3;
  if (accuracyPercent >= 75) return 2;
  if (accuracyPercent >= 50) return 1;
  return 0;
}

export function getUserRank(xp: number): {
  level: number;
  title: string;
  currentMinXp: number;
  nextMinXp: number | null;
  progressPercent: number;
} {
  const ranks = gamificationData.ranks;
  let current = ranks[0];
  let next: (typeof ranks)[number] | null = ranks[1] ?? null;

  for (let i = 0; i < ranks.length; i++) {
    if (xp >= ranks[i].minXp) {
      current = ranks[i];
      next = ranks[i + 1] ?? null;
    }
  }

  const progressPercent = next
    ? Math.min(100, Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100))
    : 100;

  return {
    level: current.level,
    title: current.title,
    currentMinXp: current.minXp,
    nextMinXp: next ? next.minXp : null,
    progressPercent,
  };
}

export function applyDailyActivityStreak(state: UserState, todayIso: string): UserState {
  if (state.lastActiveDate === todayIso) {
    return state;
  }

  let newStreak = 1;
  let newFreezes = state.streakFreezes;
  const newFrozenDates = [...state.frozenDates];

  if (state.lastActiveDate) {
    const gap = daysBetweenIso(state.lastActiveDate, todayIso);
    if (gap === 1) {
      newStreak = state.streak + 1;
    } else if (gap === 2 && state.streakFreezes > 0) {
      // Streak freeze saves the missed day automatically!
      const missedDay = addDaysIso(state.lastActiveDate, 1);
      newFreezes -= 1;
      newFrozenDates.push(missedDay);
      newStreak = state.streak + 1;
    } else if (gap > 1) {
      newStreak = 1;
    }
  }

  const activeDates = state.activeDates.includes(todayIso)
    ? state.activeDates
    : [...state.activeDates, todayIso];

  return {
    ...state,
    streak: newStreak,
    longestStreak: Math.max(state.longestStreak, newStreak),
    lastActiveDate: todayIso,
    activeDates,
    streakFreezes: newFreezes,
    frozenDates: newFrozenDates,
  };
}

export function recordMistakeForReview(
  state: UserState,
  exerciseId: string,
  worldId: number,
  todayIso: string
): UserState {
  const existing = state.reviewQueue[exerciseId];
  return {
    ...state,
    reviewQueue: {
      ...state.reviewQueue,
      [exerciseId]: {
        exerciseId,
        worldId,
        wrongCount: (existing?.wrongCount ?? 0) + 1,
        correctStreak: 0,
        nextReviewDate: todayIso, // Immediately reviewable
        lastMissedAt: todayIso,
      },
    },
  };
}

export function recordReviewSuccess(
  state: UserState,
  exerciseId: string,
  todayIso: string
): UserState {
  const existing = state.reviewQueue[exerciseId];
  if (!existing) return state;

  const newStreak = existing.correctStreak + 1;
  // Spaced repetition intervals: 1 day -> 3 days -> mastered (removed from queue)
  if (newStreak >= 2) {
    const nextQueue = { ...state.reviewQueue };
    delete nextQueue[exerciseId];
    return {
      ...state,
      reviewQueue: nextQueue,
    };
  }

  const intervalDays = newStreak === 1 ? 1 : 3;
  return {
    ...state,
    reviewQueue: {
      ...state.reviewQueue,
      [exerciseId]: {
        ...existing,
        correctStreak: newStreak,
        nextReviewDate: addDaysIso(todayIso, intervalDays),
      },
    },
  };
}

export function evaluateAchievements(
  state: UserState,
  worlds: WorldDefinition[]
): { state: UserState; newlyUnlocked: AchievementDef[] } {
  const achievements = gamificationData.achievements as AchievementDef[];
  const completedLessons = Object.values(state.lessons).filter((l) => l.completed);
  const perfectCount = completedLessons.filter((l) => l.bestAccuracy === 100).length;
  const completedWorlds = worlds.filter((w) => {
    const quiz = w.lessons.find((l) => l.isQuiz);
    return quiz ? Boolean(state.lessons[quiz.id]?.completed) : false;
  }).length;

  const newlyUnlocked: AchievementDef[] = [];
  let bonusXp = 0;

  for (const ach of achievements) {
    if (state.unlockedAchievements.includes(ach.id)) continue;

    let met = false;
    switch (ach.conditionType) {
      case 'lessons-completed':
        met = completedLessons.length >= ach.threshold;
        break;
      case 'streak-days':
        met = state.streak >= ach.threshold;
        break;
      case 'total-xp':
        met = state.xp >= ach.threshold;
        break;
      case 'labs-completed':
        met = state.completedLabs.length >= ach.threshold;
        break;
      case 'perfect-lesson':
        met = perfectCount >= ach.threshold;
        break;
      case 'world-completed':
        met = completedWorlds >= ach.threshold;
        break;
      case 'review-cleared':
        met = Object.keys(state.reviewQueue).length === 0 && completedLessons.length > 0;
        break;
    }

    if (met) {
      newlyUnlocked.push(ach);
      bonusXp += ach.xpBonus;
    }
  }

  if (newlyUnlocked.length === 0) {
    return { state, newlyUnlocked: [] };
  }

  return {
    state: {
      ...state,
      xp: state.xp + bonusXp,
      unlockedAchievements: [
        ...state.unlockedAchievements,
        ...newlyUnlocked.map((a) => a.id),
      ],
    },
    newlyUnlocked,
  };
}

export function completeLessonProgress(
  prevState: UserState,
  params: {
    lessonId: string;
    accuracy: number;
    baseXp: number;
    baseCoins: number;
    completedLabIds: string[];
    todayIso?: string;
    worlds: WorldDefinition[];
  }
): {
  nextState: UserState;
  earnedXp: number;
  earnedCoins: number;
  stars: number;
  newlyUnlocked: AchievementDef[];
} {
  const todayIso = params.todayIso ?? getTodayIso();
  const stars = calculateStars(params.accuracy);
  const accuracyBonus = params.accuracy === 100 ? 15 : params.accuracy >= 80 ? 8 : 0;
  const earnedXp = params.baseXp + accuracyBonus;
  const earnedCoins = params.baseCoins + (stars === 3 ? 10 : 0);

  let next = applyDailyActivityStreak(prevState, todayIso);
  const prevLesson = next.lessons[params.lessonId];

  const mergedLabs = Array.from(new Set([...next.completedLabs, ...params.completedLabIds]));
  const newLabsAdded = mergedLabs.length - next.completedLabs.length;

  next = {
    ...next,
    xp: next.xp + earnedXp,
    coins: next.coins + earnedCoins,
    completedLabs: mergedLabs,
    lessons: {
      ...next.lessons,
      [params.lessonId]: {
        lessonId: params.lessonId,
        completed: true,
        stars: Math.max(prevLesson?.stars ?? 0, stars),
        bestAccuracy: Math.max(prevLesson?.bestAccuracy ?? 0, params.accuracy),
        attempts: (prevLesson?.attempts ?? 0) + 1,
        lastCompletedAt: todayIso,
      },
    },
    weeklyStats: {
      lessons: next.weeklyStats.lessons + 1,
      xp: next.weeklyStats.xp + earnedXp,
      labs: next.weeklyStats.labs + Math.max(0, newLabsAdded),
      perfect: next.weeklyStats.perfect + (params.accuracy === 100 ? 1 : 0),
    },
  };

  const { state: withAchievements, newlyUnlocked } = evaluateAchievements(next, params.worlds);
  return {
    nextState: withAchievements,
    earnedXp,
    earnedCoins,
    stars,
    newlyUnlocked,
  };
}

export function getMissionProgress(state: UserState, mission: MissionDef): number {
  switch (mission.metric) {
    case 'lessons':
      return state.weeklyStats.lessons;
    case 'xp':
      return state.weeklyStats.xp;
    case 'labs':
      return state.weeklyStats.labs;
    case 'perfect':
      return state.weeklyStats.perfect;
  }
}

export function claimMissionReward(state: UserState, mission: MissionDef): UserState {
  if (state.claimedMissions.includes(mission.id)) return state;
  if (getMissionProgress(state, mission) < mission.target) return state;

  return {
    ...state,
    xp: state.xp + mission.xpReward,
    coins: state.coins + mission.coinReward,
    claimedMissions: [...state.claimedMissions, mission.id],
  };
}

export function isLessonUnlocked(
  state: UserState,
  world: WorldDefinition,
  lessonIndex: number,
  allWorlds: WorldDefinition[]
): boolean {
  if (state.settings.freeStudyMode) return true;

  // World 1 Lesson 1 is always unlocked
  if (world.id === 1 && lessonIndex === 0) return true;

  // If previous lesson in the same world is completed -> unlocked
  if (lessonIndex > 0) {
    const prevLesson = world.lessons[lessonIndex - 1];
    return Boolean(state.lessons[prevLesson.id]?.completed);
  }

  // First lesson of World N > 1 requires World N-1's Quiz (or at least 3 lessons in N-1)
  const prevWorld = allWorlds.find((w) => w.id === world.id - 1);
  if (!prevWorld) return true;
  const prevQuiz = prevWorld.lessons.find((l) => l.isQuiz);
  if (prevQuiz && state.lessons[prevQuiz.id]?.completed) return true;
  const completedInPrev = prevWorld.lessons.filter((l) => state.lessons[l.id]?.completed).length;
  return completedInPrev >= 3;
}

export function getLeaderboard(state: UserState): LeaderboardEntry[] {
  const rank = getUserRank(state.xp);
  const peers = gamificationData.leaderboardPeers as LeaderboardEntry[];
  const userRow: LeaderboardEntry = {
    id: 'current-user',
    name: state.name || 'Tú',
    role: rank.title,
    xp: state.xp,
    streak: state.streak,
    isUser: true,
  };
  return [...peers, userRow].sort((a, b) => b.xp - a.xp);
}

export function loadUserState(): UserState {
  if (typeof window === 'undefined') return createInitialUserState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialUserState();
    const parsed = JSON.parse(raw) as Partial<UserState>;
    const defaults = createInitialUserState();
    return {
      ...defaults,
      ...parsed,
      weeklyStats: { ...defaults.weeklyStats, ...(parsed.weeklyStats ?? {}) },
      settings: { ...defaults.settings, ...(parsed.settings ?? {}) },
    };
  } catch {
    return createInitialUserState();
  }
}

export function saveUserState(state: UserState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors cleanly
  }
}
