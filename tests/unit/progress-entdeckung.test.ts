// SP-3: Entdeckung von Orten durch Annäherung und Texte der Einblendungen.
import { describe, expect, it } from 'vitest';
import { resolveMapSelection } from '../../src/world/maps';

const zahlenheimMap = () => resolveMapSelection('').load();
import {
  emptyProgress,
  ENTDECKUNGS_RADIUS,
  entdeckbareOrte,
  orteInReichweite,
  rankFor,
  RAETSEL_ORTE,
  ZAHLENHEIM_PLACES,
} from '../../src/progress';
import { einblendungenFuer } from '../../src/ui/einblendungen';

describe('Orte der Karte', () => {
  const places = zahlenheimMap().spec!.places!;
  it('alle zwölf Entdeckungsorte existieren in der Karte', () => {
    for (const id of ZAHLENHEIM_PLACES) expect(places.some((p) => p.id === id), id).toBe(true);
  });
  it('entdeckbar sind zehn Orte; Eiskeller und Labor nur über das Zugangsrätsel', () => {
    const e = entdeckbareOrte(places);
    expect(e.length).toBe(10);
    for (const id of RAETSEL_ORTE) expect(e.some((o) => o.id === id)).toBe(false);
  });
  it('Umkreis 72 px, bereits Entdecktes zählt nicht', () => {
    const e = entdeckbareOrte(places);
    const weiher = e.find((o) => o.id === 'ort-entdeckung-weiher')!;
    expect(orteInReichweite(e, [], weiher.x + ENTDECKUNGS_RADIUS, weiher.y).map((o) => o.id)).toEqual(['ort-entdeckung-weiher']);
    expect(orteInReichweite(e, [], weiher.x + ENTDECKUNGS_RADIUS + 1, weiher.y)).toEqual([]);
    expect(orteInReichweite(e, ['ort-entdeckung-weiher'], weiher.x, weiher.y)).toEqual([]);
  });
  it('am Startpunkt liegt nur der Marktbrunnen im Umkreis (erste Entdeckung gleich zu Beginn, SPIELSYSTEM.md 5)', () => {
    const start = zahlenheimMap().data.spawn;
    expect(orteInReichweite(entdeckbareOrte(places), emptyProgress().places, start.x, start.y).map((o) => o.id)).toEqual(['ort-entdeckung-marktbrunnen']);
  });
});

describe('Einblendungen', () => {
  it('Texte je Ereignis, Erinnerung an den Spielstand bei Stern, Rang und Abzeichen; Spezialmission ohne eigene Einblendung (EA-1)', () => {
    const ev = einblendungenFuer(
      [
        { kind: 'xp', amount: 50 },
        { kind: 'teacher_found', teacherId: 'herr-ziffer' },
        { kind: 'place_found', placeId: 'ort-besonderer-hinterhof', special: true },
        { kind: 'place_found', placeId: 'ort-entdeckung-weiher', special: false },
        { kind: 'star', teacherId: 'frau-bruchmann', stage: 1 },
        { kind: 'special_unlocked', teacherId: 'frau-bruchmann' },
        { kind: 'special_done', teacherId: 'frau-bruchmann' },
        { kind: 'rank', rank: rankFor(100) },
        { kind: 'master_badge', welt: 'zahlenheim' },
        { kind: 'master_badge', welt: 'wurzelburg' },
        { kind: 'gesamtauszeichnung' },
      ],
      (id) => (id === 'ort-besonderer-hinterhof' ? 'Versteckter Hinterhof' : 'Weiher am Hofweg'),
    );
    expect(ev).toEqual([
      { text: 'Neuer Ort entdeckt: Versteckter Hinterhof', zusatz: 'Besonderer Ort · +50 XP' },
      { text: 'Neuer Ort entdeckt: Weiher am Hofweg', zusatz: '+20 XP' },
      { text: 'Stern erhalten: Frau Bruchmann · Stufe 1', zusatz: 'Spielstand im Menü sichern' },
      { text: 'Spezialmission freigeschaltet: Frau Bruchmann' },
      { text: 'Neuer Rang: Spurensucher', zusatz: 'Spielstand im Menü sichern', rang: 2 },
      { text: 'Meisterabzeichen Zahlenheim!', zusatz: 'Spielstand im Menü sichern' },
      { text: 'Meisterabzeichen Wurzelburg!', zusatz: 'Spielstand im Menü sichern' },
      { text: 'Gesamtauszeichnung: alle vier Meisterabzeichen!', zusatz: 'Spielstand im Menü sichern' },
    ]);
  });
});
