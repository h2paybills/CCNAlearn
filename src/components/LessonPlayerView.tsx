import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Heart,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from 'lucide-react';
import type { Exercise, LessonNode } from '../types/ccna';
import { ExerciseRenderer, type ExerciseResult } from './ExerciseRenderer';
import { TopologyDiagram } from './NetworkIcons';
import { GlossaryText } from './GlossaryText';
import { playSound } from '../utils/sound';

export interface LessonCompletionPayload {
  lesson: LessonNode;
  correctCount: number;
  totalCount: number;
  accuracy: number;
  missedExercises: { exerciseId: string; worldId: number }[];
  completedLabIds: string[];
  mode: 'lesson' | 'daily' | 'review';
}

interface LessonPlayerViewProps {
  lesson: LessonNode;
  exercises: Exercise[];
  energy: number;
  maxEnergy: number;
  unlimitedEnergy: boolean;
  soundEnabled: boolean;
  mode: 'lesson' | 'daily' | 'review';
  onToggleSound: () => void;
  onLoseEnergy: () => void;
  onExit: () => void;
  onComplete: (payload: LessonCompletionPayload) => void;
}

export function LessonPlayerView({
  lesson,
  exercises,
  energy,
  maxEnergy,
  unlimitedEnergy,
  soundEnabled,
  mode,
  onToggleSound,
  onLoseEnergy,
  onExit,
  onComplete,
}: LessonPlayerViewProps) {
  const hasTheory = lesson.theory.length > 0 && mode === 'lesson';
  const [phase, setPhase] = useState<'theory' | 'exercises'>(hasTheory ? 'theory' : 'exercises');
  const [theoryIndex, setTheoryIndex] = useState(0);
  const [exerciseIndex, setExerciseIndex] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; explanation: string } | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [missedExercises, setMissedExercises] = useState<{ exerciseId: string; worldId: number }[]>(
    []
  );
  const [completedLabIds, setCompletedLabIds] = useState<string[]>([]);

  const totalSteps = (hasTheory ? lesson.theory.length : 0) + exercises.length;
  const currentStep =
    phase === 'theory'
      ? theoryIndex + 1
      : (hasTheory ? lesson.theory.length : 0) + exerciseIndex + 1;
  const progressPct = Math.min(100, Math.round((currentStep / Math.max(1, totalSteps)) * 100));

  const currentExercise = exercises[exerciseIndex];

  const handleEvaluate = (result: ExerciseResult) => {
    if (result.correct) {
      playSound('correct', soundEnabled);
      setCorrectCount((c) => c + 1);
      if (result.completedLabId) {
        setCompletedLabIds((prev) =>
          prev.includes(result.completedLabId!) ? prev : [...prev, result.completedLabId!]
        );
      }
    } else {
      playSound('wrong', soundEnabled);
      setMissedExercises((prev) => [
        ...prev,
        { exerciseId: currentExercise.id, worldId: currentExercise.worldId },
      ]);
      if (!unlimitedEnergy && mode !== 'review') {
        onLoseEnergy();
      }
    }

    setFeedback({
      correct: result.correct,
      explanation: currentExercise.explanation,
    });
  };

  const handleNext = () => {
    setFeedback(null);
    if (exerciseIndex + 1 < exercises.length) {
      setExerciseIndex((i) => i + 1);
    } else {
      playSound('complete', soundEnabled);
      const accuracy = Math.round((correctCount / Math.max(1, exercises.length)) * 100);
      onComplete({
        lesson,
        correctCount,
        totalCount: exercises.length,
        accuracy,
        missedExercises,
        completedLabIds,
        mode,
      });
    }
  };

  const outOfEnergy = !unlimitedEnergy && mode !== 'review' && energy <= 0 && !feedback;

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col bg-slate-50 dark:bg-slate-950">
      {/* Top Lesson Progress Bar */}
      <div className="sticky top-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3">
        <div className="max-w-4xl mx-auto flex items-center gap-4">
          <button
            type="button"
            onClick={onExit}
            aria-label="Salir de la lección"
            className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex-1 h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-blue-600 dark:bg-blue-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Silenciar sonidos' : 'Activar sonidos'}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <div className="flex items-center gap-1.5 text-sm font-bold text-rose-600 dark:text-rose-400 tabular-nums">
              <Heart className="w-4 h-4 fill-current" />
              <span>{unlimitedEnergy ? '∞' : `${energy}/${maxEnergy}`}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Stage */}
      <div className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8">
        {outOfEnergy ? (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center space-y-4">
            <Heart className="w-12 h-12 text-rose-500 mx-auto" />
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Te quedaste sin energía
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
              Puedes recargar energía gratis repasando tus errores en la pestaña Práctica, o activar el Modo Energía Infinita en Ajustes.
            </p>
            <button
              type="button"
              onClick={onExit}
              className="btn-tactile px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold border-b-4 border-b-blue-800"
            >
              Volver al mapa
            </button>
          </div>
        ) : phase === 'theory' ? (
          (() => {
            const card = lesson.theory[theoryIndex];
            const isLastCard = theoryIndex + 1 >= lesson.theory.length;
            return (
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6 animate-pop-in">
                <div className="flex items-center justify-between text-xs font-semibold text-blue-700 dark:text-blue-300">
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4" />
                    Micro-teoría · {lesson.title}
                  </span>
                  <span className="tabular-nums text-slate-500 dark:text-slate-400">
                    Tarjeta {theoryIndex + 1} de {lesson.theory.length}
                  </span>
                </div>

                <div className="space-y-3">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                    {card.title}
                  </h1>
                  <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                    <GlossaryText text={card.summary} />
                  </p>
                </div>

                {card.diagram && <TopologyDiagram type={card.diagram} className="w-full h-56" />}

                <ul className="space-y-2.5">
                  {card.keyPoints.map((kp) => (
                    <li
                      key={kp}
                      className="flex items-start gap-2.5 text-sm sm:text-base text-slate-800 dark:text-slate-200"
                    >
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        <GlossaryText text={kp} maxHighlights={4} />
                      </span>
                    </li>
                  ))}
                </ul>

                {card.commandSnippet && (
                  <pre className="rounded-xl bg-slate-950 text-emerald-300 border border-slate-800 p-4 font-mono text-xs sm:text-sm overflow-x-auto">
                    {card.commandSnippet}
                  </pre>
                )}

                <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                  {theoryIndex > 0 ? (
                    <button
                      type="button"
                      onClick={() => setTheoryIndex((i) => i - 1)}
                      className="px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      Anterior
                    </button>
                  ) : (
                    <span />
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      if (isLastCard) {
                        setPhase('exercises');
                      } else {
                        setTheoryIndex((i) => i + 1);
                      }
                    }}
                    className="btn-tactile px-7 py-3.5 min-h-[48px] rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm sm:text-base border-b-4 border-b-blue-800 inline-flex items-center gap-2"
                  >
                    <span>{isLastCard ? 'Comenzar práctica' : 'Siguiente concepto'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })()
        ) : (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
            <ExerciseRenderer
              exercise={currentExercise}
              locked={Boolean(feedback)}
              onEvaluate={handleEvaluate}
            />
          </div>
        )}
      </div>

      {/* Immediate Feedback Footer Bar (Dual-coded Color + Icon + Explicit Text Label) */}
      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className={`sticky bottom-0 z-30 border-t-2 px-4 sm:px-6 py-4 ${
            feedback.correct
              ? 'bg-emerald-50 dark:bg-emerald-950/95 border-emerald-400 dark:border-emerald-700 text-emerald-950 dark:text-emerald-100'
              : 'bg-rose-50 dark:bg-rose-950/95 border-rose-400 dark:border-rose-700 text-rose-950 dark:text-rose-100'
          }`}
        >
          <div className="max-w-4xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              {feedback.correct ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-6 h-6 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1">
                <div className="font-bold text-base">
                  {feedback.correct ? 'Correcto' : 'Incorrecto — guardado para repaso'}
                </div>
                <p className="text-sm opacity-90 leading-relaxed">
                  <GlossaryText text={feedback.explanation} maxHighlights={4} />
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleNext}
              className={`btn-tactile px-7 py-3 min-h-[46px] rounded-xl font-bold text-white border-b-4 shrink-0 ${
                feedback.correct
                  ? 'bg-emerald-600 hover:bg-emerald-700 border-b-emerald-800'
                  : 'bg-rose-600 hover:bg-rose-700 border-b-rose-800'
              }`}
            >
              {exerciseIndex + 1 < exercises.length ? 'Continuar' : 'Ver resultados'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
