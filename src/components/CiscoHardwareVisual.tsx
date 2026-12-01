import type { CatalogDevice } from '../types/ccna';

export function CiscoHardwareVisual({
  type,
  name,
}: {
  type: CatalogDevice['visualType'];
  name: string;
}) {
  switch (type) {
    case 'switch-24':
    case 'switch-48': {
      const banks = type === 'switch-48' ? 4 : 2;
      return (
        <div
          className="w-full h-36 rounded-xl bg-slate-900 border border-slate-800 p-3 flex flex-col justify-center"
          role="img"
          aria-label={`Panel frontal ilustrativo de ${name}`}
        >
          <svg viewBox="0 0 420 100" className="w-full h-full">
            {/* Chassis body */}
            <rect x="12" y="16" width="396" height="68" rx="6" className="fill-slate-800 stroke-slate-600" strokeWidth="1.5" />
            {/* Rack ears */}
            <rect x="4" y="24" width="8" height="52" rx="2" className="fill-slate-600" />
            <rect x="408" y="24" width="8" height="52" rx="2" className="fill-slate-600" />
            {/* Left status LEDs */}
            <circle cx="28" cy="34" r="3" className="fill-emerald-400" />
            <circle cx="28" cy="46" r="3" className="fill-blue-400" />
            <circle cx="28" cy="58" r="3" className="fill-amber-400" />
            <text x="28" y="74" textAnchor="middle" className="fill-slate-400 text-[7px] font-mono">LED</text>

            {/* RJ-45 Port Banks */}
            {Array.from({ length: banks }).map((_, bankIdx) => {
              const bx = 54 + bankIdx * (banks === 4 ? 64 : 112);
              const cols = 6;
              return (
                <g key={bankIdx}>
                  {Array.from({ length: cols }).map((__, c) => (
                    <g key={c}>
                      <rect x={bx + c * 9.5} y="28" width="7.5" height="14" rx="1.5" className="fill-slate-950 stroke-slate-500" strokeWidth="0.9" />
                      <rect x={bx + c * 9.5} y="47" width="7.5" height="14" rx="1.5" className="fill-slate-950 stroke-slate-500" strokeWidth="0.9" />
                    </g>
                  ))}
                </g>
              );
            })}

            {/* Right SFP/SFP+ Uplink module */}
            <rect x="322" y="23" width="76" height="54" rx="4" className="fill-slate-900 stroke-cyan-500/70" strokeWidth="1.4" />
            {[0, 1, 2, 3].map((u) => (
              <rect key={u} x={330 + u * 16} y="34" width="12" height="22" rx="2" className="fill-cyan-500/20 stroke-cyan-400" strokeWidth="1.2" />
            ))}
            <text x="360" y="70" textAnchor="middle" className="fill-cyan-300 text-[8px] font-mono font-bold">
              SFP+ UPLINKS
            </text>
          </svg>
        </div>
      );
    }

    case 'switch-compact':
      return (
        <div
          className="w-full h-36 rounded-xl bg-slate-900 border border-slate-800 p-3 flex flex-col justify-center"
          role="img"
          aria-label={`Panel frontal compacto de ${name}`}
        >
          <svg viewBox="0 0 420 100" className="w-full h-full">
            <rect x="75" y="18" width="270" height="64" rx="8" className="fill-slate-800 stroke-teal-500/70" strokeWidth="1.8" />
            <circle cx="96" cy="38" r="3.5" className="fill-emerald-400" />
            <circle cx="96" cy="54" r="3.5" className="fill-teal-400" />
            {Array.from({ length: 8 }).map((_, idx) => (
              <rect key={idx} x={118 + idx * 18} y="34" width="13" height="26" rx="2" className="fill-slate-950 stroke-slate-500" strokeWidth="1.1" />
            ))}
            <rect x="274" y="30" width="56" height="36" rx="4" className="fill-slate-900 stroke-cyan-400/70" strokeWidth="1.2" />
            <rect x="282" y="38" width="16" height="20" rx="2" className="fill-cyan-500/25 stroke-cyan-400" strokeWidth="1.2" />
            <rect x="304" y="38" width="16" height="20" rx="2" className="fill-cyan-500/25 stroke-cyan-400" strokeWidth="1.2" />
            <text x="210" y="75" textAnchor="middle" className="fill-teal-300 text-[8px] font-mono font-bold">
              FANLESS COMPACT · 8–12P + 2x SFP+
            </text>
          </svg>
        </div>
      );

    case 'router-1u':
    case 'router-asr':
      return (
        <div
          className="w-full h-36 rounded-xl bg-slate-900 border border-slate-800 p-3 flex flex-col justify-center"
          role="img"
          aria-label={`Panel frontal de router ${name}`}
        >
          <svg viewBox="0 0 420 100" className="w-full h-full">
            <rect x="12" y="16" width="396" height="68" rx="6" className="fill-slate-800 stroke-blue-500/70" strokeWidth="1.6" />
            {/* Modular NIM / SPA bays */}
            <rect x="24" y="26" width="112" height="48" rx="4" className="fill-slate-900 stroke-slate-600" strokeWidth="1.2" />
            <text x="80" y="54" textAnchor="middle" className="fill-slate-400 text-[9px] font-mono">
              {type === 'router-asr' ? 'BAHÍA SPA / QFP' : 'RANURA NIM 0/1'}
            </text>
            <rect x="146" y="26" width="96" height="48" rx="4" className="fill-slate-900 stroke-slate-600" strokeWidth="1.2" />
            <text x="194" y="54" textAnchor="middle" className="fill-slate-400 text-[9px] font-mono">
              {type === 'router-asr' ? '6x SFP 1G' : 'CONSOLA / USB'}
            </text>
            {/* WAN Ports */}
            <rect x="254" y="26" width="142" height="48" rx="4" className="fill-slate-900 stroke-blue-400/70" strokeWidth="1.2" />
            {[0, 1, 2, 3].map((p) => (
              <rect key={p} x={266 + p * 30} y="34" width="20" height="20" rx="2.5" className="fill-blue-500/20 stroke-blue-400" strokeWidth="1.2" />
            ))}
            <circle cx="276" cy="65" r="3" className="fill-emerald-400" />
            <circle cx="290" cy="65" r="3" className="fill-amber-400" />
            <text x="348" y="68" textAnchor="middle" className="fill-blue-300 text-[8px] font-mono font-bold">
              WAN GE / 10G
            </text>
          </svg>
        </div>
      );

    case 'firewall-1u':
      return (
        <div
          className="w-full h-36 rounded-xl bg-slate-900 border border-slate-800 p-3 flex flex-col justify-center"
          role="img"
          aria-label={`Panel frontal de firewall ${name}`}
        >
          <svg viewBox="0 0 420 100" className="w-full h-full">
            <rect x="14" y="18" width="392" height="64" rx="6" className="fill-slate-800 stroke-rose-500/75" strokeWidth="1.8" />
            {/* Security status LEDs */}
            <circle cx="34" cy="36" r="3.5" className="fill-emerald-400" />
            <circle cx="34" cy="50" r="3.5" className="fill-rose-400" />
            <circle cx="34" cy="64" r="3.5" className="fill-cyan-400" />
            <text x="64" y="40" className="fill-slate-300 text-[8px] font-mono">PWR / STAT</text>
            <text x="64" y="53" className="fill-rose-300 text-[8px] font-mono">IPS / THREAT</text>
            <text x="64" y="66" className="fill-cyan-300 text-[8px] font-mono">VPN / HA</text>

            {/* RJ45 interfaces */}
            {Array.from({ length: 8 }).map((_, idx) => (
              <rect key={idx} x={142 + idx * 20} y="34" width="14" height="24" rx="2" className="fill-slate-950 stroke-rose-400/70" strokeWidth="1.1" />
            ))}
            {/* SFP perimeter */}
            <rect x="312" y="28" width="80" height="44" rx="4" className="fill-slate-900 stroke-rose-400/60" strokeWidth="1.2" />
            {[0, 1, 2, 3].map((s) => (
              <rect key={s} x={320 + s * 17} y="38" width="12" height="22" rx="2" className="fill-rose-500/20 stroke-rose-400" strokeWidth="1.1" />
            ))}
          </svg>
        </div>
      );

    case 'ap-ceiling':
      return (
        <div
          className="w-full h-36 rounded-xl bg-slate-900 border border-slate-800 p-3 flex flex-col justify-center"
          role="img"
          aria-label={`Vista superior de Access Point ${name}`}
        >
          <svg viewBox="0 0 420 100" className="w-full h-full">
            {/* RF arcs */}
            <path d="M126 26 A45 45 0 0 0 126 74" fill="none" className="stroke-cyan-400/60" strokeWidth="2" />
            <path d="M108 18 A62 62 0 0 0 108 82" fill="none" className="stroke-cyan-400/35" strokeWidth="2" />
            <path d="M294 26 A45 45 0 0 1 294 74" fill="none" className="stroke-cyan-400/60" strokeWidth="2" />
            <path d="M312 18 A62 62 0 0 1 312 82" fill="none" className="stroke-cyan-400/35" strokeWidth="2" />
            {/* Square ceiling AP chassis */}
            <rect x="155" y="12" width="110" height="76" rx="14" className="fill-slate-100 dark:fill-slate-200 stroke-cyan-500" strokeWidth="2" />
            {/* Signature Cisco status LED */}
            <circle cx="210" cy="46" r="6" className="fill-blue-500" />
            <text x="210" y="72" textAnchor="middle" className="fill-slate-700 text-[8px] font-mono font-bold">
              LED AZUL = CLIENTES
            </text>
          </svg>
        </div>
      );

    case 'wlc-compact':
    default:
      return (
        <div
          className="w-full h-36 rounded-xl bg-slate-900 border border-slate-800 p-3 flex flex-col justify-center"
          role="img"
          aria-label={`Panel frontal de controlador o servidor ${name}`}
        >
          <svg viewBox="0 0 420 100" className="w-full h-full">
            <rect x="38" y="18" width="344" height="64" rx="7" className="fill-slate-800 stroke-amber-400/75" strokeWidth="1.6" />
            <circle cx="62" cy="40" r="3.5" className="fill-emerald-400" />
            <circle cx="62" cy="56" r="3.5" className="fill-amber-400" />
            <rect x="86" y="30" width="120" height="40" rx="4" className="fill-slate-900 stroke-slate-600" strokeWidth="1.2" />
            <text x="146" y="54" textAnchor="middle" className="fill-amber-300 text-[9px] font-mono font-bold">
              {type === 'wlc-compact' ? 'WLC · CAPWAP / SSO' : 'AAA · RADIUS / TACACS+'}
            </text>
            {[0, 1, 2, 3].map((p) => (
              <rect key={p} x={228 + p * 34} y="34" width="22" height="28" rx="3" className="fill-amber-500/20 stroke-amber-400" strokeWidth="1.2" />
            ))}
          </svg>
        </div>
      );
  }
}
