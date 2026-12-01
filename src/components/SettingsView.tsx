import { useState } from 'react';
import {
  Download,
  FileJson,
  Moon,
  RotateCcw,
  Sun,
  Unlock,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { UserSettings, UserState } from '../types/ccna';

interface SettingsViewProps {
  userState: UserState;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onUpdateName: (name: string) => void;
  onResetProgress: () => void;
  onImportState: (jsonText: string) => boolean;
}

export function SettingsView({
  userState,
  onUpdateSettings,
  onUpdateName,
  onResetProgress,
  onImportState,
}: SettingsViewProps) {
  const [nameDraft, setNameDraft] = useState(userState.name);
  const [confirmReset, setConfirmReset] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(userState, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'packetpath-ccna-progreso.json';
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage('Progreso exportado como archivo JSON.');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportState(String(reader.result ?? ''));
      setStatusMessage(
        ok
          ? 'Progreso importado correctamente.'
          : 'El archivo JSON no tiene un formato válido de PacketPath.'
      );
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
          Ajustes y Personalización
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Todos tus datos viven exclusivamente en el navegador (localStorage). Cero anuncios y cero rastreadores.
        </p>
      </div>

      {statusMessage && (
        <div
          role="status"
          className="rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 px-4 py-3 text-sm font-medium text-blue-900 dark:text-blue-200"
        >
          {statusMessage}
        </div>
      )}

      {/* Profile & Preferences */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Preferencias de Aprendizaje
        </h2>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 space-y-1.5">
            <label
              htmlFor="settings-name"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Nombre en el perfil y ranking local
            </label>
            <input
              id="settings-name"
              type="text"
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              maxLength={32}
              className="w-full px-4 py-2.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              onUpdateName(nameDraft.trim() || 'Estudiante CCNA');
              setStatusMessage('Nombre actualizado.');
            }}
            className="btn-tactile self-end px-5 py-2.5 min-h-[44px] rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm"
          >
            Guardar
          </button>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {/* Theme */}
          <div className="py-4 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                Apariencia (Claro / Oscuro)
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Cambia entre tema claro luminoso y tema oscuro de alto contraste.
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({
                  theme: userState.settings.theme === 'dark' ? 'light' : 'dark',
                })
              }
              className="btn-tactile inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold text-slate-900 dark:text-white whitespace-nowrap shrink-0"
            >
              {userState.settings.theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" />
                  <span>Cambiar a Claro</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-indigo-600" />
                  <span>Cambiar a Oscuro</span>
                </>
              )}
            </button>
          </div>

          {/* Sound */}
          <div className="py-4 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                Efectos de sonido
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Tonos suaves al acertar, fallar o completar lecciones.
              </div>
            </div>
            <button
              type="button"
              aria-pressed={userState.settings.soundEnabled}
              onClick={() =>
                onUpdateSettings({ soundEnabled: !userState.settings.soundEnabled })
              }
              className={`btn-tactile inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl border-2 text-sm font-semibold whitespace-nowrap shrink-0 ${
                userState.settings.soundEnabled
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
              }`}
            >
              {userState.settings.soundEnabled ? (
                <>
                  <Volume2 className="w-4 h-4" />
                  <span>Activados</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4" />
                  <span>Silenciados</span>
                </>
              )}
            </button>
          </div>

          {/* Free Study Mode */}
          <div className="py-4 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                Modo Estudio Libre (desbloquear los 9 mundos)
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Permite acceder inmediatamente a cualquier lección o quiz sin esperar el desbloqueo progresivo.
              </div>
            </div>
            <button
              type="button"
              aria-pressed={userState.settings.freeStudyMode}
              onClick={() =>
                onUpdateSettings({ freeStudyMode: !userState.settings.freeStudyMode })
              }
              className={`btn-tactile inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl border-2 text-sm font-semibold whitespace-nowrap shrink-0 ${
                userState.settings.freeStudyMode
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/50 text-blue-800 dark:text-blue-200'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
              }`}
            >
              <Unlock className="w-4 h-4" />
              <span>{userState.settings.freeStudyMode ? 'Activo' : 'Progresivo'}</span>
            </button>
          </div>

          {/* Unlimited Energy */}
          <div className="py-4 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                Energía ilimitada (sin vidas)
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Estudia a tu ritmo sin perder cargas de energía al cometer errores.
              </div>
            </div>
            <button
              type="button"
              aria-pressed={userState.settings.unlimitedEnergy}
              onClick={() =>
                onUpdateSettings({ unlimitedEnergy: !userState.settings.unlimitedEnergy })
              }
              className={`btn-tactile px-4 py-2.5 min-h-[42px] rounded-xl border-2 text-sm font-semibold whitespace-nowrap shrink-0 ${
                userState.settings.unlimitedEnergy
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
              }`}
            >
              {userState.settings.unlimitedEnergy ? 'Activada' : 'Estándar (5)'}
            </button>
          </div>
        </div>
      </section>

      {/* Backup & Reset */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Respaldo Local y Reinicio
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="btn-tactile inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:border-blue-400"
          >
            <Download className="w-4 h-4" />
            <span>Exportar progreso JSON</span>
          </button>

          <label className="btn-tactile inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:border-blue-400 cursor-pointer">
            <FileJson className="w-4 h-4" />
            <span>Importar JSON</span>
            <input
              type="file"
              accept="application/json"
              onChange={handleImportFile}
              className="sr-only"
            />
          </label>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="btn-tactile inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-rose-200 dark:border-rose-900 text-sm font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reiniciar progreso</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                  setStatusMessage('Progreso reiniciado por completo.');
                }}
                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold"
              >
                Confirmar borrado
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold"
              >
                Cancelar
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Content Authoring Guide */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Cómo añadir o editar lecciones en los JSON
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          Todo el temario está separado en 6 archivos editables dentro de <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">src/data/</code>:
        </p>
        <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-mono">
          <li>1. src/data/worlds.json — Estructura de los 9 mundos, teoría y orden de lecciones.</li>
          <li>2. src/data/exercises.json — Banco de los 9 tipos de ejercicios interactivos.</li>
          <li>3. src/data/labs.json — Escenarios de terminal Cisco IOS, interfaces y objetivos.</li>
          <li>4. src/data/gamification.json — Rangos, logros, misiones semanales y liga local.</li>
          <li>5. src/data/glosario.json — Diccionario técnico CCNA (150+ términos con tooltips).</li>
          <li>6. src/data/catalogo.json — Fichas de hardware Cisco y conceptos rápidos.</li>
        </ul>
      </section>
    </div>
  );
}
