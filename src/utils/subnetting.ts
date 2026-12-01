export interface SubnetInfo {
  input: string;
  ip: string;
  prefix: number;
  mask: string;
  wildcard: string;
  network: string;
  broadcast: string;
  firstHost: string;
  lastHost: string;
  totalAddresses: number;
  usableHosts: number;
  ipClass: 'A' | 'B' | 'C' | 'D' | 'E';
  isPrivate: boolean;
  blockSize: number;
  binaryMask: string;
}

export interface VlsmRequirement {
  name: string;
  hosts: number;
}

export interface VlsmAllocation {
  name: string;
  requestedHosts: number;
  prefix: number;
  mask: string;
  network: string;
  firstHost: string;
  lastHost: string;
  broadcast: string;
  usableHosts: number;
}

export function ipv4ToInt(ip: string): number | null {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return null;
  let result = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const num = Number(part);
    if (num < 0 || num > 255) return null;
    result = ((result << 8) | num) >>> 0;
  }
  return result >>> 0;
}

export function intToIpv4(num: number): string {
  const unsigned = num >>> 0;
  return [
    (unsigned >>> 24) & 255,
    (unsigned >>> 16) & 255,
    (unsigned >>> 8) & 255,
    unsigned & 255,
  ].join('.');
}

export function prefixToMaskInt(prefix: number): number {
  if (prefix <= 0) return 0;
  if (prefix >= 32) return 0xffffffff >>> 0;
  return (0xffffffff << (32 - prefix)) >>> 0;
}

export function isPrivateIpv4(ipInt: number): boolean {
  const first = (ipInt >>> 24) & 255;
  const second = (ipInt >>> 16) & 255;
  if (first === 10) return true;
  if (first === 172 && second >= 16 && second <= 31) return true;
  if (first === 192 && second === 168) return true;
  return false;
}

export function getIpv4Class(ipInt: number): 'A' | 'B' | 'C' | 'D' | 'E' {
  const first = (ipInt >>> 24) & 255;
  if (first < 128) return 'A';
  if (first < 192) return 'B';
  if (first < 224) return 'C';
  if (first < 240) return 'D';
  return 'E';
}

export function calculateSubnet(cidr: string): SubnetInfo | null {
  const cleaned = cidr.trim();
  const [ipPart, prefixPart] = cleaned.split('/');
  if (!ipPart || prefixPart === undefined) return null;

  const ipInt = ipv4ToInt(ipPart);
  if (ipInt === null) return null;

  if (!/^\d{1,2}$/.test(prefixPart.trim())) return null;
  const prefix = Number(prefixPart.trim());
  if (prefix < 0 || prefix > 32) return null;

  const maskInt = prefixToMaskInt(prefix);
  const wildcardInt = (~maskInt) >>> 0;
  const networkInt = (ipInt & maskInt) >>> 0;
  const broadcastInt = (networkInt | wildcardInt) >>> 0;

  const totalAddresses = Math.pow(2, 32 - prefix);
  const usableHosts = prefix >= 31 ? (prefix === 32 ? 1 : 2) : Math.max(0, totalAddresses - 2);
  const firstHostInt = prefix >= 31 ? networkInt : (networkInt + 1) >>> 0;
  const lastHostInt = prefix >= 31 ? broadcastInt : (broadcastInt - 1) >>> 0;

  const interestingBits = prefix % 8 === 0 ? 8 : prefix % 8;
  const blockSize = Math.pow(2, 8 - interestingBits);

  const binaryMask = [24, 16, 8, 0]
    .map((shift) => ((maskInt >>> shift) & 255).toString(2).padStart(8, '0'))
    .join('.');

  return {
    input: `${intToIpv4(ipInt)}/${prefix}`,
    ip: intToIpv4(ipInt),
    prefix,
    mask: intToIpv4(maskInt),
    wildcard: intToIpv4(wildcardInt),
    network: intToIpv4(networkInt),
    broadcast: intToIpv4(broadcastInt),
    firstHost: intToIpv4(firstHostInt),
    lastHost: intToIpv4(lastHostInt),
    totalAddresses,
    usableHosts,
    ipClass: getIpv4Class(ipInt),
    isPrivate: isPrivateIpv4(ipInt),
    blockSize,
    binaryMask,
  };
}

export function minPrefixForHosts(requiredHosts: number): number {
  if (requiredHosts <= 0) return 30;
  let hostBits = 2;
  while (Math.pow(2, hostBits) - 2 < requiredHosts && hostBits < 30) {
    hostBits++;
  }
  return 32 - hostBits;
}

export function allocateVlsm(
  baseCidr: string,
  requirements: VlsmRequirement[]
): { allocations: VlsmAllocation[]; error?: string } {
  const base = calculateSubnet(baseCidr);
  if (!base) {
    return { allocations: [], error: 'Dirección base CIDR inválida (ej. 192.168.10.0/24).' };
  }

  const baseNetInt = ipv4ToInt(base.network)!;
  const baseEndInt = ipv4ToInt(base.broadcast)!;

  // Sort descending by required hosts (golden rule of VLSM)
  const sorted = [...requirements]
    .filter((r) => r.hosts > 0)
    .sort((a, b) => b.hosts - a.hosts);

  const allocations: VlsmAllocation[] = [];
  let cursor = baseNetInt;

  for (const req of sorted) {
    const prefix = minPrefixForHosts(req.hosts);
    const blockTotal = Math.pow(2, 32 - prefix);

    // Align cursor to block boundary
    if (cursor % blockTotal !== 0) {
      cursor = (Math.ceil(cursor / blockTotal) * blockTotal) >>> 0;
    }

    const broadcastInt = (cursor + blockTotal - 1) >>> 0;
    if (broadcastInt > baseEndInt) {
      return {
        allocations,
        error: `Espacio insuficiente en ${base.network}/${base.prefix} para "${req.name}" (${req.hosts} hosts).`,
      };
    }

    allocations.push({
      name: req.name || 'Subred',
      requestedHosts: req.hosts,
      prefix,
      mask: intToIpv4(prefixToMaskInt(prefix)),
      network: intToIpv4(cursor),
      firstHost: intToIpv4((cursor + 1) >>> 0),
      lastHost: intToIpv4((broadcastInt - 1) >>> 0),
      broadcast: intToIpv4(broadcastInt),
      usableHosts: blockTotal - 2,
    });

    cursor = (broadcastInt + 1) >>> 0;
  }

  return { allocations };
}

export function shortenIpv6(input: string): string | null {
  const raw = input.trim().toLowerCase();
  const expanded = expandIpv6(raw);
  if (!expanded) return null;

  const groups = expanded.split(':').map((g) => g.replace(/^0+/, '') || '0');

  // Find longest consecutive run of '0'
  let bestStart = -1;
  let bestLen = 0;
  let curStart = -1;
  let curLen = 0;

  for (let i = 0; i < groups.length; i++) {
    if (groups[i] === '0') {
      if (curStart === -1) curStart = i;
      curLen++;
      if (curLen > bestLen) {
        bestStart = curStart;
        bestLen = curLen;
      }
    } else {
      curStart = -1;
      curLen = 0;
    }
  }

  if (bestLen >= 2) {
    const before = groups.slice(0, bestStart).join(':');
    const after = groups.slice(bestStart + bestLen).join(':');
    return `${before}::${after}`;
  }

  return groups.join(':');
}

export function expandIpv6(input: string): string | null {
  const cleaned = input.trim().toLowerCase();
  if (!cleaned) return null;

  const doubleColonParts = cleaned.split('::');
  if (doubleColonParts.length > 2) return null;

  let groups: string[] = [];
  if (doubleColonParts.length === 2) {
    const left = doubleColonParts[0] ? doubleColonParts[0].split(':') : [];
    const right = doubleColonParts[1] ? doubleColonParts[1].split(':') : [];
    const missing = 8 - (left.length + right.length);
    if (missing < 1) return null;
    groups = [...left, ...Array(missing).fill('0'), ...right];
  } else {
    groups = cleaned.split(':');
  }

  if (groups.length !== 8) return null;
  for (const g of groups) {
    if (!/^[0-9a-f]{1,4}$/.test(g)) return null;
  }

  return groups.map((g) => g.padStart(4, '0')).join(':');
}

export function validateSubnetAnswer(userInput: string, expected: string): boolean {
  const normalize = (s: string) => s.trim().toLowerCase().replace(/\s+/g, '');
  const u = normalize(userInput);
  const e = normalize(expected);
  if (u === e) return true;
  if (e.startsWith('/') && u === e.slice(1)) return true;
  return false;
}
