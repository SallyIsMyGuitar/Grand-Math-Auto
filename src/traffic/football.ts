import { createRandom, type RandomSource } from '../math/random';
import type { Rect } from '../world/types';

/**
 * LW-5 – Fußballspiel auf dem Fußballplatz (Game Director 16.12.2026: „Am Fußballfeld keine Fußgänger. Dort wird Fußball
 * gespielt.“). Szene ohne Spielmechanik: zwei Mannschaften zu je fünf Figuren (Torwart und vier Feldspieler) spielen mit einem
 * Ball auf die beiden Tore. Einfaches Verhalten: Der ballnächste Feldspieler jeder Mannschaft läuft zum Ball, die übrigen halten
 * ihre Position und rücken mit dem Ball mit; am Ball wird nach vorn gepasst oder aufs Tor geschossen; der Torwart folgt dem
 * Ball auf der Torlinie. Nach einem Tor gibt es Anstoß. Die Spielfigur kann den Ball anstoßen; die Spieler halten vor ihr an.
 * FB-E1: Geht der Ball ins Tor und hat ihn zuletzt die Spielfigur berührt, zählt `spielfigurTore` hoch (beide Tore; ein Abpraller
 * an der Bande ändert daran nichts, ein Schuss eines Fußballers danach schon). Reine Logik ohne Phaser, deterministisch bei gleichem Seed.
 */

export const FOOTBALL_PLAYER_RADIUS = 6;
export const BALL_RADIUS = 3;
/** Mannschaftsgröße (Torwart plus vier Feldspieler, vorläufig). */
export const TEAM_SIZE = 5;
/** Torbreite in px (wie die Tore der Platzausstattung). */
export const GOAL_WIDTH = 64;
/** Abstand der Torlinie vom Platzrand (Tore stehen 12 px innerhalb des Zauns). */
const GOAL_INSET = 22;
/** Ball: Rollreibung (px/s²), Schuss- und Passstärke (px/s). */
const BALL_FRICTION = 110;
const SHOT_SPEED = 260;
const PASS_SPEED = 190;
/** Ballberührung und Ruhezeit nach einem Schuss (s). */
const TOUCH = FOOTBALL_PLAYER_RADIUS + BALL_RADIUS + 2;
const KICK_COOLDOWN = 0.6;
/** Pause nach einem Tor bis zum Anstoß (s). */
const GOAL_PAUSE = 2.5;
/** Laufgeschwindigkeit der Spieler (px/s; Spielfigur 120). */
const SPEED_MIN = 62;
const SPEED_MAX = 82;
/** Grundaufstellung je Feldspieler: Anteil der eigenen Hälfte (0 = eigenes Tor, 1 = Mittellinie) und Höhe (0 … 1). */
const FORMATION: readonly { depth: number; lane: number }[] = [
  { depth: 0.45, lane: 0.3 },
  { depth: 0.45, lane: 0.7 },
  { depth: 0.95, lane: 0.35 },
  { depth: 0.95, lane: 0.65 },
];

export interface Footballer {
  readonly id: string;
  /** 0 = Mannschaft West (spielt nach Osten), 1 = Mannschaft Ost. */
  readonly team: 0 | 1;
  readonly keeper: boolean;
  /** Nummer in der Mannschaft (0 = Torwart). */
  readonly slot: number;
  readonly speed: number;
  x: number;
  y: number;
  facing: number;
  moving: boolean;
  walked: number;
  cooldown: number;
  /** LW-6: Restzeit, die der Fußballer nach dem Ansprechen stehen bleibt und zur Spielfigur schaut. */
  talk: number;
}

export interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface Circle {
  x: number;
  y: number;
  r: number;
}

export class FootballSim {
  readonly players: Footballer[] = [];
  readonly ball: Ball;
  readonly score: [number, number] = [0, 0];
  private readonly rng: RandomSource;
  private pause = 0;
  private kickoffTeam: 0 | 1 = 0;
  /** FB-E1: Wer den Ball zuletzt berührt hat. */
  private lastTouch: 'spielfigur' | 'fussballer' | null = null;
  /** FB-E1: Tore, bei denen die Spielfigur den Ball zuletzt berührt hat (seit Spielbeginn). */
  spielfigurTore = 0;
  /** Spielfläche innerhalb des Zauns. */
  private readonly inner: Rect;

  constructor(
    readonly field: Rect,
    seed = 'zahlenheim-fussball',
  ) {
    this.rng = createRandom(seed);
    this.inner = { x: field.x + 12, y: field.y + 12, w: field.w - 24, h: field.h - 24 };
    this.ball = { x: field.x + field.w / 2, y: field.y + field.h / 2, vx: 0, vy: 0 };
    for (const team of [0, 1] as const) {
      for (let slot = 0; slot < TEAM_SIZE; slot++) {
        const speed = SPEED_MIN + (this.rng.int(0, 1000) / 1000) * (SPEED_MAX - SPEED_MIN);
        const p: Footballer = {
          id: `fussballer-${team === 0 ? 'west' : 'ost'}-${slot}`,
          team, keeper: slot === 0, slot, speed, x: 0, y: 0, facing: team === 0 ? 0 : Math.PI, moving: false, walked: 0, cooldown: 0, talk: 0,
        };
        const home = this.home(p);
        p.x = home.x;
        p.y = home.y;
        this.players.push(p);
      }
    }
    this.kickoff(0);
  }

  /** Mittelpunkt des Tors der Mannschaft (die verteidigte Seite). */
  goalOf(team: 0 | 1): { x: number; y: number } {
    const cy = this.field.y + this.field.h / 2;
    return team === 0 ? { x: this.field.x + GOAL_INSET, y: cy } : { x: this.field.x + this.field.w - GOAL_INSET, y: cy };
  }

  circles(): Circle[] {
    return this.players.map((p) => ({ x: p.x, y: p.y, r: FOOTBALL_PLAYER_RADIUS }));
  }

  /** Grundposition, mit dem Ball mitrückend. */
  private home(p: Footballer): { x: number; y: number } {
    const f = this.field;
    const own = this.goalOf(p.team);
    const dir = p.team === 0 ? 1 : -1;
    if (p.keeper) {
      const half = GOAL_WIDTH / 2 - 4;
      const cy = f.y + f.h / 2;
      return { x: own.x + dir * 8, y: Math.max(cy - half, Math.min(cy + half, this.ball ? this.ball.y : cy)) };
    }
    const slot = FORMATION[(p.slot - 1) % FORMATION.length]!;
    const halfW = f.w / 2 - GOAL_INSET;
    // Mitrücken: Verschiebung um 40 % der Ballposition relativ zur Mitte.
    const shift = this.ball ? (this.ball.x - (f.x + f.w / 2)) * 0.4 : 0;
    const x = own.x + dir * (40 + slot.depth * (halfW - 40)) + shift;
    const yBase = f.y + 24 + slot.lane * (f.h - 48);
    const y = yBase + (this.ball ? (this.ball.y - (f.y + f.h / 2)) * 0.25 : 0);
    return this.clampInner({ x, y }, FOOTBALL_PLAYER_RADIUS);
  }

  private clampInner(p: { x: number; y: number }, r: number): { x: number; y: number } {
    const i = this.inner;
    return { x: Math.max(i.x + r, Math.min(i.x + i.w - r, p.x)), y: Math.max(i.y + r, Math.min(i.y + i.h - r, p.y)) };
  }

  private kickoff(team: 0 | 1): void {
    const f = this.field;
    this.ball.x = f.x + f.w / 2;
    this.ball.y = f.y + f.h / 2;
    this.ball.vx = 0;
    this.ball.vy = 0;
    this.kickoffTeam = team;
    this.lastTouch = null;
    for (const p of this.players) {
      const h = this.home(p);
      // Beim Anstoß stehen alle in der eigenen Hälfte.
      const mid = f.x + f.w / 2;
      p.x = p.team === 0 ? Math.min(h.x, mid - 16) : Math.max(h.x, mid + 16);
      p.y = h.y;
      p.cooldown = 0.4;
    }
  }

  step(dt: number, player: Circle | null): void {
    if (this.pause > 0) {
      this.pause -= dt;
      if (this.pause <= 0) this.kickoff(this.kickoffTeam);
      for (const p of this.players) {
        p.moving = false;
        p.talk = Math.max(0, p.talk - dt);
      }
      return;
    }
    this.stepBall(dt, player);
    if (this.pause > 0) return;
    const chasers = ([0, 1] as const).map((team) => this.chaser(team));
    for (const p of this.players) {
      p.cooldown = Math.max(0, p.cooldown - dt);
      if (p.talk > 0) {
        p.talk = Math.max(0, p.talk - dt);
        p.moving = false;
        continue;
      }
      const target = chasers[p.team] === p ? { x: this.ball.x - (p.team === 0 ? 1 : -1) * (TOUCH - 2), y: this.ball.y } : this.home(p);
      this.moveTo(p, target, dt, player);
      if (Math.hypot(this.ball.x - p.x, this.ball.y - p.y) <= TOUCH && p.cooldown <= 0) this.kick(p);
    }
  }

  /** LW-6: Der Fußballer bleibt stehen und wendet sich dem Punkt zu (Ansprechen durch die Spielfigur). */
  talkTo(id: string, x: number, y: number, seconds: number): void {
    const p = this.players.find((q) => q.id === id);
    if (!p) return;
    p.talk = seconds;
    p.moving = false;
    p.facing = Math.atan2(y - p.y, x - p.x);
  }

  /** Ballnächster Feldspieler; der Torwart nur, wenn der Ball nah am eigenen Tor ist. */
  private chaser(team: 0 | 1): Footballer {
    const own = this.goalOf(team);
    let best: Footballer | null = null;
    let bestD = Infinity;
    for (const p of this.players) {
      if (p.team !== team || p.talk > 0) continue;
      if (p.keeper && Math.hypot(this.ball.x - own.x, this.ball.y - own.y) > 70) continue;
      const d = Math.hypot(this.ball.x - p.x, this.ball.y - p.y);
      if (d < bestD) {
        bestD = d;
        best = p;
      }
    }
    return best!;
  }

  private moveTo(p: Footballer, target: { x: number; y: number }, dt: number, player: Circle | null): void {
    const dx = target.x - p.x;
    const dy = target.y - p.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 1) {
      p.moving = false;
      // Blick zum Ball.
      p.facing = Math.atan2(this.ball.y - p.y, this.ball.x - p.x);
      return;
    }
    const step = Math.min(dist, p.speed * dt);
    const base = Math.atan2(dy, dx);
    p.facing = base;
    // Nie in die Spielfigur oder einen anderen Spieler hineinlaufen; versperrt jemand den direkten Weg, seitlich ausweichen.
    const blocked = (nx: number, ny: number): boolean =>
      (!!player && Math.hypot(nx - player.x, ny - player.y) < player.r + FOOTBALL_PLAYER_RADIUS) ||
      this.players.some((o) => o !== p && Math.hypot(nx - o.x, ny - o.y) < 2 * FOOTBALL_PLAYER_RADIUS && Math.hypot(nx - o.x, ny - o.y) < Math.hypot(p.x - o.x, p.y - o.y));
    let nx = NaN;
    let ny = NaN;
    for (const turn of [0, 0.8, -0.8, 1.5, -1.5]) {
      const a = base + turn;
      const cx = p.x + Math.cos(a) * step;
      const cy = p.y + Math.sin(a) * step;
      if (!blocked(cx, cy)) {
        nx = cx;
        ny = cy;
        break;
      }
    }
    if (Number.isNaN(nx)) {
      p.moving = false;
      return;
    }
    const c = this.clampInner({ x: nx, y: ny }, FOOTBALL_PLAYER_RADIUS);
    p.walked += Math.hypot(c.x - p.x, c.y - p.y);
    p.x = c.x;
    p.y = c.y;
    p.moving = true;
  }

  private kick(p: Footballer): void {
    const goal = this.goalOf(p.team === 0 ? 1 : 0);
    const toGoal = Math.hypot(goal.x - p.x, goal.y - p.y);
    let tx: number;
    let ty: number;
    let speed: number;
    const dir = p.team === 0 ? 1 : -1;
    // Freier Mitspieler weiter vorn?
    const mates = this.players.filter((o) => o.team === p.team && o !== p && !o.keeper && (o.x - p.x) * dir > 30);
    if (toGoal < 260 || mates.length === 0 || this.rng.int(0, 3) === 0) {
      tx = goal.x;
      ty = goal.y + (this.rng.int(0, 1000) / 1000 - 0.5) * GOAL_WIDTH * 1.4;
      speed = SHOT_SPEED;
    } else {
      const m = mates[this.rng.int(0, mates.length - 1)]!;
      tx = m.x + dir * 20;
      ty = m.y;
      speed = PASS_SPEED;
    }
    const a = Math.atan2(ty - this.ball.y, tx - this.ball.x) + (this.rng.int(0, 1000) / 1000 - 0.5) * 0.25;
    this.ball.vx = Math.cos(a) * speed;
    this.ball.vy = Math.sin(a) * speed;
    p.cooldown = KICK_COOLDOWN;
    this.lastTouch = 'fussballer';
  }

  private stepBall(dt: number, player: Circle | null): void {
    const b = this.ball;
    // Spielfigur stößt den Ball an.
    if (player) {
      const dx = b.x - player.x;
      const dy = b.y - player.y;
      const d = Math.hypot(dx, dy);
      if (d < player.r + BALL_RADIUS + 1 && d > 0) {
        b.vx = (dx / d) * 200;
        b.vy = (dy / d) * 200;
        this.lastTouch = 'spielfigur';
      }
    }
    const v = Math.hypot(b.vx, b.vy);
    if (v > 0) {
      const nv = Math.max(0, v - BALL_FRICTION * dt);
      b.vx *= nv / v;
      b.vy *= nv / v;
    }
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    // Tor: Ball überquert eine Torlinie innerhalb der Torbreite.
    const cy = this.field.y + this.field.h / 2;
    const inMouth = Math.abs(b.y - cy) < GOAL_WIDTH / 2 - BALL_RADIUS;
    const left = this.field.x + GOAL_INSET;
    const right = this.field.x + this.field.w - GOAL_INSET;
    if (inMouth && (b.x <= left || b.x >= right)) {
      const scorer: 0 | 1 = b.x >= right ? 0 : 1;
      this.score[scorer]++;
      if (this.lastTouch === 'spielfigur') this.spielfigurTore++;
      this.lastTouch = null;
      b.vx = 0;
      b.vy = 0;
      b.x = b.x >= right ? right + 4 : left - 4;
      this.pause = GOAL_PAUSE;
      this.kickoffTeam = scorer === 0 ? 1 : 0;
      for (const p of this.players) p.moving = false;
      return;
    }
    // Abprall an der Bande (Zaun).
    const i = this.inner;
    if (b.x < i.x + BALL_RADIUS) {
      b.x = i.x + BALL_RADIUS;
      b.vx = Math.abs(b.vx) * 0.6;
    } else if (b.x > i.x + i.w - BALL_RADIUS) {
      b.x = i.x + i.w - BALL_RADIUS;
      b.vx = -Math.abs(b.vx) * 0.6;
    }
    if (b.y < i.y + BALL_RADIUS) {
      b.y = i.y + BALL_RADIUS;
      b.vy = Math.abs(b.vy) * 0.6;
    } else if (b.y > i.y + i.h - BALL_RADIUS) {
      b.y = i.y + i.h - BALL_RADIUS;
      b.vy = -Math.abs(b.vy) * 0.6;
    }
  }
}
