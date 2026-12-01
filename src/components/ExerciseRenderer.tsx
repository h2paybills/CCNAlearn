import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Calculator,
  CheckCircle2,
  GripVertical,
  HelpCircle,
  XCircle,
} from 'lucide-react';
import type { Exercise, LabScenario } from '../types/ccna';
import { calculateSubnet, validateSubnetAnswer } from '../utils/subnetting';
import { TopologyDiagram } from './NetworkIcons';
import { IosTerminal } from './IosTerminal';
import { GlossaryText } from './GlossaryText';
import labsJson from '../data/labs.json';

const LABS = labsJson as unknown as LabScenario[];

function deterministicShuffle<T>(items: T[], seedStr: string): T[] {
  const arr = [...items];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) % 9973;
  }
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (seed * 48271) % 2147483647;
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  // Ensure ordering exercises are not accidentally already in exact solved order
  if (arr.length > 1 && arr.every((v, idx) => v === items[idx])) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

export interface ExerciseResult {
  correct: boolean;
  completedLabId?: string;
}

interface ExerciseRendererProps {
  exercise: Exercise;
  locked: boolean;
  onEvaluate: (result: ExerciseResult) => void;
}

export function ExerciseRenderer({ exercise, locked, onEvaluate }: ExerciseRendererProps) {
  const [showHint, setShowHint] = useState(false);

  // Multiple choice / topology-id / spot-error
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  // Fill command / subnet calc
  const [textAnswer, setTextAnswer] = useState('');
  const [showScratchpad, setShowScratchpad] = useState(false);
  const [scratchCidr, setScratchCidr] = useState('192.168.10.0/26');

  // Matching
  const shuffledRights = useMemo(() => {
    if (exercise.type !== 'matching') return [];
    return deterministicShuffle(
      exercise.pairs.map((p) => p.right),
      exercise.id + '-right'
    );
  }, [exercise]);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<Record<string, string>>({});
  const [matchErrorPair, setMatchErrorPair] = useState<string | null>(null);

  // Ordering
  const [orderedSteps, setOrderedSteps] = useState<string[]>([]);

  // Drag & Drop
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const [selectedDragItem, setSelectedDragItem] = useState<string | null>(null);

  // CLI Lab completion flag
  const [labSolved, setLabSolved] = useState(false);

  useEffect(() => {
    setShowHint(false);
    setSelectedIdx(null);
    setTextAnswer('');
    setShowScratchpad(false);
    setSelectedLeft(null);
    setMatchedPairs({});
    setMatchErrorPair(null);
    setAssignments({});
    setSelectedDragItem(null);
    setLabSolved(false);
    if (exercise.type === 'ordering') {
      setOrderedSteps(deterministicShuffle(exercise.steps, exercise.id + '-ord'));
    } else {
      setOrderedSteps([]);
    }
    if (exercise.type === 'subnet-calc') {
      setScratchCidr(exercise.cidrInput);
    }
  }, [exercise]);

  const exerciseTypeLabel: Record<Exercise['type'], string> = {
    'multiple-choice': 'Opción múltiple',
    matching: 'Emparejar conceptos',
    ordering: 'Ordenar secuencia',
    'fill-command': 'Completar comando IOS',
    'topology-id': 'Identificar topología',
    'drag-drop': 'Clasificar / Arrastrar y soltar',
    'spot-error': 'Detectar error en configuración',
    'subnet-calc': 'Cálculo de Subnetting / VLSM',
    'cli-lab': 'Laboratorio Terminal Cisco IOS',
  };

  const canCheck = (() => {
    if (locked) return false;
    switch (exercise.type) {
      case 'multiple-choice':
      case 'topology-id':
      case 'spot-error':
        return selectedIdx !== null;
      case 'fill-command':
      case 'subnet-calc':
        return textAnswer.trim().length > 0;
      case 'matching':
        return Object.keys(matchedPairs).length === exercise.pairs.length;
      case 'ordering':
        return orderedSteps.length === exercise.steps.length;
      case 'drag-drop':
        return Object.keys(assignments).length === exercise.items.length;
      case 'cli-lab':
        return labSolved;
    }
  })();

  const handleCheck = () => {
    if (locked) return;
    switch (exercise.type) {
      case 'multiple-choice':
      case 'topology-id':
        onEvaluate({ correct: selectedIdx === exercise.correctIndex });
        break;
      case 'spot-error':
        onEvaluate({ correct: selectedIdx === exercise.errorLineIndex });
        break;
      case 'fill-command': {
        const clean = textAnswer.trim().toLowerCase();
        const ok = exercise.acceptedAnswers.some((a) => a.toLowerCase() === clean);
        onEvaluate({ correct: ok });
        break;
      }
      case 'subnet-calc':
        onEvaluate({
          correct: validateSubnetAnswer(textAnswer, exercise.expectedAnswer),
        });
        break;
      case 'matching': {
        const ok = exercise.pairs.every((p) => matchedPairs[p.left] === p.right);
        onEvaluate({ correct: ok });
        break;
      }
      case 'ordering': {
        const ok = exercise.steps.every((step, idx) => orderedSteps[idx] === step);
        onEvaluate({ correct: ok });
        break;
      }
      case 'drag-drop': {
        const ok = exercise.items.every((item) => assignments[item.id] === item.correctBucket);
        onEvaluate({ correct: ok });
        break;
      }
      case 'cli-lab':
        onEvaluate({ correct: labSolved, completedLabId: exercise.labId });
        break;
    }
  };

  const handleRightMatchClick = (rightVal: string) => {
    if (locked || !selectedLeft || exercise.type !== 'matching') return;
    const expected = exercise.pairs.find((p) => p.left === selectedLeft)?.right;
    if (expected === rightVal) {
      setMatchedPairs((prev) => ({ ...prev, [selectedLeft]: rightVal }));
      setSelectedLeft(null);
      setMatchErrorPair(null);
    } else {
      setMatchErrorPair(`${selectedLeft}::${rightVal}`);
      setTimeout(() => setMatchErrorPair(null), 500);
    }
  };

  const moveStep = (index: number, delta: -1 | 1) => {
    if (locked) return;
    const target = index + delta;
    if (target < 0 || target >= orderedSteps.length) return;
    const copy = [...orderedSteps];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setOrderedSteps(copy);
  };

  const assignToBucket = (itemId: string, bucketId: string) => {
    if (locked) return;
    setAssignments((prev) => ({ ...prev, [itemId]: bucketId }));
    setSelectedDragItem(null);
  };

  const scratchInfo = useMemo(() => calculateSubnet(scratchCidr), [scratchCidr]);

  return (
    <div className="space-y-6 animate-pop-in">
      {/* Header metadata line (clean unboxed text per zero-pill discipline) */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-blue-700 dark:text-blue-300">
              {exerciseTypeLabel[exercise.type]}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">+{exercise.xp} XP</span>
          </div>
          {exercise.hint && (
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              {showHint ? 'Ocultar pista' : 'Ver pista'}
            </button>
          )}
        </div>

        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50 leading-snug">
          <GlossaryText text={exercise.prompt} maxHighlights={4} />
        </h2>

        {showHint && exercise.hint && (
          <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">
            <strong className="font-semibold">Pista: </strong>
            <GlossaryText text={exercise.hint} maxHighlights={3} />
          </div>
        )}
      </div>

      {/* 1. MULTIPLE CHOICE */}
      {exercise.type === 'multiple-choice' && (
        <div className="grid grid-cols-1 gap-3" role="radiogroup" aria-label="Opciones de respuesta">
          {exercise.options.map((opt, idx) => {
            const isSelected = selectedIdx === idx;
            const showCorrect = locked && idx === exercise.correctIndex;
            const showWrong = locked && isSelected && idx !== exercise.correctIndex;

            return (
              <button
                key={opt}
                type="button"
                disabled={locked}
                onClick={() => setSelectedIdx(idx)}
                className={`btn-tactile w-full text-left px-4 py-3.5 min-h-[52px] rounded-xl border-2 font-medium flex items-center gap-3.5 transition-colors ${
                  showCorrect
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-100'
                    : showWrong
                    ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-100'
                    : isSelected
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-900 dark:text-blue-100'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:border-blue-400 dark:hover:border-blue-600'
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-mono font-bold shrink-0 ${
                    isSelected
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="text-sm sm:text-base">{opt}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* 2. TOPOLOGY ID */}
      {exercise.type === 'topology-id' && (
        <div className="space-y-4">
          <TopologyDiagram type={exercise.diagram} className="w-full h-56" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {exercise.options.map((opt, idx) => {
              const isSelected = selectedIdx === idx;
              const showCorrect = locked && idx === exercise.correctIndex;
              const showWrong = locked && isSelected && idx !== exercise.correctIndex;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={locked}
                  onClick={() => setSelectedIdx(idx)}
                  className={`btn-tactile text-left px-4 py-3.5 min-h-[52px] rounded-xl border-2 font-medium text-sm sm:text-base transition-colors ${
                    showCorrect
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-100'
                      : showWrong
                      ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-100'
                      : isSelected
                      ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-900 dark:text-blue-100'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:border-blue-400'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. MATCHING */}
      {exercise.type === 'matching' && (
        <div className="space-y-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Selecciona un término de la columna izquierda y luego su pareja en la derecha.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2.5">
              {exercise.pairs.map((p) => {
                const isMatched = Boolean(matchedPairs[p.left]);
                const isSelected = selectedLeft === p.left;
                return (
                  <button
                    key={p.left}
                    type="button"
                    disabled={locked || isMatched}
                    onClick={() => setSelectedLeft(p.left)}
                    className={`w-full text-left px-4 py-3 min-h-[48px] rounded-xl border-2 text-sm font-semibold transition-colors flex items-center justify-between gap-2 ${
                      isMatched
                        ? 'border-emerald-400/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
                        : isSelected
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-900 dark:text-blue-100'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:border-blue-400'
                    }`}
                  >
                    <span>{p.left}</span>
                    {isMatched && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2.5">
              {shuffledRights.map((rightText) => {
                const isUsed = Object.values(matchedPairs).includes(rightText);
                const isErr = matchErrorPair?.endsWith(`::${rightText}`);
                return (
                  <button
                    key={rightText}
                    type="button"
                    disabled={locked || isUsed || !selectedLeft}
                    onClick={() => handleRightMatchClick(rightText)}
                    className={`w-full text-left px-4 py-3 min-h-[48px] rounded-xl border-2 text-sm font-medium transition-colors flex items-center justify-between gap-2 ${
                      isUsed
                        ? 'border-emerald-400/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
                        : isErr
                        ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200'
                        : selectedLeft
                        ? 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:border-blue-500'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <span>{rightText}</span>
                    {isErr && <XCircle className="w-4 h-4 text-rose-500 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 4. ORDERING */}
      {exercise.type === 'ordering' && (
        <div className="space-y-2.5">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Usa las flechas para acomodar los pasos del primero al último.
          </p>
          {orderedSteps.map((step, idx) => {
            const isRightPos = locked && exercise.steps[idx] === step;
            const isWrongPos = locked && exercise.steps[idx] !== step;
            return (
              <div
                key={step}
                className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border-2 bg-white dark:bg-slate-900 ${
                  isRightPos
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'
                    : isWrongPos
                    ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-mono text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                    {idx + 1}
                  </span>
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-100">
                    {step}
                  </span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={locked || idx === 0}
                    onClick={() => moveStep(idx, -1)}
                    aria-label={`Subir paso ${idx + 1}`}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 transition-colors"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={locked || idx === orderedSteps.length - 1}
                    onClick={() => moveStep(idx, 1)}
                    aria-label={`Bajar paso ${idx + 1}`}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 transition-colors"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 5. FILL COMMAND */}
      {exercise.type === 'fill-command' && (
        <div className="space-y-4">
          <div className="rounded-xl bg-slate-950 text-slate-100 border border-slate-800 p-4 font-mono text-sm sm:text-base flex flex-wrap items-center gap-2">
            <span className="text-emerald-400 font-bold">{exercise.cliPrompt}</span>
            {exercise.template.split('___').map((part, idx, arr) => (
              <span key={idx} className="inline-flex items-center gap-2">
                <span>{part}</span>
                {idx < arr.length - 1 && (
                  <input
                    type="text"
                    disabled={locked}
                    value={textAnswer}
                    onChange={(e) => setTextAnswer(e.target.value)}
                    aria-label="Palabra faltante del comando IOS"
                    placeholder="comando..."
                    className="w-36 sm:w-44 px-2.5 py-1 rounded-md bg-slate-900 border border-cyan-500/70 text-cyan-300 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400"
                  />
                )}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {exercise.wordBank.map((token) => (
              <button
                key={token}
                type="button"
                disabled={locked}
                onClick={() => setTextAnswer(token)}
                className={`btn-tactile px-4 py-2 min-h-[42px] rounded-xl border-2 font-mono text-sm font-semibold transition-colors ${
                  textAnswer.trim().toLowerCase() === token.toLowerCase()
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-200'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:border-blue-400'
                }`}
              >
                {token}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 6. DRAG AND DROP (supports Drag & Drop + Accessible Click-to-Assign) */}
      {exercise.type === 'drag-drop' && (
        <div className="space-y-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Arrastra cada tarjeta hacia su categoría correcta, o haz clic en una tarjeta y luego en la categoría destino.
          </p>

          {/* Unassigned pool */}
          <div className="flex flex-wrap gap-2.5 min-h-[52px] p-3 rounded-xl bg-slate-100/80 dark:bg-slate-900/60 border border-dashed border-slate-300 dark:border-slate-700">
            {exercise.items
              .filter((item) => !assignments[item.id])
              .map((item) => (
                <button
                  key={item.id}
                  type="button"
                  draggable={!locked}
                  onDragStart={(e) => e.dataTransfer.setData('text/plain', item.id)}
                  onClick={() =>
                    setSelectedDragItem((prev) => (prev === item.id ? null : item.id))
                  }
                  className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border-2 text-sm font-medium bg-white dark:bg-slate-900 transition-colors ${
                    selectedDragItem === item.id
                      ? 'border-blue-600 text-blue-700 dark:text-blue-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-blue-400'
                  }`}
                >
                  <GripVertical className="w-3.5 h-3.5 text-slate-400" />
                  <span>{item.label}</span>
                </button>
              ))}
            {exercise.items.every((item) => assignments[item.id]) && (
              <span className="text-xs text-slate-500 dark:text-slate-400 self-center">
                Todos los elementos fueron clasificados. Pulsa Comprobar.
              </span>
            )}
          </div>

          {/* Target Buckets */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {exercise.buckets.map((bucket) => {
              const bucketItems = exercise.items.filter((i) => assignments[i.id] === bucket.id);
              return (
                <div
                  key={bucket.id}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const itemId = e.dataTransfer.getData('text/plain');
                    if (itemId) assignToBucket(itemId, bucket.id);
                  }}
                  className={`rounded-xl border-2 p-4 min-h-[140px] transition-colors ${
                    selectedDragItem
                      ? 'border-blue-400 bg-blue-50/40 dark:bg-blue-950/20'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {bucket.label}
                    </h4>
                    {selectedDragItem && !locked && (
                      <button
                        type="button"
                        onClick={() => assignToBucket(selectedDragItem, bucket.id)}
                        className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        Soltar aquí
                      </button>
                    )}
                  </div>

                  <div className="space-y-2">
                    {bucketItems.map((item) => {
                      const isCorrect = locked && item.correctBucket === bucket.id;
                      const isWrong = locked && item.correctBucket !== bucket.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          disabled={locked}
                          onClick={() => {
                            if (locked) return;
                            setAssignments((prev) => {
                              const copy = { ...prev };
                              delete copy[item.id];
                              return copy;
                            });
                          }}
                          className={`w-full text-left px-3 py-2 rounded-lg border text-sm font-medium flex items-center justify-between gap-2 ${
                            isCorrect
                              ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100'
                              : isWrong
                              ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-100'
                              : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:border-rose-400'
                          }`}
                        >
                          <span>{item.label}</span>
                          {!locked && (
                            <span className="text-xs text-slate-400">Quitar</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 7. SPOT THE ERROR */}
      {exercise.type === 'spot-error' && (
        <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 text-slate-100">
          <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs font-mono text-slate-300">
            <span>{exercise.deviceLabel}</span>
            <span className="text-slate-400">Haz clic en la línea con el error</span>
          </div>
          <div className="p-3 space-y-1 font-mono text-xs sm:text-sm">
            {exercise.configLines.map((line, idx) => {
              const isSelected = selectedIdx === idx;
              const isErrorLine = locked && idx === exercise.errorLineIndex;
              const isWrongSelection = locked && isSelected && idx !== exercise.errorLineIndex;
              return (
                <button
                  key={`${idx}-${line}`}
                  type="button"
                  disabled={locked}
                  onClick={() => setSelectedIdx(idx)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                    isErrorLine
                      ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400'
                      : isWrongSelection
                      ? 'bg-rose-500/20 text-rose-200 ring-1 ring-rose-400'
                      : isSelected
                      ? 'bg-blue-500/25 text-cyan-200 ring-1 ring-cyan-400'
                      : 'hover:bg-slate-800/80 text-slate-200'
                  }`}
                >
                  <span className="w-5 text-slate-500 text-right select-none tabular-nums">
                    {idx + 1}
                  </span>
                  <span className="whitespace-pre">{line}</span>
                </button>
              );
            })}
          </div>
          {locked && (
            <div className="px-4 py-2.5 bg-slate-900 border-t border-slate-800 text-xs font-mono text-emerald-300">
              Corrección recomendada: {exercise.correctedLine}
            </div>
          )}
        </div>
      )}

      {/* 8. SUBNET CALC */}
      {exercise.type === 'subnet-calc' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-mono text-lg sm:text-xl font-bold text-blue-700 dark:text-blue-300 tabular-nums">
                {exercise.cidrInput}
                {exercise.requiredHosts ? ` · Necesitas ${exercise.requiredHosts} hosts` : ''}
              </div>
              <button
                type="button"
                onClick={() => setShowScratchpad((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400"
              >
                <Calculator className="w-4 h-4" />
                {showScratchpad ? 'Ocultar ayuda binaria' : 'Abrir hoja auxiliar CIDR'}
              </button>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor={`subnet-ans-${exercise.id}`}
                className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Tu respuesta
              </label>
              <input
                id={`subnet-ans-${exercise.id}`}
                type="text"
                disabled={locked}
                value={textAnswer}
                onChange={(e) => setTextAnswer(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && canCheck) handleCheck();
                }}
                placeholder={exercise.placeholder}
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-base text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
              />
            </div>

            {showScratchpad && (
              <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3.5 text-xs space-y-2">
                <div className="font-semibold text-slate-700 dark:text-slate-200">
                  Tabla rápida de saltos de bloque (último octeto)
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono tabular-nums text-slate-600 dark:text-slate-300">
                  <div>/25 → .128 (126 h)</div>
                  <div>/26 → .192 (62 h)</div>
                  <div>/27 → .224 (30 h)</div>
                  <div>/28 → .240 (14 h)</div>
                  <div>/29 → .248 (6 h)</div>
                  <div>/30 → .252 (2 h)</div>
                </div>
                {scratchInfo && (
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800 font-mono text-slate-600 dark:text-slate-400">
                    Máscara {scratchInfo.input}: {scratchInfo.mask} · Salto de bloque: {scratchInfo.blockSize}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 9. CLI LAB */}
      {exercise.type === 'cli-lab' && (() => {
        const lab = LABS.find((l) => l.id === exercise.labId);
        if (!lab) return null;
        return (
          <div className="space-y-3">
            <IosTerminal
              lab={lab}
              compact
              onAllObjectivesComplete={(labId) => {
                setLabSolved(true);
                if (!locked) {
                  onEvaluate({ correct: true, completedLabId: labId });
                }
              }}
            />
          </div>
        );
      })()}

      {/* Primary Check Button (hidden for CLI lab once auto-validated or shown when needed) */}
      {!locked && exercise.type !== 'cli-lab' && (
        <div className="pt-2">
          <button
            type="button"
            disabled={!canCheck}
            onClick={handleCheck}
            className="btn-tactile w-full sm:w-auto px-8 py-3.5 min-h-[48px] rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 border-b-4 border-b-blue-800 disabled:border-b-slate-400 dark:disabled:border-b-slate-900 transition-colors"
          >
            Comprobar respuesta
          </button>
        </div>
      )}
    </div>
  );
}
