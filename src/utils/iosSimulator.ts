import type { LabObjective, LabScenario } from '../types/ccna';

export type IosMode = 'user' | 'privileged' | 'config' | 'config-if' | 'config-vlan';

export interface IosInterfaceState {
  ip: string;
  mask: string;
  status: 'up' | 'administratively down';
  protocol: 'up' | 'down';
  vlan?: number;
  mode?: 'access' | 'trunk';
  description?: string;
}

export interface IosTerminalLine {
  id: string;
  kind: 'command' | 'output' | 'system' | 'error';
  text: string;
}

export interface IosSessionState {
  hostname: string;
  deviceType: 'router' | 'switch';
  mode: IosMode;
  activeInterface: string | null;
  activeVlan: number | null;
  interfaces: Record<string, IosInterfaceState>;
  vlans: Record<number, { name: string; status: string; ports: string[] }>;
  routes: { code: string; network: string; nextHop: string; interfaceName: string }[];
  commandHistory: string[];
  lines: IosTerminalLine[];
  completedObjectiveIds: string[];
}

export function getIosPrompt(state: IosSessionState): string {
  switch (state.mode) {
    case 'user':
      return `${state.hostname}>`;
    case 'privileged':
      return `${state.hostname}#`;
    case 'config':
      return `${state.hostname}(config)#`;
    case 'config-if':
      return `${state.hostname}(config-if)#`;
    case 'config-vlan':
      return `${state.hostname}(config-vlan)#`;
  }
}

export function createIosSession(lab: LabScenario): IosSessionState {
  const interfaces: Record<string, IosInterfaceState> = {};
  for (const [k, v] of Object.entries(lab.initialInterfaces)) {
    interfaces[k] = { ...v };
  }
  const vlans: Record<number, { name: string; status: string; ports: string[] }> = {};
  for (const [k, v] of Object.entries(lab.initialVlans)) {
    vlans[Number(k)] = { ...v, ports: [...v.ports] };
  }

  return {
    hostname: lab.deviceHostname,
    deviceType: lab.deviceType,
    mode: lab.initialMode,
    activeInterface: null,
    activeVlan: null,
    interfaces,
    vlans,
    routes: lab.initialRoutes.map((r) => ({ ...r })),
    commandHistory: [],
    lines: [
      {
        id: 'boot-1',
        kind: 'system',
        text: `Cisco IOS Software [PacketPath Sim v1.1] — ${lab.deviceHostname} (${lab.deviceType.toUpperCase()})`,
      },
      {
        id: 'boot-2',
        kind: 'system',
        text: `Escribe "?" o "help" para ver comandos disponibles.`,
      },
    ],
    completedObjectiveIds: [],
  };
}

function normalizeInterfaceName(raw: string): string {
  const low = raw.trim().toLowerCase();
  if (/^g(i|ig|igabitethernet)?0\/0$/.test(low)) return 'GigabitEthernet0/0';
  if (/^g(i|ig|igabitethernet)?0\/1$/.test(low)) return 'GigabitEthernet0/1';
  if (/^g(i|ig|igabitethernet)?0\/2$/.test(low)) return 'GigabitEthernet0/2';
  if (/^f(a|astethernet)?0\/1$/.test(low)) return 'FastEthernet0/1';
  if (/^f(a|astethernet)?0\/2$/.test(low)) return 'FastEthernet0/2';
  if (/^f(a|astethernet)?0\/5$/.test(low)) return 'FastEthernet0/5';
  return raw.trim();
}

function maskToPrefix(mask: string): number {
  const octets = mask.split('.').map(Number);
  if (octets.length !== 4 || octets.some((n) => Number.isNaN(n))) return 24;
  return octets
    .map((o) => o.toString(2).padStart(8, '0'))
    .join('')
    .split('1').length - 1;
}

function evaluateObjectives(
  state: IosSessionState,
  lastCmd: string,
  objectives: LabObjective[]
): string[] {
  const done = new Set(state.completedObjectiveIds);
  const trimmed = lastCmd.trim();

  for (const obj of objectives) {
    if (done.has(obj.id)) continue;

    if (obj.type === 'command-match' && obj.pattern) {
      const regex = new RegExp(obj.pattern, 'i');
      if (regex.test(trimmed)) {
        done.add(obj.id);
      }
    } else if (obj.type === 'state-check' && obj.stateKey && obj.expectedValue !== undefined) {
      const parts = obj.stateKey.split(':');
      if (parts[0] === 'hostname' && state.hostname === obj.expectedValue) {
        done.add(obj.id);
      } else if (parts[0] === 'interface' && parts.length === 3) {
        const iface = state.interfaces[parts[1]];
        if (iface && String(iface[parts[2] as keyof IosInterfaceState] ?? '') === obj.expectedValue) {
          done.add(obj.id);
        }
      } else if (parts[0] === 'vlan' && parts.length === 3) {
        const vlan = state.vlans[Number(parts[1])];
        if (vlan && String(vlan[parts[2] as 'name' | 'status'] ?? '') === obj.expectedValue) {
          done.add(obj.id);
        }
      } else if (parts[0] === 'route' && parts.length === 2) {
        const targetNet = parts[1];
        const found = state.routes.some(
          (r) => r.network === targetNet && r.nextHop.includes(obj.expectedValue!)
        );
        if (found) done.add(obj.id);
      }
    }
  }

  return Array.from(done);
}

export function executeIosCommand(
  prev: IosSessionState,
  rawInput: string,
  objectives: LabObjective[]
): IosSessionState {
  const cmd = rawInput.trim();
  const prompt = getIosPrompt(prev);
  const nextLines = [...prev.lines];

  const pushLine = (kind: IosTerminalLine['kind'], text: string) => {
    nextLines.push({
      id: `${Date.now()}-${nextLines.length}-${Math.random().toString(36).slice(2, 6)}`,
      kind,
      text,
    });
  };

  pushLine('command', `${prompt} ${cmd}`);

  if (!cmd) {
    return { ...prev, lines: nextLines };
  }

  const next: IosSessionState = {
    ...prev,
    interfaces: Object.fromEntries(
      Object.entries(prev.interfaces).map(([k, v]) => [k, { ...v }])
    ),
    vlans: Object.fromEntries(
      Object.entries(prev.vlans).map(([k, v]) => [Number(k), { ...v, ports: [...v.ports] }])
    ),
    routes: prev.routes.map((r) => ({ ...r })),
    commandHistory: [...prev.commandHistory, cmd],
    lines: nextLines,
    completedObjectiveIds: [...prev.completedObjectiveIds],
  };

  const low = cmd.toLowerCase();

  // Help
  if (low === '?' || low === 'help') {
    if (next.mode === 'user') {
      pushLine('output', 'Comandos modo usuario:\n  enable                  Entrar a modo EXEC privilegiado\n  ping <ip>               Probar conectividad ICMP\n  show ip interface brief Resumen de interfaces');
    } else if (next.mode === 'privileged') {
      pushLine('output', 'Comandos modo privilegiado:\n  configure terminal      Entrar a configuración global\n  show ip interface brief Resumen de interfaces\n  show ip route           Ver tabla de enrutamiento\n  show vlan brief         Ver tabla de VLANs\n  show running-config     Ver configuración activa\n  show cdp neighbors      Ver vecinos Cisco CDP\n  show spanning-tree      Ver estado STP/RSTP\n  show ip ospf neighbor   Ver vecinos OSPF\n  ping <ip>               Probar conectividad ICMP\n  disable                 Volver a modo usuario');
    } else if (next.mode === 'config') {
      pushLine('output', 'Comandos configuración global:\n  hostname <nombre>       Cambiar nombre del equipo\n  interface <nombre>      Entrar a interfaz (ej. interface g0/0)\n  vlan <id>               Crear/editar VLAN (ej. vlan 20)\n  ip route <red> <mask> <hop>  Añadir ruta estática\n  end / exit              Salir de configuración');
    } else if (next.mode === 'config-if') {
      pushLine('output', 'Comandos de interfaz:\n  ip address <ip> <mask>  Configurar IPv4\n  no shutdown             Activar interfaz\n  shutdown                Apagar interfaz\n  description <texto>     Descripción de enlace\n  switchport access vlan <id>\n  exit / end');
    } else if (next.mode === 'config-vlan') {
      pushLine('output', 'Comandos de VLAN:\n  name <nombre>           Asignar nombre a la VLAN\n  exit / end');
    }
    return next;
  }

  // Mode transitions
  if (/^en(able)?$/i.test(cmd)) {
    if (next.mode === 'user') {
      next.mode = 'privileged';
    } else {
      pushLine('system', 'Ya te encuentras en modo privilegiado.');
    }
  } else if (/^dis(able)?$/i.test(cmd) && next.mode === 'privileged') {
    next.mode = 'user';
  } else if (/^conf(igure)?\s+t(erminal)?$/i.test(cmd)) {
    if (next.mode === 'privileged') {
      next.mode = 'config';
      pushLine('output', 'Enter configuration commands, one per line. End with CNTL/Z.');
    } else {
      pushLine('error', '% Necesitas entrar primero al modo privilegiado ("enable").');
    }
  } else if (/^end$/i.test(cmd)) {
    if (next.mode !== 'user') {
      next.mode = 'privileged';
      next.activeInterface = null;
      next.activeVlan = null;
      pushLine('system', '%SYS-5-CONFIG_I: Configured from console by console');
    }
  } else if (/^exit$/i.test(cmd)) {
    if (next.mode === 'config-if' || next.mode === 'config-vlan') {
      next.mode = 'config';
      next.activeInterface = null;
      next.activeVlan = null;
    } else if (next.mode === 'config') {
      next.mode = 'privileged';
    } else if (next.mode === 'privileged') {
      next.mode = 'user';
    }
  }
  // Global Config commands
  else if (next.mode === 'config' && /^hostname\s+(\S+)$/i.test(cmd)) {
    const match = cmd.match(/^hostname\s+(\S+)$/i)!;
    next.hostname = match[1];
  } else if (next.mode === 'config' && /^int(erface)?\s+(.+)$/i.test(cmd)) {
    const match = cmd.match(/^int(erface)?\s+(.+)$/i)!;
    const ifName = normalizeInterfaceName(match[2]);
    if (!next.interfaces[ifName]) {
      next.interfaces[ifName] = {
        ip: 'unassigned',
        mask: '',
        status: 'administratively down',
        protocol: 'down',
      };
    }
    next.activeInterface = ifName;
    next.mode = 'config-if';
  } else if (next.mode === 'config' && /^vlan\s+(\d+)$/i.test(cmd)) {
    const match = cmd.match(/^vlan\s+(\d+)$/i)!;
    const vlanId = Number(match[1]);
    if (vlanId < 1 || vlanId > 4094) {
      pushLine('error', '% Rango de VLAN inválido (1-4094).');
    } else {
      if (!next.vlans[vlanId]) {
        next.vlans[vlanId] = { name: `VLAN${String(vlanId).padStart(4, '0')}`, status: 'active', ports: [] };
      }
      next.activeVlan = vlanId;
      next.mode = 'config-vlan';
    }
  } else if (
    next.mode === 'config' &&
    /^ip\s+route\s+(\d+\.\d+\.\d+\.\d+)\s+(\d+\.\d+\.\d+\.\d+)\s+(\S+)$/i.test(cmd)
  ) {
    const match = cmd.match(/^ip\s+route\s+(\d+\.\d+\.\d+\.\d+)\s+(\d+\.\d+\.\d+\.\d+)\s+(\S+)$/i)!;
    const [, net, mask, hop] = match;
    const prefix = net === '0.0.0.0' && mask === '0.0.0.0' ? 0 : maskToPrefix(mask);
    const code = prefix === 0 ? 'S*' : 'S';
    const networkStr = `${net}/${prefix}`;
    next.routes = next.routes.filter((r) => r.network !== networkStr);
    next.routes.push({
      code,
      network: networkStr,
      nextHop: `via ${hop}`,
      interfaceName: '',
    });
    pushLine('system', `Ruta estática añadida: ${code} ${networkStr} [1/0] via ${hop}`);
  }
  // VLAN config commands
  else if (next.mode === 'config-vlan' && /^name\s+(\S+)$/i.test(cmd)) {
    const match = cmd.match(/^name\s+(\S+)$/i)!;
    if (next.activeVlan !== null && next.vlans[next.activeVlan]) {
      next.vlans[next.activeVlan].name = match[1];
    }
  }
  // Interface config commands
  else if (
    next.mode === 'config-if' &&
    /^ip\s+add(ress)?\s+(\d+\.\d+\.\d+\.\d+)\s+(\d+\.\d+\.\d+\.\d+)$/i.test(cmd)
  ) {
    const match = cmd.match(/^ip\s+add(ress)?\s+(\d+\.\d+\.\d+\.\d+)\s+(\d+\.\d+\.\d+\.\d+)$/i)!;
    if (next.activeInterface && next.interfaces[next.activeInterface]) {
      next.interfaces[next.activeInterface].ip = match[2];
      next.interfaces[next.activeInterface].mask = match[3];
      pushLine('system', `IP ${match[2]} ${match[3]} asignada a ${next.activeInterface}`);
    }
  } else if (next.mode === 'config-if' && /^no\s+sh(utdown)?$/i.test(cmd)) {
    if (next.activeInterface && next.interfaces[next.activeInterface]) {
      next.interfaces[next.activeInterface].status = 'up';
      next.interfaces[next.activeInterface].protocol = 'up';
      pushLine(
        'system',
        `%LINK-3-UPDOWN: Interface ${next.activeInterface}, changed state to up\n%LINEPROTO-5-UPDOWN: Line protocol on Interface ${next.activeInterface}, changed state to up`
      );
    }
  } else if (next.mode === 'config-if' && /^sh(utdown)?$/i.test(cmd)) {
    if (next.activeInterface && next.interfaces[next.activeInterface]) {
      next.interfaces[next.activeInterface].status = 'administratively down';
      next.interfaces[next.activeInterface].protocol = 'down';
      pushLine('system', `%LINK-5-CHANGED: Interface ${next.activeInterface}, changed state to administratively down`);
    }
  } else if (next.mode === 'config-if' && /^desc(ription)?\s+(.+)$/i.test(cmd)) {
    const match = cmd.match(/^desc(ription)?\s+(.+)$/i)!;
    if (next.activeInterface && next.interfaces[next.activeInterface]) {
      next.interfaces[next.activeInterface].description = match[2].trim();
    }
  } else if (next.mode === 'config-if' && /^switchport\s+access\s+vlan\s+(\d+)$/i.test(cmd)) {
    const match = cmd.match(/^switchport\s+access\s+vlan\s+(\d+)$/i)!;
    const vid = Number(match[1]);
    if (next.activeInterface && next.interfaces[next.activeInterface]) {
      next.interfaces[next.activeInterface].vlan = vid;
      next.interfaces[next.activeInterface].mode = 'access';
      if (!next.vlans[vid]) {
        next.vlans[vid] = { name: `VLAN${String(vid).padStart(4, '0')}`, status: 'active', ports: [] };
      }
      if (!next.vlans[vid].ports.includes(next.activeInterface)) {
        next.vlans[vid].ports.push(next.activeInterface);
      }
    }
  }
  // EXEC / Show commands (also support "do show ..." in config modes)
  else if (/^(do\s+)?sh(ow)?\s+ip\s+int(erface)?\s+br(ief)?$/i.test(cmd)) {
    const header = 'Interface              IP-Address      OK? Method Status                Protocol';
    const rows = Object.entries(next.interfaces).map(([name, info]) => {
      return `${name.padEnd(22)} ${info.ip.padEnd(15)} YES manual ${info.status.padEnd(21)} ${info.protocol}`;
    });
    pushLine('output', [header, ...rows].join('\n'));
  } else if (/^(do\s+)?sh(ow)?\s+ip\s+ro(ute)?$/i.test(cmd)) {
    const header =
      'Codes: C - connected, S - static, O - OSPF, * - candidate default\n\nGateway of last resort is ' +
      (next.routes.some((r) => r.code === 'S*') ? 'set' : 'not set') +
      '\n';
    const rows = next.routes.map(
      (r) => `${r.code.padEnd(4)} ${r.network.padEnd(18)} ${r.nextHop}${r.interfaceName ? `, ${r.interfaceName}` : ''}`
    );
    pushLine('output', header + (rows.length ? rows.join('\n') : '(Sin rutas configuradas)'));
  } else if (/^(do\s+)?sh(ow)?\s+vlan\s+br(ief)?$/i.test(cmd)) {
    const header = 'VLAN Name                             Status    Ports\n---- -------------------------------- --------- -------------------------------';
    const rows = Object.entries(next.vlans)
      .sort(([a], [b]) => Number(a) - Number(b))
      .map(([id, v]) => `${id.padEnd(4)} ${v.name.padEnd(32)} ${v.status.padEnd(9)} ${v.ports.join(', ')}`);
    pushLine('output', [header, ...rows].join('\n'));
  } else if (/^(do\s+)?sh(ow)?\s+run(ning-config)?$/i.test(cmd)) {
    const linesOut = [
      'Building configuration...',
      `hostname ${next.hostname}`,
      'ip ssh version 2',
      '!',
    ];
    for (const [ifName, info] of Object.entries(next.interfaces)) {
      linesOut.push(`interface ${ifName}`);
      if (info.description) linesOut.push(` description ${info.description}`);
      if (info.ip !== 'unassigned' && info.mask) linesOut.push(` ip address ${info.ip} ${info.mask}`);
      linesOut.push(info.status === 'up' ? ' no shutdown' : ' shutdown');
      linesOut.push('!');
    }
    for (const r of next.routes.filter((rt) => rt.code.startsWith('S'))) {
      linesOut.push(`ip route ${r.network} ${r.nextHop}`);
    }
    linesOut.push('line vty 0 4\n login local\n transport input ssh\nend');
    pushLine('output', linesOut.join('\n'));
  } else if (/^(do\s+)?sh(ow)?\s+cdp\s+nei(ghbors)?$/i.test(cmd)) {
    pushLine(
      'output',
      'Device ID        Local Intrfce     Holdtme    Capability  Platform    Port ID\n' +
        'WLC-9800         Gig 0/1           154        H           C9800-CL    Gig 0/0\n' +
        'AP-PISO2         Fas 0/5           138        T B         AIR-AP2802  Gig 0'
    );
  } else if (/^(do\s+)?sh(ow)?\s+sp(anning-tree)?$/i.test(cmd)) {
    pushLine(
      'output',
      'VLAN0001\n  Spanning tree enabled protocol rstp\n  Root ID    Priority    24577\n             Address     001a.2b3c.4d5e\n             Cost        4\n             Port        1 (GigabitEthernet0/1)\n  Interface           Role Sts Cost      Prio.Nbr Type\n  ------------------- ---- --- --------- -------- -----\n  Gi0/1               Root FWD 4         128.1    P2p\n  Fa0/5               Desg FWD 19        128.5    P2p Edge'
    );
  } else if (/^(do\s+)?sh(ow)?\s+ip\s+ospf\s+nei(ghbor)?$/i.test(cmd)) {
    pushLine(
      'output',
      'Neighbor ID     Pri   State           Dead Time   Address         Interface\n' +
        '10.255.0.2        1   FULL/DR         00:00:34    172.31.1.2      GigabitEthernet0/1'
    );
  } else if (/^(do\s+)?ping\s+(\d+\.\d+\.\d+\.\d+)$/i.test(cmd)) {
    const match = cmd.match(/^(do\s+)?ping\s+(\d+\.\d+\.\d+\.\d+)$/i)!;
    const target = match[2];
    pushLine(
      'output',
      `Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to ${target}, timeout is 2 seconds:\n!!!!!\nSuccess rate is 100 percent (5/5), round-trip min/avg/max = 1/2/4 ms`
    );
  } else {
    pushLine(
      'error',
      `% Invalid input detected at '^' marker. Comando no reconocido en modo ${next.mode}. Escribe "?" para ayuda.`
    );
  }

  next.completedObjectiveIds = evaluateObjectives(next, cmd, objectives);
  return next;
}
