import type { DiagramType } from '../types/ccna';

export function NetworkGlyph({
  icon,
  className = 'w-6 h-6',
}: {
  icon: string;
  className?: string;
}) {
  switch (icon) {
    case 'router':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <circle cx="16" cy="16" r="12" stroke="currentColor" strokeWidth="2.2" />
          <path d="M10 16h12M16 10v12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M19 13l3 3-3 3M13 13l-3 3 3 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'switch':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="8" width="24" height="16" rx="3" stroke="currentColor" strokeWidth="2.2" />
          <path d="M9 13h10m0 0-2.5-2.5M19 13l-2.5 2.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M23 19H13m0 0 2.5-2.5M13 19l2.5 2.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'subnet':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="4" width="10" height="10" rx="2" stroke="currentColor" strokeWidth="2.2" />
          <rect x="18" y="4" width="10" height="10" rx="2" stroke="currentColor" strokeWidth="2.2" />
          <rect x="4" y="18" width="10" height="10" rx="2" stroke="currentColor" strokeWidth="2.2" />
          <rect x="18" y="18" width="10" height="10" rx="2" stroke="currentColor" strokeWidth="2.2" strokeDasharray="3 2" />
        </svg>
      );
    case 'route':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <circle cx="7" cy="24" r="3.5" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="25" cy="8" r="3.5" stroke="currentColor" strokeWidth="2.2" />
          <path d="M10.5 24H19a4 4 0 0 0 0-8h-6a4 4 0 0 1 0-8h8.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'wifi':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M5 13a16 16 0 0 1 22 0" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M9 17.5a10 10 0 0 1 14 0" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M13 22a4.5 4.5 0 0 1 6 0" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="16" cy="26" r="1.8" fill="currentColor" />
        </svg>
      );
    case 'services':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <rect x="5" y="5" width="22" height="8" rx="2" stroke="currentColor" strokeWidth="2.2" />
          <rect x="5" y="19" width="22" height="8" rx="2" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="10" cy="9" r="1.4" fill="currentColor" />
          <circle cx="10" cy="23" r="1.4" fill="currentColor" />
          <path d="M15 9h7M15 23h7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'shield':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 4 6 8v7c0 6.5 4.2 11.2 10 13 5.8-1.8 10-6.5 10-13V8L16 4Z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M12 16.5 14.8 19 20.5 13" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'cloud':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M9.5 24h13.2a5.3 5.3 0 0 0 .8-10.5A7.2 7.2 0 0 0 9.6 12a5.5 5.5 0 0 0-.1 12Z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      );
    case 'automation':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <rect x="10" y="10" width="12" height="12" rx="2.5" stroke="currentColor" strokeWidth="2.2" />
          <path d="M14 4v6M18 4v6M14 22v6M18 22v6M4 14h6M4 18h6M22 14h6M22 18h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <rect x="6" y="8" width="20" height="16" rx="3" stroke="currentColor" strokeWidth="2.2" />
          <path d="M6 13h20M12 18h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
  }
}

export function TopologyDiagram({
  type,
  className = 'w-full h-52',
}: {
  type: DiagramType;
  className?: string;
}) {
  const wrapClass = `${className} rounded-xl bg-slate-100/80 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-3`;

  switch (type) {
    case 'spine-leaf':
      return (
        <div className={wrapClass} role="img" aria-label="Diagrama de topología Spine-Leaf con 2 switches Spine y 4 switches Leaf">
          <svg viewBox="0 0 420 180" className="w-full h-full">
            {/* Links from every Leaf to every Spine */}
            {[70, 160, 260, 350].map((lx) =>
              [140, 280].map((sx) => (
                <line
                  key={`${lx}-${sx}`}
                  x1={sx}
                  y1={46}
                  x2={lx}
                  y2={132}
                  className="stroke-blue-400/80 dark:stroke-blue-400/60"
                  strokeWidth="2"
                />
              ))
            )}
            {/* Spine switches */}
            {[140, 280].map((sx, idx) => (
              <g key={sx}>
                <rect x={sx - 44} y="22" width="88" height="32" rx="7" className="fill-blue-600 dark:fill-blue-500" />
                <text x={sx} y="42" textAnchor="middle" className="fill-white text-[11px] font-bold font-mono">
                  SPINE {idx + 1}
                </text>
              </g>
            ))}
            {/* Leaf switches */}
            {[70, 160, 260, 350].map((lx, idx) => (
              <g key={lx}>
                <rect x={lx - 34} y="126" width="68" height="30" rx="7" className="fill-emerald-600 dark:fill-emerald-500" />
                <text x={lx} y="145" textAnchor="middle" className="fill-white text-[11px] font-bold font-mono">
                  LEAF {idx + 1}
                </text>
              </g>
            ))}
          </svg>
        </div>
      );

    case 'full-mesh':
      return (
        <div className={wrapClass} role="img" aria-label="Diagrama de topología Malla Completa con 4 nodos interconectados entre sí">
          <svg viewBox="0 0 420 180" className="w-full h-full">
            {/* All 6 edges between 4 nodes */}
            <line x1="115" y1="45" x2="305" y2="45" className="stroke-indigo-400" strokeWidth="2.2" />
            <line x1="115" y1="135" x2="305" y2="135" className="stroke-indigo-400" strokeWidth="2.2" />
            <line x1="115" y1="45" x2="115" y2="135" className="stroke-indigo-400" strokeWidth="2.2" />
            <line x1="305" y1="45" x2="305" y2="135" className="stroke-indigo-400" strokeWidth="2.2" />
            <line x1="115" y1="45" x2="305" y2="135" className="stroke-indigo-400" strokeWidth="2.2" />
            <line x1="305" y1="45" x2="115" y2="135" className="stroke-indigo-400" strokeWidth="2.2" />
            {[
              { x: 115, y: 45, label: 'R1' },
              { x: 305, y: 45, label: 'R2' },
              { x: 115, y: 135, label: 'R3' },
              { x: 305, y: 135, label: 'R4' },
            ].map((n) => (
              <g key={n.label}>
                <circle cx={n.x} cy={n.y} r="22" className="fill-indigo-600 dark:fill-indigo-500" />
                <text x={n.x} y={n.y + 4} textAnchor="middle" className="fill-white text-xs font-bold font-mono">
                  {n.label}
                </text>
              </g>
            ))}
          </svg>
        </div>
      );

    case 'network-components':
      return (
        <div className={wrapClass} role="img" aria-label="Esquema de red empresarial con Router, NGFW, Switch L2/L3 y Access Point">
          <svg viewBox="0 0 420 180" className="w-full h-full">
            <line x1="65" y1="90" x2="155" y2="90" className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="2.5" />
            <line x1="185" y1="90" x2="265" y2="90" className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="2.5" />
            <line x1="295" y1="78" x2="355" y2="48" className="stroke-cyan-500" strokeWidth="2.2" />
            <line x1="295" y1="102" x2="355" y2="132" className="stroke-emerald-500" strokeWidth="2.2" />

            <circle cx="55" cy="90" r="24" className="fill-blue-600" />
            <text x="55" y="94" textAnchor="middle" className="fill-white text-[10px] font-bold font-mono">ROUTER</text>

            <rect x="135" y="66" width="64" height="48" rx="8" className="fill-rose-600" />
            <text x="167" y="94" textAnchor="middle" className="fill-white text-[10px] font-bold font-mono">NGFW</text>

            <rect x="242" y="68" width="70" height="44" rx="8" className="fill-violet-600" />
            <text x="277" y="94" textAnchor="middle" className="fill-white text-[10px] font-bold font-mono">SW L2/L3</text>

            <rect x="342" y="28" width="62" height="36" rx="8" className="fill-cyan-600" />
            <text x="373" y="50" textAnchor="middle" className="fill-white text-[10px] font-bold font-mono">AP/WLC</text>

            <rect x="342" y="114" width="62" height="36" rx="8" className="fill-emerald-600" />
            <text x="373" y="136" textAnchor="middle" className="fill-white text-[10px] font-bold font-mono">HOSTS</text>
          </svg>
        </div>
      );

    case 'fiber-copper':
      return (
        <div className={wrapClass} role="img" aria-label="Comparativa de fibra óptica monomodo, multimodo y cable de cobre UTP">
          <svg viewBox="0 0 420 180" className="w-full h-full">
            <rect x="20" y="22" width="380" height="38" rx="8" className="fill-amber-500/15 stroke-amber-500/50" strokeWidth="1.5" />
            <line x1="40" y1="41" x2="210" y2="41" className="stroke-amber-500" strokeWidth="3" />
            <text x="225" y="45" className="fill-slate-800 dark:fill-slate-200 text-[11px] font-semibold">Fibra Monomodo (SMF · 9µm · km)</text>

            <rect x="20" y="72" width="380" height="38" rx="8" className="fill-cyan-500/15 stroke-cyan-500/50" strokeWidth="1.5" />
            <path d="M40 91 Q70 80 100 91 T160 91 T210 91" fill="none" className="stroke-cyan-500" strokeWidth="2.5" />
            <text x="225" y="95" className="fill-slate-800 dark:fill-slate-200 text-[11px] font-semibold">Fibra Multimodo (MMF · 50µm · ~500m)</text>

            <rect x="20" y="122" width="380" height="38" rx="8" className="fill-blue-500/15 stroke-blue-500/50" strokeWidth="1.5" />
            <path d="M40 141 L55 135 L70 147 L85 135 L100 147 L115 135 L130 147 L145 141" fill="none" className="stroke-blue-500" strokeWidth="2.5" />
            <text x="225" y="145" className="fill-slate-800 dark:fill-slate-200 text-[11px] font-semibold">Cobre UTP/STP (RJ-45 · PoE · 100m)</text>
          </svg>
        </div>
      );

    case 'osi-encapsulation':
      return (
        <div className={wrapClass} role="img" aria-label="Encapsulamiento de PDUs desde Datos hasta Trama y Bits">
          <svg viewBox="0 0 420 180" className="w-full h-full">
            {[
              { y: 16, w: 120, x: 150, label: 'L7-L5 · Datos', cls: 'fill-blue-600' },
              { y: 50, w: 180, x: 120, label: 'L4 · TCP/UDP | Segmento', cls: 'fill-violet-600' },
              { y: 84, w: 240, x: 90, label: 'L3 · IP Header | Paquete', cls: 'fill-emerald-600' },
              { y: 118, w: 310, x: 55, label: 'L2 · MAC | Trama | FCS', cls: 'fill-amber-600' },
              { y: 152, w: 360, x: 30, label: 'L1 · 0101100100101011 (Bits)', cls: 'fill-slate-700 dark:fill-slate-600' },
            ].map((row) => (
              <g key={row.label}>
                <rect x={row.x} y={row.y} width={row.w} height="26" rx="6" className={row.cls} />
                <text x="210" y={row.y + 17} textAnchor="middle" className="fill-white text-[11px] font-mono font-semibold">
                  {row.label}
                </text>
              </g>
            ))}
          </svg>
        </div>
      );

    case 'vlan-trunk':
      return (
        <div className={wrapClass} role="img" aria-label="Enlace Trunk IEEE 802.1Q entre dos switches transportando VLAN 10, VLAN 20 y VLAN Nativa">
          <svg viewBox="0 0 420 180" className="w-full h-full">
            <line x1="95" y1="90" x2="325" y2="90" className="stroke-violet-500" strokeWidth="5" strokeDasharray="8 4" />
            <rect x="20" y="64" width="76" height="52" rx="8" className="fill-violet-600" />
            <text x="58" y="94" textAnchor="middle" className="fill-white text-xs font-bold font-mono">SW1</text>

            <rect x="324" y="64" width="76" height="52" rx="8" className="fill-violet-600" />
            <text x="362" y="94" textAnchor="middle" className="fill-white text-xs font-bold font-mono">SW2</text>

            <rect x="132" y="28" width="156" height="24" rx="5" className="fill-blue-600" />
            <text x="210" y="44" textAnchor="middle" className="fill-white text-[10px] font-mono font-bold">Tag 802.1Q · VLAN 10</text>

            <rect x="132" y="60" width="156" height="24" rx="5" className="fill-emerald-600" />
            <text x="210" y="76" textAnchor="middle" className="fill-white text-[10px] font-mono font-bold">Tag 802.1Q · VLAN 20</text>

            <rect x="132" y="108" width="156" height="24" rx="5" className="fill-amber-600" />
            <text x="210" y="124" textAnchor="middle" className="fill-white text-[10px] font-mono font-bold">Sin Tag · Nativa 99</text>
          </svg>
        </div>
      );

    case 'router-on-a-stick':
      return (
        <div className={wrapClass} role="img" aria-label="Arquitectura Router-on-a-Stick con subinterfaces dot1Q hacia un switch Trunk">
          <svg viewBox="0 0 420 180" className="w-full h-full">
            <line x1="210" y1="54" x2="210" y2="112" className="stroke-amber-500" strokeWidth="4" />
            <line x1="175" y1="136" x2="90" y2="152" className="stroke-blue-500" strokeWidth="2.5" />
            <line x1="245" y1="136" x2="330" y2="152" className="stroke-emerald-500" strokeWidth="2.5" />

            <circle cx="210" cy="34" r="24" className="fill-amber-600" />
            <text x="210" y="38" textAnchor="middle" className="fill-white text-[11px] font-bold font-mono">R1</text>

            <text x="292" y="74" className="fill-slate-700 dark:fill-slate-300 text-[10px] font-mono">Gi0/0.10 (VLAN 10)</text>
            <text x="292" y="90" className="fill-slate-700 dark:fill-slate-300 text-[10px] font-mono">Gi0/0.20 (VLAN 20)</text>
            <text x="130" y="84" className="fill-amber-700 dark:fill-amber-300 text-[10px] font-mono font-bold">802.1Q Trunk</text>

            <rect x="165" y="110" width="90" height="34" rx="7" className="fill-violet-600" />
            <text x="210" y="131" textAnchor="middle" className="fill-white text-xs font-bold font-mono">SW-L2</text>

            <rect x="26" y="138" width="76" height="28" rx="6" className="fill-blue-600" />
            <text x="64" y="156" textAnchor="middle" className="fill-white text-[10px] font-mono font-bold">VLAN 10</text>

            <rect x="318" y="138" width="76" height="28" rx="6" className="fill-emerald-600" />
            <text x="356" y="156" textAnchor="middle" className="fill-white text-[10px] font-mono font-bold">VLAN 20</text>
          </svg>
        </div>
      );

    case 'wlan-capwap':
      return (
        <div className={wrapClass} role="img" aria-label="Arquitectura Split-MAC con AP Ligero y túneles CAPWAP UDP 5246 y 5247 hacia WLC">
          <svg viewBox="0 0 420 180" className="w-full h-full">
            <path d="M112 72 Q210 38 308 72" fill="none" className="stroke-cyan-500" strokeWidth="3" strokeDasharray="6 3" />
            <path d="M112 108 Q210 142 308 108" fill="none" className="stroke-emerald-500" strokeWidth="3" />

            <rect x="26" y="64" width="88" height="52" rx="10" className="fill-cyan-600" />
            <text x="70" y="86" textAnchor="middle" className="fill-white text-xs font-bold font-mono">LAP (AP)</text>
            <text x="70" y="102" textAnchor="middle" className="fill-cyan-100 text-[9px] font-mono">Radio RF</text>

            <rect x="306" y="64" width="88" height="52" rx="10" className="fill-indigo-600" />
            <text x="350" y="86" textAnchor="middle" className="fill-white text-xs font-bold font-mono">WLC</text>
            <text x="350" y="102" textAnchor="middle" className="fill-indigo-100 text-[9px] font-mono">Controlador</text>

            <text x="210" y="42" textAnchor="middle" className="fill-cyan-700 dark:fill-cyan-300 text-[10px] font-mono font-bold">
              CAPWAP Control · UDP 5246 (DTLS)
            </text>
            <text x="210" y="148" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[10px] font-mono font-bold">
              CAPWAP Datos · UDP 5247
            </text>
          </svg>
        </div>
      );

    case 'hsrp-redundancy':
      return (
        <div className={wrapClass} role="img" aria-label="Redundancia HSRP con Router Activo, Router Standby e IP Virtual compartida">
          <svg viewBox="0 0 420 180" className="w-full h-full">
            <line x1="125" y1="62" x2="210" y2="122" className="stroke-emerald-500" strokeWidth="3" />
            <line x1="295" y1="62" x2="210" y2="122" className="stroke-slate-400" strokeWidth="2.5" strokeDasharray="5 4" />
            <line x1="155" y1="45" x2="265" y2="45" className="stroke-teal-500" strokeWidth="2" />

            <rect x="65" y="22" width="94" height="44" rx="8" className="fill-emerald-600" />
            <text x="112" y="42" textAnchor="middle" className="fill-white text-[11px] font-bold font-mono">R1 ACTIVE</text>
            <text x="112" y="56" textAnchor="middle" className="fill-emerald-100 text-[9px] font-mono">Prio 120</text>

            <rect x="261" y="22" width="94" height="44" rx="8" className="fill-slate-600" />
            <text x="308" y="42" textAnchor="middle" className="fill-white text-[11px] font-bold font-mono">R2 STANDBY</text>
            <text x="308" y="56" textAnchor="middle" className="fill-slate-200 text-[9px] font-mono">Prio 100</text>

            <rect x="132" y="114" width="156" height="44" rx="8" className="fill-teal-600" />
            <text x="210" y="133" textAnchor="middle" className="fill-white text-[10px] font-bold font-mono">Virtual Gateway HSRP</text>
            <text x="210" y="148" textAnchor="middle" className="fill-teal-100 text-[10px] font-mono">192.168.1.254</text>
          </svg>
        </div>
      );

    case 'sdn-planes':
      return (
        <div className={wrapClass} role="img" aria-label="Arquitectura SDN con APIs Northbound REST, Controlador Central y APIs Southbound">
          <svg viewBox="0 0 420 180" className="w-full h-full">
            <rect x="90" y="14" width="240" height="30" rx="7" className="fill-fuchsia-600" />
            <text x="210" y="33" textAnchor="middle" className="fill-white text-[11px] font-bold font-mono">Aplicaciones · Scripts · Ansible</text>

            <text x="210" y="61" textAnchor="middle" className="fill-fuchsia-700 dark:fill-fuchsia-300 text-[10px] font-mono font-bold">
              ↕ Northbound API (REST / JSON)
            </text>

            <rect x="105" y="70" width="210" height="36" rx="8" className="fill-indigo-600" />
            <text x="210" y="92" textAnchor="middle" className="fill-white text-[11px] font-bold font-mono">Controlador SDN (Catalyst Center)</text>

            <text x="210" y="124" textAnchor="middle" className="fill-indigo-700 dark:fill-indigo-300 text-[10px] font-mono font-bold">
              ↕ Southbound API (NETCONF / OpenFlow)
            </text>

            {[90, 210, 330].map((x, i) => (
              <g key={x}>
                <rect x={x - 42} y="134" width="84" height="30" rx="6" className="fill-slate-700 dark:fill-slate-600" />
                <text x={x} y="153" textAnchor="middle" className="fill-white text-[10px] font-mono font-bold">
                  DATA PLANE {i + 1}
                </text>
              </g>
            ))}
          </svg>
        </div>
      );

    default:
      // Generic clean networking schematic for remaining types (ipv4-subnet, ipv6-structure, switch-cam, stp-root, ospf-area, dhcp-dora, nat-pat, acl-filter)
      return (
        <div className={wrapClass} role="img" aria-label={`Esquema visual de ${type}`}>
          <svg viewBox="0 0 420 180" className="w-full h-full">
            <line x1="95" y1="90" x2="205" y2="90" className="stroke-blue-500" strokeWidth="3" />
            <line x1="215" y1="90" x2="325" y2="90" className="stroke-emerald-500" strokeWidth="3" />
            <rect x="28" y="64" width="76" height="52" rx="9" className="fill-blue-600" />
            <text x="66" y="94" textAnchor="middle" className="fill-white text-[11px] font-mono font-bold">ORIGEN</text>

            <circle cx="210" cy="90" r="34" className="fill-indigo-600" />
            <text x="210" y="88" textAnchor="middle" className="fill-white text-[10px] font-mono font-bold">
              {type.toUpperCase().slice(0, 10)}
            </text>
            <text x="210" y="102" textAnchor="middle" className="fill-indigo-200 text-[9px] font-mono">
              CCNA 200-301
            </text>

            <rect x="316" y="64" width="76" height="52" rx="9" className="fill-emerald-600" />
            <text x="354" y="94" textAnchor="middle" className="fill-white text-[11px] font-mono font-bold">DESTINO</text>
          </svg>
        </div>
      );
  }
}
