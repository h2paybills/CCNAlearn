export type WorldAccent =
  | 'blue'
  | 'emerald'
  | 'violet'
  | 'amber'
  | 'cyan'
  | 'rose'
  | 'indigo'
  | 'teal'
  | 'fuchsia';

export type DiagramType =
  | 'network-components'
  | 'star-topology'
  | 'full-mesh'
  | 'partial-mesh'
  | 'spine-leaf'
  | 'soho-topology'
  | 'fiber-copper'
  | 'osi-encapsulation'
  | 'ipv4-subnet'
  | 'ipv6-structure'
  | 'switch-cam'
  | 'vlan-trunk'
  | 'stp-root'
  | 'router-on-a-stick'
  | 'ospf-area'
  | 'wlan-capwap'
  | 'dhcp-dora'
  | 'nat-pat'
  | 'acl-filter'
  | 'hsrp-redundancy'
  | 'sdn-planes';

export interface TheoryCard {
  title: string;
  summary: string;
  keyPoints: string[];
  diagram?: DiagramType;
  commandSnippet?: string;
}

export interface LessonNode {
  id: string;
  worldId: number;
  order: number;
  title: string;
  subtitle: string;
  durationMin: number;
  xpReward: number;
  coinReward: number;
  isQuiz?: boolean;
  theory: TheoryCard[];
  exerciseIds: string[];
}

export interface WorldDefinition {
  id: number;
  code: string;
  title: string;
  subtitle: string;
  examDomain: string;
  accent: WorldAccent;
  icon: string;
  topics: string[];
  lessons: LessonNode[];
}

export type ExerciseType =
  | 'multiple-choice'
  | 'matching'
  | 'ordering'
  | 'fill-command'
  | 'topology-id'
  | 'drag-drop'
  | 'spot-error'
  | 'subnet-calc'
  | 'cli-lab';

export interface BaseExercise {
  id: string;
  worldId: number;
  type: ExerciseType;
  prompt: string;
  hint?: string;
  explanation: string;
  xp: number;
}

export interface MultipleChoiceExercise extends BaseExercise {
  type: 'multiple-choice';
  options: string[];
  correctIndex: number;
  codeContext?: string;
}

export interface MatchingExercise extends BaseExercise {
  type: 'matching';
  pairs: { left: string; right: string }[];
}

export interface OrderingExercise extends BaseExercise {
  type: 'ordering';
  steps: string[]; // Stored in the CORRECT order; UI shuffles deterministically
}

export interface FillCommandExercise extends BaseExercise {
  type: 'fill-command';
  cliPrompt: string;
  template: string; // Use ___ for blank slot(s)
  acceptedAnswers: string[];
  wordBank: string[];
}

export interface TopologyIdExercise extends BaseExercise {
  type: 'topology-id';
  diagram: DiagramType;
  options: string[];
  correctIndex: number;
}

export interface DragDropExercise extends BaseExercise {
  type: 'drag-drop';
  buckets: { id: string; label: string }[];
  items: { id: string; label: string; correctBucket: string }[];
}

export interface SpotErrorExercise extends BaseExercise {
  type: 'spot-error';
  deviceLabel: string;
  configLines: string[];
  errorLineIndex: number;
  correctedLine: string;
}

export interface SubnetCalcExercise extends BaseExercise {
  type: 'subnet-calc';
  cidrInput: string;
  questionMode: 'network' | 'broadcast' | 'first-host' | 'usable-hosts' | 'vlsm-prefix';
  expectedAnswer: string;
  placeholder: string;
  requiredHosts?: number;
}

export interface CliLabExercise extends BaseExercise {
  type: 'cli-lab';
  labId: string;
}

export type Exercise =
  | MultipleChoiceExercise
  | MatchingExercise
  | OrderingExercise
  | FillCommandExercise
  | TopologyIdExercise
  | DragDropExercise
  | SpotErrorExercise
  | SubnetCalcExercise
  | CliLabExercise;

export interface LabObjective {
  id: string;
  description: string;
  type: 'command-match' | 'state-check';
  pattern?: string;
  stateKey?: string;
  expectedValue?: string;
}

export interface LabScenario {
  id: string;
  worldId: number;
  title: string;
  difficulty: 'Básico' | 'Intermedio' | 'Avanzado';
  deviceHostname: string;
  deviceType: 'router' | 'switch';
  briefing: string;
  initialMode: 'user' | 'privileged';
  objectives: LabObjective[];
  suggestedCommands: string[];
  initialInterfaces: Record<
    string,
    {
      ip: string;
      mask: string;
      status: 'up' | 'administratively down';
      protocol: 'up' | 'down';
      vlan?: number;
      mode?: 'access' | 'trunk';
      description?: string;
    }
  >;
  initialVlans: Record<number, { name: string; status: string; ports: string[] }>;
  initialRoutes: { code: string; network: string; nextHop: string; interfaceName: string }[];
}

export interface LessonProgress {
  lessonId: string;
  completed: boolean;
  stars: number; // 0-3
  bestAccuracy: number; // 0-100
  attempts: number;
  lastCompletedAt?: string;
}

export interface SpacedReviewItem {
  exerciseId: string;
  worldId: number;
  wrongCount: number;
  correctStreak: number;
  nextReviewDate: string; // YYYY-MM-DD
  lastMissedAt: string;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  xpBonus: number;
  conditionType:
    | 'lessons-completed'
    | 'streak-days'
    | 'total-xp'
    | 'labs-completed'
    | 'perfect-lesson'
    | 'world-completed'
    | 'review-cleared';
  threshold: number;
}

export interface MissionDef {
  id: string;
  title: string;
  description: string;
  metric: 'lessons' | 'xp' | 'labs' | 'perfect';
  target: number;
  coinReward: number;
  xpReward: number;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  role: string;
  xp: number;
  streak: number;
  isUser?: boolean;
}

export interface UserSettings {
  theme: 'light' | 'dark';
  soundEnabled: boolean;
  dailyGoalMinutes: 5 | 10 | 20;
  freeStudyMode: boolean; // Allows unlocking all 9 worlds at once
  unlimitedEnergy: boolean;
}

export interface GlossaryEntry {
  termino: string;
  definicion: string;
  uso: string;
  sinonimos: string[];
  nivel: number;
  categoria: string;
}

export interface CatalogQuickConcept {
  id: string;
  titulo: string;
  resumen: string;
  pistaVisual: string;
}

export interface CatalogDevice {
  id: string;
  nombre: string;
  familia: string;
  categoria: 'Router' | 'Switch' | 'Firewall' | 'Wireless' | 'Seguridad';
  accent: WorldAccent;
  visualType:
    | 'router-1u'
    | 'router-asr'
    | 'switch-24'
    | 'switch-48'
    | 'switch-compact'
    | 'firewall-1u'
    | 'ap-ceiling'
    | 'wlc-compact'
    | 'server-appliance';
  usoTipico: string;
  nomenclatura: string;
  pistasVisuales: string;
  capacidades: {
    capa: string;
    puertos: string;
    poe: string;
    uplinks: string;
    throughput: string;
  };
  datoCurioso: string;
  enExamenCCNA: string;
}

export interface CatalogData {
  aviso: string;
  conceptosRapidos: CatalogQuickConcept[];
  equipos: CatalogDevice[];
}

export interface UserState {
  onboarded: boolean;
  name: string;
  startingLevel: 'principiante' | 'intermedio' | 'repaso';
  xp: number;
  coins: number;
  energy: number;
  maxEnergy: number;
  streak: number;
  longestStreak: number;
  lastActiveDate: string | null; // YYYY-MM-DD
  activeDates: string[]; // YYYY-MM-DD[]
  streakFreezes: number;
  frozenDates: string[];
  lessons: Record<string, LessonProgress>;
  reviewQueue: Record<string, SpacedReviewItem>;
  unlockedAchievements: string[];
  claimedMissions: string[];
  completedLabs: string[];
  favoriteCatalogIds: string[];
  dailyChallengeCompletedDate: string | null;
  weeklyStats: {
    lessons: number;
    xp: number;
    labs: number;
    perfect: number;
  };
  settings: UserSettings;
}

export type AppScreen =
  | 'onboarding'
  | 'map'
  | 'lesson'
  | 'results'
  | 'practice'
  | 'glossary'
  | 'catalog'
  | 'profile'
  | 'settings';
