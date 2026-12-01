import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSubnet,
  allocateVlsm,
  minPrefixForHosts,
  shortenIpv6,
  expandIpv6,
  validateSubnetAnswer,
} from './subnetting';
import { createIosSession, executeIosCommand, getIosPrompt } from './iosSimulator';
import {
  createInitialUserState,
  applyDailyActivityStreak,
  completeLessonProgress,
  recordMistakeForReview,
  recordReviewSuccess,
  claimMissionReward,
  getUserRank,
} from './gamificationEngine';
import worldsJson from '../data/worlds.json';
import exercisesJson from '../data/exercises.json';
import labsJson from '../data/labs.json';
import gamificationJson from '../data/gamification.json';
import type { Exercise, LabScenario, MissionDef, WorldDefinition } from '../types/ccna';

const worlds = worldsJson as WorldDefinition[];
const exercises = exercisesJson as Exercise[];
const labs = labsJson as unknown as LabScenario[];

test('subnetting: calculates IPv4 network, broadcast, mask and usable hosts accurately', () => {
  const info = calculateSubnet('192.168.10.75/26');
  assert.ok(info);
  assert.equal(info.network, '192.168.10.64');
  assert.equal(info.broadcast, '192.168.10.127');
  assert.equal(info.firstHost, '192.168.10.65');
  assert.equal(info.lastHost, '192.168.10.126');
  assert.equal(info.mask, '255.255.255.192');
  assert.equal(info.wildcard, '0.0.0.63');
  assert.equal(info.usableHosts, 62);
  assert.equal(info.isPrivate, true);
});

test('subnetting: VLSM allocates blocks largest-first without overlap', () => {
  assert.equal(minPrefixForHosts(50), 26);
  assert.equal(minPrefixForHosts(2), 30);

  const res = allocateVlsm('192.168.50.0/24', [
    { name: 'WAN', hosts: 2 },
    { name: 'Ventas', hosts: 50 },
    { name: 'TI', hosts: 20 },
  ]);
  assert.equal(res.error, undefined);
  assert.equal(res.allocations.length, 3);
  assert.equal(res.allocations[0].name, 'Ventas');
  assert.equal(res.allocations[0].network, '192.168.50.0');
  assert.equal(res.allocations[0].prefix, 26);
  assert.equal(res.allocations[1].name, 'TI');
  assert.equal(res.allocations[1].network, '192.168.50.64');
  assert.equal(res.allocations[1].prefix, 27);
  assert.equal(res.allocations[2].name, 'WAN');
  assert.equal(res.allocations[2].network, '192.168.50.96');
  assert.equal(res.allocations[2].prefix, 30);
});

test('subnetting: IPv6 shorten, expand, and answer validation work accurately', () => {
  assert.equal(
    shortenIpv6('2001:0db8:0000:0000:0000:0000:0042:0001'),
    '2001:db8::42:1'
  );
  assert.equal(
    expandIpv6('fe80::1'),
    'fe80:0000:0000:0000:0000:0000:0000:0001'
  );
  assert.equal(validateSubnetAnswer('26', '/26'), true);
  assert.equal(validateSubnetAnswer('192.168.10.64 ', '192.168.10.64'), true);
});

test('iosSimulator: handles mode transitions, interface config, VLANs, and objectives', () => {
  const lab1 = labs.find((l) => l.id === 'lab-w1-basics')!;
  let session = createIosSession(lab1);
  assert.equal(getIosPrompt(session), 'R1>');

  session = executeIosCommand(session, 'enable', lab1.objectives);
  assert.equal(getIosPrompt(session), 'R1#');
  session = executeIosCommand(session, 'show ip interface brief', lab1.objectives);
  session = executeIosCommand(session, 'ping 10.0.0.10', lab1.objectives);
  assert.equal(session.completedObjectiveIds.length, 3);

  const lab2 = labs.find((l) => l.id === 'lab-w2-ip-config')!;
  let s2 = createIosSession(lab2);
  s2 = executeIosCommand(s2, 'configure terminal', lab2.objectives);
  assert.equal(getIosPrompt(s2), 'Router(config)#');
  s2 = executeIosCommand(s2, 'hostname R-SUCURSAL', lab2.objectives);
  assert.equal(getIosPrompt(s2), 'R-SUCURSAL(config)#');
  s2 = executeIosCommand(s2, 'interface g0/0', lab2.objectives);
  s2 = executeIosCommand(s2, 'ip address 172.16.10.1 255.255.255.192', lab2.objectives);
  s2 = executeIosCommand(s2, 'no shutdown', lab2.objectives);
  assert.equal(s2.completedObjectiveIds.length, 3);
});

test('gamification: streaks, streak freeze, spaced repetition, achievements, and missions work', () => {
  let state = createInitialUserState();
  state = applyDailyActivityStreak(state, '2026-11-28');
  assert.equal(state.streak, 1);

  // Skip 1 day (2026-11-29) -> streak freeze should protect streak!
  state = applyDailyActivityStreak(state, '2026-11-30');
  assert.equal(state.streak, 2);
  assert.equal(state.streakFreezes, 0);
  assert.deepEqual(state.frozenDates, ['2026-11-29']);

  // Spaced repetition queue
  state = recordMistakeForReview(state, 'ex-w1-mc-1', 1, '2026-11-30');
  assert.ok(state.reviewQueue['ex-w1-mc-1']);
  state = recordReviewSuccess(state, 'ex-w1-mc-1', '2026-11-30');
  assert.equal(state.reviewQueue['ex-w1-mc-1'].correctStreak, 1);
  state = recordReviewSuccess(state, 'ex-w1-mc-1', '2026-12-01');
  assert.equal(state.reviewQueue['ex-w1-mc-1'], undefined);

  // Complete lesson & unlock achievements + claim mission
  const result = completeLessonProgress(state, {
    lessonId: 'w1-l1',
    accuracy: 100,
    baseXp: 60,
    baseCoins: 20,
    completedLabIds: ['lab-w1-basics'],
    todayIso: '2026-11-30',
    worlds,
  });
  assert.equal(result.stars, 3);
  assert.ok(result.newlyUnlocked.some((a) => a.id === 'ach-first-packet'));
  assert.ok(result.newlyUnlocked.some((a) => a.id === 'ach-cli-initiate'));
  assert.ok(getUserRank(result.nextState.xp).level >= 2);

  const labMission = (gamificationJson.weeklyMissions as MissionDef[]).find(
    (m) => m.id === 'mis-lab-1'
  )!;
  const afterClaim = claimMissionReward(result.nextState, labMission);
  assert.ok(afterClaim.claimedMissions.includes('mis-lab-1'));
  assert.equal(afterClaim.coins, result.nextState.coins + labMission.coinReward);
});

test('dataset integrity: 9 worlds, 9 exercise types >= 3 examples each, and valid references', () => {
  assert.equal(worlds.length, 9);

  const exMap = new Map(exercises.map((e) => [e.id, e]));
  const labMap = new Map(labs.map((l) => [l.id, l]));

  const typeCounts: Record<string, number> = {};
  for (const ex of exercises) {
    typeCounts[ex.type] = (typeCounts[ex.type] ?? 0) + 1;
    if (ex.type === 'cli-lab') {
      assert.ok(labMap.has(ex.labId), `Missing labId ${ex.labId}`);
    }
  }

  const requiredTypes = [
    'multiple-choice',
    'matching',
    'ordering',
    'fill-command',
    'topology-id',
    'drag-drop',
    'spot-error',
    'subnet-calc',
    'cli-lab',
  ];
  for (const t of requiredTypes) {
    assert.ok(
      (typeCounts[t] ?? 0) >= 3,
      `Expected >= 3 exercises of type "${t}", got ${typeCounts[t] ?? 0}`
    );
  }

  for (const world of worlds) {
    assert.ok(world.lessons.length >= 6, `World ${world.id} must have >= 6 lessons`);
    for (const lesson of world.lessons) {
      assert.ok(lesson.exerciseIds.length > 0, `Lesson ${lesson.id} has no exercises`);
      for (const exId of lesson.exerciseIds) {
        assert.ok(exMap.has(exId), `Lesson ${lesson.id} references unknown exercise ${exId}`);
      }
    }
  }
});

import glosarioJson from '../data/glosario.json';
import catalogoJson from '../data/catalogo.json';
import { formatGlossarySummary, tokenizeWithGlossary } from './glossaryMatcher';
import type { CatalogData, GlossaryEntry } from '../types/ccna';

const glosario = glosarioJson as GlossaryEntry[];
const catalogo = catalogoJson as unknown as CatalogData;

test('glossary dataset: >= 120 unique networking terms spanning all 9 CCNA levels', () => {
  assert.ok(glosario.length >= 120, `Expected >= 120 glossary entries, got ${glosario.length}`);
  const seen = new Set<string>();
  const levels = new Set<number>();

  for (const item of glosario) {
    assert.ok(item.termino.trim().length > 0);
    assert.ok(item.definicion.trim().length > 10);
    assert.ok(item.uso.trim().length > 10);
    assert.ok(Array.isArray(item.sinonimos));
    assert.ok(item.nivel >= 1 && item.nivel <= 9);
    assert.ok(item.categoria.trim().length > 0);
    const key = item.termino.toLowerCase();
    assert.equal(seen.has(key), false, `Duplicate glossary term: ${item.termino}`);
    seen.add(key);
    levels.add(item.nivel);
  }

  for (let lvl = 1; lvl <= 9; lvl++) {
    assert.ok(levels.has(lvl), `Missing glossary terms for level ${lvl}`);
  }
});

test('glossaryMatcher: matches terms cleanly with word boundaries, longest-first, and no false positives', () => {
  const sample = 'La VLAN nativa viaja sin etiqueta en un enlace Trunk 802.1Q, mientras OSPF y API REST operan aparte.';
  const tokens = tokenizeWithGlossary(sample, glosario, 8);
  const matchedTerms = tokens.filter((t) => t.entry).map((t) => t.entry!.termino);

  assert.ok(matchedTerms.includes('VLAN Nativa'));
  assert.ok(matchedTerms.includes('Trunk'));
  assert.ok(matchedTerms.includes('802.1Q'));
  assert.ok(matchedTerms.includes('OSPF'));
  assert.ok(matchedTerms.includes('API REST'));
  // Ensure "NAT" did NOT falsely match inside the word "nativa"
  assert.equal(matchedTerms.includes('NAT'), false);

  const ospf = glosario.find((g) => g.termino === 'OSPF')!;
  const summary = formatGlossarySummary(ospf);
  assert.ok(summary.startsWith('OSPF: es un'));
  assert.ok(summary.includes('y se usa para'));
});

test('catalog dataset: includes disclaimer, quick concepts, and all 5 Cisco hardware categories', () => {
  assert.ok(catalogo.aviso.length > 20);
  assert.ok(catalogo.conceptosRapidos.length >= 5);
  assert.ok(catalogo.equipos.length >= 10);

  const cats = new Set(catalogo.equipos.map((e) => e.categoria));
  for (const required of ['Router', 'Switch', 'Firewall', 'Wireless', 'Seguridad']) {
    assert.ok(cats.has(required as CatalogData['equipos'][number]['categoria']), `Missing category ${required}`);
  }
});
