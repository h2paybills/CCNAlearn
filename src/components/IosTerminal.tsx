import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Circle, RotateCcw, Terminal as TerminalIcon } from 'lucide-react';
import type { LabScenario } from '../types/ccna';
import {
  createIosSession,
  executeIosCommand,
  getIosPrompt,
  type IosSessionState,
} from '../utils/iosSimulator';

interface IosTerminalProps {
  lab: LabScenario;
  onAllObjectivesComplete?: (labId: string) => void;
  compact?: boolean;
}

export function IosTerminal({ lab, onAllObjectivesComplete, compact = false }: IosTerminalProps) {
  const [session, setSession] = useState<IosSessionState>(() => createIosSession(lab));
  const [input, setInput] = useState('');
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const completedRef = useRef(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setSession(createIosSession(lab));
    setInput('');
    setHistoryIdx(-1);
    completedRef.current = false;
  }, [lab]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [session.lines]);

  const allDone =
    lab.objectives.length > 0 &&
    session.completedObjectiveIds.length >= lab.objectives.length;

  useEffect(() => {
    if (allDone && !completedRef.current) {
      completedRef.current = true;
      onAllObjectivesComplete?.(lab.id);
    }
  }, [allDone, lab.id, onAllObjectivesComplete]);

  const runCommand = (cmdText: string) => {
    const next = executeIosCommand(session, cmdText, lab.objectives);
    setSession(next);
    setInput('');
    setHistoryIdx(-1);
    inputRef.current?.focus();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCommand(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (session.commandHistory.length === 0) return;
      const nextIdx =
        historyIdx === -1 ? session.commandHistory.length - 1 : Math.max(0, historyIdx - 1);
      setHistoryIdx(nextIdx);
      setInput(session.commandHistory[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx === -1) return;
      const nextIdx = historyIdx + 1;
      if (nextIdx >= session.commandHistory.length) {
        setHistoryIdx(-1);
        setInput('');
      } else {
        setHistoryIdx(nextIdx);
        setInput(session.commandHistory[nextIdx]);
      }
    }
  };

  const handleReset = () => {
    setSession(createIosSession(lab));
    setInput('');
    setHistoryIdx(-1);
    completedRef.current = false;
  };

  return (
    <div className="space-y-4">
      {/* Objective checklist */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Objetivos del laboratorio · {lab.deviceHostname}
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{lab.briefing}</p>
          </div>
          <span className="text-xs font-semibold tabular-nums text-blue-700 dark:text-blue-300">
            {session.completedObjectiveIds.length}/{lab.objectives.length} completados
          </span>
        </div>

        <ul className="space-y-2">
          {lab.objectives.map((obj) => {
            const done = session.completedObjectiveIds.includes(obj.id);
            return (
              <li
                key={obj.id}
                className={`flex items-center gap-2.5 text-sm ${
                  done
                    ? 'text-emerald-700 dark:text-emerald-300 font-medium'
                    : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                {done ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Circle className="w-4 h-4 shrink-0 text-slate-400" />
                )}
                <span>{obj.description}</span>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Console Window */}
      <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 text-slate-100 shadow-sm">
        <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-800">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
            <TerminalIcon className="w-4 h-4 text-emerald-400" />
            <span>Cisco IOS CLI · {session.hostname}</span>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white px-2.5 py-1 rounded-md hover:bg-slate-800 transition-colors"
            aria-label="Reiniciar terminal IOS"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reiniciar
          </button>
        </div>

        <div
          ref={scrollRef}
          onClick={() => inputRef.current?.focus()}
          className={`${
            compact ? 'h-52' : 'h-64'
          } overflow-y-auto p-4 font-mono text-xs sm:text-sm leading-relaxed space-y-1.5 cursor-text`}
          data-testid="ios-terminal-output"
        >
          {session.lines.map((line) => (
            <pre
              key={line.id}
              className={`whitespace-pre-wrap break-words font-mono ${
                line.kind === 'command'
                  ? 'text-cyan-300 font-semibold'
                  : line.kind === 'error'
                  ? 'text-rose-400'
                  : line.kind === 'system'
                  ? 'text-amber-300'
                  : 'text-slate-200'
              }`}
            >
              {line.text}
            </pre>
          ))}
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 px-4 py-3 bg-slate-900/90 border-t border-slate-800"
        >
          <label htmlFor={`cli-input-${lab.id}`} className="font-mono text-xs sm:text-sm text-emerald-400 font-semibold shrink-0">
            {getIosPrompt(session)}
          </label>
          <input
            id={`cli-input-${lab.id}`}
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Escribe un comando IOS (ej. enable, show ip route, ?)"
            autoComplete="off"
            spellCheck={false}
            className="flex-1 bg-transparent font-mono text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none min-w-0"
          />
          <button
            type="submit"
            className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            Ejecutar
          </button>
        </form>
      </div>

      {/* Quick command helper buttons for mobile/touch ergonomics */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Comandos sugeridos:
        </span>
        {lab.suggestedCommands.map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={() => runCommand(cmd)}
            className="px-2.5 py-1.5 rounded-lg text-xs font-mono bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/60 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors"
          >
            {cmd}
          </button>
        ))}
      </div>
    </div>
  );
}
