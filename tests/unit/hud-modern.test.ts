// HUD-1 bis HUD-5: Hilfsfunktionen des modernisierten HUD (Ortsteil, Maßstab, Rang, Minimap-Ausschnitt, Symbole).
import { describe, expect, it } from 'vitest';
import { aktionsSymbol, entfernungText, kmh, ORTSTEIL_NAMEN, ortsteilAn, PX_PRO_METER, rangStand } from '../../src/ui/hudModern';
import { minimapSichtbreite, minimapVersatz } from '../../src/ui/minimap';
import { buildZahlenheimSpec } from '../../src/world/maps/zahlenheim';
import { CAR, FAHRRAD, TRAKTOR } from '../../src/entities/vehicle';

describe('HUD-1 Ortsteil', () => {
  const areas = buildZahlenheimSpec().areas;
  it('Zahlenheim hat fünf Ortsteile mit Anzeigenamen', () => {
    expect(areas?.length).toBe(5);
    for (const a of areas!) expect(ORTSTEIL_NAMEN[a.kind]).toBeTruthy();
  });
  it('Marktplatz liegt in der Altstadt, die Schule im Schulviertel, außerhalb kein Ortsteil', () => {
    expect(ortsteilAn(areas, 2500, 1900)).toBe('Altstadt');
    expect(ortsteilAn(areas, 1200, 760)).toBe('Schulviertel');
    expect(ortsteilAn(areas, 10, 10)).toBeNull();
    expect(ortsteilAn(undefined, 2500, 1900)).toBeNull();
  });
});

describe('HUD-4/HUD-5 Maßstab', () => {
  it('Auto höchstens knapp 50 km/h, Traktor und Fahrrad langsamer; Vorzeichen egal', () => {
    expect(kmh(CAR.maxSpeed)).toBeLessThanOrEqual(50);
    expect(kmh(CAR.maxSpeed)).toBeGreaterThanOrEqual(40);
    expect(kmh(TRAKTOR.maxSpeed)).toBeLessThan(kmh(FAHRRAD.maxSpeed));
    expect(kmh(-PX_PRO_METER)).toBe(4);
    expect(kmh(0)).toBe(0);
  });
  it('Entfernung auf 10 m gerundet, nah „gleich da“, ohne Route leer', () => {
    expect(entfernungText(null)).toBe('');
    expect(entfernungText(5 * PX_PRO_METER)).toBe('gleich da');
    expect(entfernungText(137 * PX_PRO_METER)).toBe('noch 140 m');
  });
});

describe('HUD-1 Rang', () => {
  it('Anteil bis zum nächsten Rang und Text', () => {
    expect(rangStand(0)).toMatchObject({ nummer: 1, titel: 'Neuling', anteil: 0, text: '0 / 100 XP' });
    expect(rangStand(250)).toMatchObject({ nummer: 2, anteil: 0.5, text: '250 / 400 XP' });
    expect(rangStand(40000)).toMatchObject({ nummer: 10, anteil: 1, text: '40000 XP' });
  });
});

describe('HUD-2 Minimap-Ausschnitt', () => {
  it('Sichtbreite: mindestens 1200 px, ein Drittel großer Karten, nie mehr als die Karte', () => {
    expect(minimapSichtbreite(5120)).toBeCloseTo(5120 / 3);
    expect(minimapSichtbreite(1600)).toBe(1200);
    expect(minimapSichtbreite(800)).toBe(800);
  });
  it('Versatz: Figur mittig, am Rand angehalten, kleine Karte zentriert', () => {
    expect(minimapVersatz(500, 200, 1000)).toBe(400);
    expect(minimapVersatz(50, 200, 1000)).toBe(0);
    expect(minimapVersatz(990, 200, 1000)).toBe(800);
    expect(minimapVersatz(50, 200, 100)).toBe(-50);
  });
});

describe('HUD-4 Symbole', () => {
  it('jede Kontextaktion des Spiels hat ein Symbol, Unbekanntes keins', () => {
    for (const l of ['Sprechen', 'Öffnen', 'Untersuchen', 'Einsteigen', 'Aussteigen', 'Beschleunigen', 'Bremsen', 'Rückwärts']) expect(aktionsSymbol(l)).toContain('<svg');
    expect(aktionsSymbol('Tanzen')).toBe('');
  });
});
