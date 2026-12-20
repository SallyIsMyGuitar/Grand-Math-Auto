import Phaser from 'phaser';
import { COLORS, PLAYER } from '../config';
import { CAR, type VehicleParams } from '../entities/vehicle';
import type { MapData, Provider } from '../world/types';

/** Zeichnet die statische Testkarte programmgesteuert (Platzhaltergrafik, einfache Flächen). */
export function drawWorld(g: Phaser.GameObjects.Graphics, map: MapData): void {
  const t = map.borderThickness;

  // Rand als vier Streifen um die Grünfläche (nicht als Vollfläche darunter: gleiche Darstellung ohne Überzeichnung)
  g.fillStyle(COLORS.hedge, 1);
  g.fillRect(-t, -t, map.width + 2 * t, t);
  g.fillRect(-t, map.height, map.width + 2 * t, t);
  g.fillRect(-t, 0, t, map.height);
  g.fillRect(map.width, 0, t, map.height);
  // Grünfläche mit dezenten Rasenstreifen als Flächenstruktur. Die Streifen sind deckend vorgemischt (Rasen mit 35 % des
  // dunklen Rasens) und liegen neben statt über dem Rasen: gleiche Darstellung, eine halbe Bildfläche weniger Überzeichnung.
  const streifen = mischen(COLORS.grass, COLORS.grassDark, 0.35);
  for (let y = 0; y < map.height; y += 64) {
    g.fillStyle(streifen, 1);
    g.fillRect(0, y, map.width, Math.min(32, map.height - y));
    if (y + 32 < map.height) {
      g.fillStyle(COLORS.grass, 1);
      g.fillRect(0, y + 32, map.width, Math.min(32, map.height - y - 32));
    }
  }

  g.fillStyle(COLORS.sidewalk, 1);
  for (const s of map.sidewalks) g.fillRect(s.x, s.y, s.w, s.h);

  g.fillStyle(COLORS.road, 1);
  for (const r of map.roads) g.fillRect(r.x, r.y, r.w, r.h);

  // Mittellinien (gestrichelt)
  g.fillStyle(COLORS.roadMarking, 1);
  for (const r of map.roads) {
    if (r.horizontal) {
      const y = r.y + r.h / 2 - 2;
      for (let x = r.x; x < r.x + r.w; x += 48) g.fillRect(x, y, 24, 4);
    } else {
      const x = r.x + r.w / 2 - 2;
      for (let y = r.y; y < r.y + r.h; y += 48) g.fillRect(x, y, 4, 24);
    }
  }

  // Hindernisse
  for (const o of map.obstacles) {
    if (o.kind === 'water') {
      g.fillStyle(COLORS.water, 1);
      g.fillRect(o.x, o.y, o.w, o.h);
      g.lineStyle(2, 0xffffff, 0.6);
      g.strokeRect(o.x + 1, o.y + 1, o.w - 2, o.h - 2);
    } else if (o.kind === 'tree') {
      g.fillStyle(COLORS.trunk, 1);
      g.fillRect(o.x + o.w / 2 - 3, o.y + o.h / 2 - 3, 6, 6);
      g.fillStyle(COLORS.tree, 1);
      g.fillCircle(o.x + o.w / 2, o.y + o.h / 2, o.w / 2);
      g.lineStyle(2, COLORS.hedge, 1);
      g.strokeCircle(o.x + o.w / 2, o.y + o.h / 2, o.w / 2);
    } else {
      g.fillStyle(COLORS.trunk, 1);
      g.fillRect(o.x, o.y, o.w, o.h);
    }
  }

  // Gebäude (Draufsicht: Dach mit First)
  for (const b of map.buildings) {
    g.fillStyle(COLORS.wall, 1);
    g.fillRect(b.x - 3, b.y - 3, b.w + 6, b.h + 6);
    g.fillStyle(COLORS.roof, 1);
    g.fillRect(b.x, b.y, b.w, b.h);
    g.fillStyle(COLORS.roofDark, 1);
    if (b.w >= b.h) g.fillRect(b.x + 4, b.y + b.h / 2 - 2, b.w - 8, 4);
    else g.fillRect(b.x + b.w / 2 - 2, b.y + 4, 4, b.h - 8);
  }
}

/** Deckende Farbe von `oben` mit Deckkraft `a` über `unten` (wie die Alpha-Mischung des Renderers, je Kanal gerundet). */
export function mischen(unten: number, oben: number, a: number): number {
  let c = 0;
  for (const s of [16, 8, 0]) c |= Math.round((((oben >> s) & 0xff) * a) + (((unten >> s) & 0xff) * (1 - a))) << s;
  return c;
}

export function createPlayerGraphic(scene: Phaser.Scene): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  g.fillStyle(COLORS.player, 1);
  g.fillCircle(0, 0, PLAYER.radius);
  g.lineStyle(2, COLORS.playerOutline, 1);
  g.strokeCircle(0, 0, PLAYER.radius);
  g.fillStyle(COLORS.playerOutline, 1);
  g.fillTriangle(PLAYER.radius + 3, 0, PLAYER.radius - 3, -4, PLAYER.radius - 3, 4);
  g.setDepth(10);
  return g;
}

/** LW-3: Fußgänger ohne Pixel-Art (Rückfall): schlichter Kreis in Blaugrau B2 mit Kontur N0, Tiefe 4. */
export function createPedestrianGraphic(scene: Phaser.Scene): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  g.fillStyle(0x556070, 1);
  g.fillCircle(0, 0, 6);
  g.lineStyle(1, 0x16141b, 1);
  g.strokeCircle(0, 0, 6);
  g.setDepth(4);
  return g;
}

/** LW-5: Fußball – heller Kreis (N8) mit Kontur N0, Halbmesser 3, Tiefe knapp über den Spielern. */
export function createBallGraphic(scene: Phaser.Scene): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  g.fillStyle(0xfbf3de, 1);
  g.fillCircle(0, 0, 3);
  g.lineStyle(1, 0x16141b, 1);
  g.strokeCircle(0, 0, 3);
  g.setDepth(4.5);
  return g;
}

export function createVehicleGraphic(scene: Phaser.Scene, params: VehicleParams = CAR): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  const l = params.length;
  const w = params.width;
  g.fillStyle(COLORS.vehicle, 1);
  g.fillRoundedRect(-l / 2, -w / 2, l, w, 5);
  g.lineStyle(2, COLORS.vehicleDark, 1);
  g.strokeRoundedRect(-l / 2, -w / 2, l, w, 5);
  g.fillStyle(COLORS.vehicleDark, 1);
  g.fillRect(-10, -w / 2 + 3, 14, w - 6);
  g.fillStyle(COLORS.glass, 1);
  g.fillRect(5, -w / 2 + 3, 6, w - 6);
  g.setDepth(5);
  return g;
}

/**
 * Platzhaltergrafik eines Anbieters (programmgesteuert, keine Fremdassets, keine reale Person).
 * Lehrkraft: goldene Figur mit Buch; Terminal: blauer Kasten mit Bildschirm. Unterscheidung über Form und Farbe.
 */
export function createProviderGraphic(scene: Phaser.Scene, provider: Provider): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  const dark = COLORS.playerOutline;
  if (provider.kind === 'teacher') {
    g.lineStyle(2, COLORS.teacher, 0.5);
    g.strokeCircle(0, 0, 15); // dezenter Ring: hier gibt es etwas zu tun
    g.fillStyle(COLORS.teacher, 1);
    g.fillCircle(0, 0, 9);
    g.lineStyle(2, dark, 1);
    g.strokeCircle(0, 0, 9);
    g.fillStyle(dark, 1);
    g.fillRect(-4, -5, 8, 10); // Buch
    g.fillStyle(0xffffff, 1);
    g.fillRect(-2, -3, 4, 6);
  } else {
    g.lineStyle(2, COLORS.terminal, 0.5);
    g.strokeRect(-17, -17, 34, 34);
    g.fillStyle(COLORS.terminal, 1);
    g.fillRect(-9, -11, 18, 22);
    g.lineStyle(2, dark, 1);
    g.strokeRect(-9, -11, 18, 22);
    g.fillStyle(0xe8f4fb, 1);
    g.fillRect(-6, -8, 12, 9); // Bildschirm
    g.fillStyle(dark, 1);
    g.fillRect(-6, 4, 4, 3);
    g.fillRect(2, 4, 4, 3);
  }
  g.setPosition(provider.x, provider.y);
  g.setDepth(4);
  return g;
}
