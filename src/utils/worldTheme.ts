import type { WorldAccent } from '../types/ccna';

export interface AccentPalette {
  solidBg: string;
  solidHover: string;
  solidBorderBottom: string;
  softBg: string;
  text: string;
  border: string;
  ring: string;
  progressBar: string;
  gradientBanner: string;
}

export const WORLD_ACCENTS: Record<WorldAccent, AccentPalette> = {
  blue: {
    solidBg: 'bg-blue-600 dark:bg-blue-500',
    solidHover: 'hover:bg-blue-700 dark:hover:bg-blue-400',
    solidBorderBottom: 'border-b-blue-800 dark:border-b-blue-700',
    softBg: 'bg-blue-50 dark:bg-blue-950/50',
    text: 'text-blue-700 dark:text-blue-300',
    border: 'border-blue-200 dark:border-blue-800/70',
    ring: 'focus-visible:ring-blue-500',
    progressBar: 'bg-blue-600 dark:bg-blue-400',
    gradientBanner: 'from-blue-600 to-indigo-600',
  },
  emerald: {
    solidBg: 'bg-emerald-600 dark:bg-emerald-500',
    solidHover: 'hover:bg-emerald-700 dark:hover:bg-emerald-400',
    solidBorderBottom: 'border-b-emerald-800 dark:border-b-emerald-700',
    softBg: 'bg-emerald-50 dark:bg-emerald-950/50',
    text: 'text-emerald-700 dark:text-emerald-300',
    border: 'border-emerald-200 dark:border-emerald-800/70',
    ring: 'focus-visible:ring-emerald-500',
    progressBar: 'bg-emerald-600 dark:bg-emerald-400',
    gradientBanner: 'from-emerald-600 to-teal-600',
  },
  violet: {
    solidBg: 'bg-violet-600 dark:bg-violet-500',
    solidHover: 'hover:bg-violet-700 dark:hover:bg-violet-400',
    solidBorderBottom: 'border-b-violet-800 dark:border-b-violet-700',
    softBg: 'bg-violet-50 dark:bg-violet-950/50',
    text: 'text-violet-700 dark:text-violet-300',
    border: 'border-violet-200 dark:border-violet-800/70',
    ring: 'focus-visible:ring-violet-500',
    progressBar: 'bg-violet-600 dark:bg-violet-400',
    gradientBanner: 'from-violet-600 to-purple-600',
  },
  amber: {
    solidBg: 'bg-amber-600 dark:bg-amber-500',
    solidHover: 'hover:bg-amber-700 dark:hover:bg-amber-400',
    solidBorderBottom: 'border-b-amber-800 dark:border-b-amber-700',
    softBg: 'bg-amber-50 dark:bg-amber-950/50',
    text: 'text-amber-700 dark:text-amber-300',
    border: 'border-amber-200 dark:border-amber-800/70',
    ring: 'focus-visible:ring-amber-500',
    progressBar: 'bg-amber-600 dark:bg-amber-400',
    gradientBanner: 'from-amber-600 to-orange-600',
  },
  cyan: {
    solidBg: 'bg-cyan-600 dark:bg-cyan-500',
    solidHover: 'hover:bg-cyan-700 dark:hover:bg-cyan-400',
    solidBorderBottom: 'border-b-cyan-800 dark:border-b-cyan-700',
    softBg: 'bg-cyan-50 dark:bg-cyan-950/50',
    text: 'text-cyan-700 dark:text-cyan-300',
    border: 'border-cyan-200 dark:border-cyan-800/70',
    ring: 'focus-visible:ring-cyan-500',
    progressBar: 'bg-cyan-600 dark:bg-cyan-400',
    gradientBanner: 'from-cyan-600 to-sky-600',
  },
  rose: {
    solidBg: 'bg-rose-600 dark:bg-rose-500',
    solidHover: 'hover:bg-rose-700 dark:hover:bg-rose-400',
    solidBorderBottom: 'border-b-rose-800 dark:border-b-rose-700',
    softBg: 'bg-rose-50 dark:bg-rose-950/50',
    text: 'text-rose-700 dark:text-rose-300',
    border: 'border-rose-200 dark:border-rose-800/70',
    ring: 'focus-visible:ring-rose-500',
    progressBar: 'bg-rose-600 dark:bg-rose-400',
    gradientBanner: 'from-rose-600 to-pink-600',
  },
  indigo: {
    solidBg: 'bg-indigo-600 dark:bg-indigo-500',
    solidHover: 'hover:bg-indigo-700 dark:hover:bg-indigo-400',
    solidBorderBottom: 'border-b-indigo-800 dark:border-b-indigo-700',
    softBg: 'bg-indigo-50 dark:bg-indigo-950/50',
    text: 'text-indigo-700 dark:text-indigo-300',
    border: 'border-indigo-200 dark:border-indigo-800/70',
    ring: 'focus-visible:ring-indigo-500',
    progressBar: 'bg-indigo-600 dark:bg-indigo-400',
    gradientBanner: 'from-indigo-600 to-blue-700',
  },
  teal: {
    solidBg: 'bg-teal-600 dark:bg-teal-500',
    solidHover: 'hover:bg-teal-700 dark:hover:bg-teal-400',
    solidBorderBottom: 'border-b-teal-800 dark:border-b-teal-700',
    softBg: 'bg-teal-50 dark:bg-teal-950/50',
    text: 'text-teal-700 dark:text-teal-300',
    border: 'border-teal-200 dark:border-teal-800/70',
    ring: 'focus-visible:ring-teal-500',
    progressBar: 'bg-teal-600 dark:bg-teal-400',
    gradientBanner: 'from-teal-600 to-emerald-600',
  },
  fuchsia: {
    solidBg: 'bg-fuchsia-600 dark:bg-fuchsia-500',
    solidHover: 'hover:bg-fuchsia-700 dark:hover:bg-fuchsia-400',
    solidBorderBottom: 'border-b-fuchsia-800 dark:border-b-fuchsia-700',
    softBg: 'bg-fuchsia-50 dark:bg-fuchsia-950/50',
    text: 'text-fuchsia-700 dark:text-fuchsia-300',
    border: 'border-fuchsia-200 dark:border-fuchsia-800/70',
    ring: 'focus-visible:ring-fuchsia-500',
    progressBar: 'bg-fuchsia-600 dark:bg-fuchsia-400',
    gradientBanner: 'from-fuchsia-600 to-violet-600',
  },
};
