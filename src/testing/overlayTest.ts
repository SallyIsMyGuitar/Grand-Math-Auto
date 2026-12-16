// Testansicht des Aufgabenoverlays (P2.3.2) – ausschließlich Entwicklung und automatisierte Prüfung.
// Wird nur vom instrumentierten E2E-Build (vite build --mode e2e) und vom Entwicklungsserver eingebunden,
// nie vom regulären Produktions-Build (siehe vite.config.ts, scripts/verify-prod-build.mjs).
//
// URL-Parameter (alle optional, öffnen das Overlay sofort):
//   ?mode=task&generator=M06-GEO-01&level=2&seed=abc   Einzelaufgabe
//   ?mode=mission-lehrkraft-01-brueche&seed=abc         Mission mit dem Missionskern

import { generators, generateTask } from '../math/registry';
import { acceptMission, generateMissionTasks } from '../missions';
import { testMissionDefinition } from './fixtureMissions';
import type { MissionDefinition, MissionState } from '../missions';
import { TaskOverlay } from '../ui/taskOverlay/overlay';
import type { DifficultyLevel } from '../math/types';

const $ = <T extends HTMLElement>(id: string): T => {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Element #${id} fehlt`);
  return node as T;
};

const params = new URLSearchParams(location.search);
const generatorSelect = $<HTMLSelectElement>('ov-generator');
for (const g of generators) generatorSelect.append(new Option(g.generatorId, g.generatorId));
generatorSelect.value = params.get('generator') ?? generators[0]!.generatorId;
$<HTMLSelectElement>('ov-mode').value = params.get('mode') ?? 'task';
$<HTMLSelectElement>('ov-level').value = params.get('level') ?? '1';
$<HTMLInputElement>('ov-seed').value = params.get('seed') ?? 'test-1';

const statusEl = $('ov-status');
const events: string[] = [];
function log(text: string): void {
  events.push(text);
  statusEl.textContent = events.join('\n');
}

let overlay: TaskOverlay | null = null;
let initialTasks = '[]';

function startState(): { state: MissionState; title: string } {
  const mode = $<HTMLSelectElement>('ov-mode').value;
  const seed = $<HTMLInputElement>('ov-seed').value;
  if (mode === 'task') {
    const generatorId = generatorSelect.value;
    const level = Number($<HTMLSelectElement>('ov-level').value) as DifficultyLevel;
    const definition: MissionDefinition = {
      id: 'test-einzelaufgabe',
      type: 'math_challenge',
      providerId: 'test',
      topicId: null,
      title: 'Testaufgabe',
      description: 'Einzelaufgabe der Testansicht',
      taskCount: 1,
      stage: 1,
      pool: [{ generatorId, generatorLevel: level }],
      distinctGenerators: false,
      offered: false,
    };
    return { state: acceptMission({ status: 'idle' }, definition, [generateTask(generatorId, level, seed)]), title: definition.title };
  }
  const definition = testMissionDefinition(mode);
  return { state: acceptMission({ status: 'idle' }, definition, generateMissionTasks(definition, seed)), title: definition.title };
}

function openOverlay(): void {
  overlay?.close();
  const { state, title } = startState();
  if (state.status !== 'active') throw new Error('Mission nicht aktiv');
  initialTasks = JSON.stringify(state.mission.tasks.map((t) => t.task));
  overlay = new TaskOverlay({
    onAbandoned: () => log('Mission abgebrochen'),
    onReturnToWorld: () => log('Rückkehr in die Spielwelt'),
    onStateChange: (s) => log(`Zustand: ${s.status}`),
  });
  overlay.open(state, title);
  log('Overlay geöffnet');
}

$('ov-form').addEventListener('submit', (e) => {
  e.preventDefault();
  openOverlay();
});

/** Schnittstelle für die Browsertests (nur diese Seite). */
(window as unknown as { __gmaOverlay: unknown }).__gmaOverlay = {
  open: openOverlay,
  isOpen: (): boolean => overlay?.isOpen ?? false,
  state: (): MissionState => overlay?.getState() ?? { status: 'idle' },
  /** Aufgaben zu Beginn und jetzt: Gleichheit belegt, dass keine MathTask-Objekte verändert wurden. */
  tasksUnchanged: (): boolean => {
    const s = overlay?.getState();
    return s !== undefined && s.status !== 'idle' && JSON.stringify(s.mission.tasks.map((t) => t.task)) === initialTasks;
  },
  events: (): string[] => [...events],
  /** Öffnet eine Einzelaufgabe (Familie, Stufe, Seed) ohne Seitenwechsel. */
  openTask: (generator: string, level: number, seed: string): void => {
    $<HTMLSelectElement>('ov-mode').value = 'task';
    generatorSelect.value = generator;
    $<HTMLSelectElement>('ov-level').value = String(level);
    $<HTMLInputElement>('ov-seed').value = seed;
    openOverlay();
  },
  /** Öffnet eine Mission (Missions-ID) mit Seed. */
  openMission: (missionId: string, seed: string): void => {
    $<HTMLSelectElement>('ov-mode').value = missionId;
    $<HTMLInputElement>('ov-seed').value = seed;
    openOverlay();
  },
  /** Mehrfache Initialisierung: öffnet das Overlay n-mal hintereinander. */
  reopen: (n: number): void => {
    for (let i = 0; i < n; i++) openOverlay();
  },
  close: (): void => overlay?.close(),
};

if (params.has('mode') || params.has('generator')) openOverlay();
