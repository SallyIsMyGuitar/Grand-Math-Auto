// Prüfhilfen für die Geometrie-Generatoren (P2.2.3): unabhängige Referenzwerte aus der Abbildung
// (Polygonfläche, Umfang, Streckenlängen, Netzflächen, Schrägbildkanten), Prüfung der Rechenketten,
// der Texte, der Figurendaten und der SVG-Ausgabe. Die Funktionen liefern Fehlermeldungen; leer = in Ordnung.
// Bewusst getrennt von src/ (eigene Einheitentabellen, eigene Geometrie).

import type { EbeneFigur, MathTask, SchraegbildFigur } from '../../src/math/types';
import { maszzahlText } from '../../src/math/units';
import { renderFigure, type RenderErgebnis } from '../../src/geometry/svgRenderer';
import { REF_UNITS, type BigRat } from './mathReference';
import { REF_AREA_UNITS, kreuzprodukt, pruefeGeoKette, polygonFlaeche, polygonUmfang, skalarprodukt } from './geoReference';

type V = readonly [number, number];

const num = (r: { n: number | bigint; d: number | bigint }): number => Number(r.n) / Number(r.d);

/** Millimeter je Längeneinheit. */
export function mmJeLaenge(u: string): number {
  const e = REF_UNITS[u];
  if (!e || e.kind !== 'laenge') throw new Error(`keine Längeneinheit: ${u}`);
  return Number(e.factor);
}

/** Quadratmillimeter je Flächeneinheit (cm², a, ha …). */
export function mm2JeFlaeche(u: string): number | null {
  const f = REF_AREA_UNITS[u];
  return f === undefined ? null : Number(f);
}

function punkteVon(f: EbeneFigur): Map<string, V> {
  return new Map(f.punkte.map((p) => [p.name, [p.x, p.y] as V]));
}

function poly(f: EbeneFigur, namen: readonly string[]): V[] {
  const p = punkteVon(f);
  return namen.map((n) => {
    const v = p.get(n);
    if (!v) throw new Error(`Punkt ${n} fehlt`);
    return v;
  });
}

/** Punkt im Polygon (Strahlverfahren), unabhängig von src. */
export function innen(p: V, polygon: readonly V[]): boolean {
  let drin = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i] as V;
    const b = polygon[j] as V;
    if (a[1] > p[1] !== b[1] > p[1] && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) drin = !drin;
  }
  return drin;
}

export interface Referenz {
  readonly art: 'flaeche' | 'laenge' | 'anzahl' | 'unbekannt';
  readonly wert: number | null;
  readonly quelle: string;
}

function schraegbildOberflaeche(f: SchraegbildFigur, zielMm2: number): number {
  const mm = (b: 'a' | 'b' | 'c'): number => {
    const k = f.kanten.find((x) => x.bezeichner === b) ?? (f.kanten[0] as SchraegbildFigur['kanten'][number]);
    return num(k.wert) * mmJeLaenge(k.einheit);
  };
  const a = mm('a');
  if (f.koerper === 'wuerfel') return (6 * a * a) / zielMm2;
  const [b, c] = [mm('b'), mm('c')];
  return (2 * (a * b + a * c + b * c)) / zielMm2;
}

/** Erwarteter Wert, aus der Abbildung und der Zieleinheit unabhängig abgeleitet. */
export function referenzAusFigur(task: MathTask): Referenz {
  const ziel = task.params['ziel'];
  const f = task.figure;
  if (f === null || typeof ziel !== 'string') return { art: 'unbekannt', wert: null, quelle: 'keine Abbildung oder Zieleinheit' };
  const flaecheMm2 = mm2JeFlaeche(ziel);
  if (f.kind === 'schraegbild') {
    if (flaecheMm2 === null) return { art: 'unbekannt', wert: null, quelle: 'Schrägbild mit Längenziel' };
    return { art: 'flaeche', wert: schraegbildOberflaeche(f, flaecheMm2), quelle: 'Schrägbild: 6a² bzw. 2(ab+ac+bc)' };
  }
  if (f.kind !== 'ebene-figur') return { art: 'unbekannt', wert: null, quelle: 'andere Figurenart' };
  const mm = mmJeLaenge(f.einheit);
  if (flaecheMm2 !== null) {
    if (f.netz !== null) {
      const s = f.flaechen.filter((x) => x.rolle === 'teil').reduce((a, x) => a + Math.abs(polygonFlaeche(poly(f, x.punkte))), 0);
      return { art: 'flaeche', wert: (s * mm * mm) / flaecheMm2, quelle: 'Summe der Netzflächen' };
    }
    const aussen = f.flaechen.filter((x) => x.rolle === 'figur').reduce((a, x) => a + polygonFlaeche(poly(f, x.punkte)), 0);
    const loch = f.flaechen.filter((x) => x.rolle === 'aussparung').reduce((a, x) => a + polygonFlaeche(poly(f, x.punkte)), 0);
    return { art: 'flaeche', wert: ((aussen - loch) * mm * mm) / flaecheMm2, quelle: 'Polygonfläche abzüglich Aussparung' };
  }
  const zielMm = mmJeLaenge(ziel);
  const gesucht = f.masse.filter((m) => m.gesucht);
  const p = punkteVon(f);
  if (gesucht.length === 1) {
    const m = gesucht[0] as EbeneFigur['masse'][number];
    const a = p.get(m.von) as V;
    const b = p.get(m.bis) as V;
    return { art: 'laenge', wert: (Math.hypot(b[0] - a[0], b[1] - a[1]) * mm) / zielMm, quelle: 'Länge der gesuchten Strecke in der Abbildung' };
  }
  const umfang = f.flaechen.filter((x) => x.rolle === 'figur').reduce((a, x) => a + polygonUmfang(poly(f, x.punkte)), 0);
  return { art: 'laenge', wert: (umfang * mm) / zielMm, quelle: 'Umfang des Polygons' };
}

function nahe(a: number, b: number): boolean {
  return Math.abs(a - b) <= 1e-4 * Math.max(1, Math.abs(a), Math.abs(b));
}

// ---------------------------------------------------------------------------
// Rechenketten
// ---------------------------------------------------------------------------

/** Wert des Ergebnisses in Basiseinheit (mm bzw. mm²) für die Zieleinheit. */
function zielFaktor(ziel: string | null): { faktor: number; exp: number } {
  if (ziel === null) return { faktor: 1, exp: 0 };
  const flaeche = mm2JeFlaeche(ziel);
  if (flaeche !== null) return { faktor: flaeche, exp: 2 };
  return { faktor: mmJeLaenge(ziel), exp: 1 };
}

export function pruefeKetten(task: MathTask): string[] {
  const fehler: string[] = [];
  const ziel = typeof task.params['ziel'] === 'string' ? (task.params['ziel'] as string) : null;
  const erwartet = num(task.expected);
  let letzte: { wert: number; exp: number; dim: string | null } | null = null;
  for (const s of task.solution) {
    if (s.formula === null) continue;
    try {
      const q = pruefeGeoKette(s.formula);
      letzte = { wert: num(q.value as BigRat), exp: q.exp, dim: q.dim };
    } catch (e) {
      fehler.push(`Kette ungültig: ${(e as Error).message}`);
    }
  }
  const letzterSchritt = task.solution[task.solution.length - 1];
  if (letzterSchritt === undefined || letzterSchritt.formula !== null) {
    fehler.push('Der letzte Lösungsschritt ist kein Antwortsatz');
  } else if (!letzterSchritt.text.includes(maszzahlText(task.expected))) {
    fehler.push(`Antwortsatz nennt ${maszzahlText(task.expected)} nicht: ${letzterSchritt.text}`);
  }
  if (letzte !== null) {
    const { faktor, exp } = zielFaktor(ziel);
    if (letzte.exp !== exp) {
      fehler.push(`Letzte Kette hat Hochstellung ${letzte.exp}, erwartet ${exp}`);
    } else if (!nahe(letzte.wert, erwartet * faktor)) {
      fehler.push(`Letzte Kette endet bei ${letzte.wert} statt ${erwartet * faktor}`);
    }
  } else {
    fehler.push('Keine Rechenkette in der Musterlösung');
  }
  return fehler;
}

// ---------------------------------------------------------------------------
// Texte
// ---------------------------------------------------------------------------

export function pruefeTexte(task: MathTask): string[] {
  const fehler: string[] = [];
  const klartexte: [string, string][] = [
    ['prompt', task.prompt],
    ['hint1', task.hint1.text],
    ['hint2', task.hint2.text],
    ...task.solution.map((s, i): [string, string] => [`solution[${i}]`, s.text]),
  ];
  for (const [name, t] of klartexte) {
    if (t.trim().length === 0) fehler.push(`${name} leer`);
    if (/\\/.test(t)) fehler.push(`${name} enthält Backslash`);
    if (/\d\/\d/.test(t)) fehler.push(`${name} enthält Schrägstrich-Bruch`);
    if (/\d-\d|\s-\s/.test(t)) fehler.push(`${name} enthält ASCII-Minus`);
    if (/[A-Za-z]_[A-Za-z0-9]/.test(t)) fehler.push(`${name} enthält Index im Klartext`);
    if (/\$|\{|\}/.test(t)) fehler.push(`${name} enthält Formelzeichen`);
    if (/Taschenrechner|Wurzel|Pythagoras|Volumen|Kreis/.test(t) && !/ohne/i.test(t)) fehler.push(`${name} nennt ausgeschlossenen Inhalt`);
  }
  // Hinweise dürfen das Endergebnis nicht verraten (als Gleichungsende oder als mehrstellige Zahl).
  const text = maszzahlText(task.expected);
  for (const h of [task.hint1, task.hint2]) {
    const ende = new RegExp(`=\\s*${text.replace(',', '\\{,\\}')}(\\\\ (\\\\text\\{[^}]*\\}(\\^\\{2\\})?))?\\s*$`);
    if (h.formula !== null && ende.test(h.formula)) fehler.push(`Hinweis verrät Ergebnis: ${h.formula}`);
    const flach = `${h.text} ${h.formula ?? ''}`;
    if (text.replace(',', '').length >= 3 && new RegExp(`(^|[^0-9,])${text}([^0-9,]|$)`).test(flach)) fehler.push(`Hinweis nennt das Ergebnis ${text}`);
  }
  return fehler;
}

// ---------------------------------------------------------------------------
// Figuren
// ---------------------------------------------------------------------------

export function pruefeFigurDaten(task: MathTask): string[] {
  const fehler: string[] = [];
  const f = task.figure;
  if (f === null) return fehler;
  if (JSON.stringify(JSON.parse(JSON.stringify(f))) !== JSON.stringify(f)) fehler.push('Figur nicht JSON-stabil');
  if (f.kind === 'schraegbild') {
    if (f.winkelGrad !== 45 || num(f.verkuerzung) !== 0.5) fehler.push('Schrägbild nicht 45°/½');
    if (f.kanten.some((k) => num(k.wert) <= 0)) fehler.push('Schrägbild: Kante ≤ 0');
    return fehler;
  }
  if (f.kind !== 'ebene-figur') return fehler;
  const p = punkteVon(f);
  const mm = mmJeLaenge(f.einheit);
  if (f.punkte.some((q) => !Number.isFinite(q.x) || !Number.isFinite(q.y))) fehler.push('Punkt nicht endlich');
  for (const fl of f.flaechen) {
    const ps = fl.punkte.map((n) => p.get(n));
    if (ps.some((q) => q === undefined)) {
      fehler.push('Fläche mit unbekanntem Punkt');
      continue;
    }
    const a = polygonFlaeche(ps as V[]);
    if (a <= 0) fehler.push(`Fläche ${fl.rolle} nicht gegen den Uhrzeigersinn oder entartet (${a})`);
  }
  // Aussparung vollständig im Inneren der Außenfigur
  const aussen = f.flaechen.filter((x) => x.rolle === 'figur').map((x) => poly(f, x.punkte));
  for (const loch of f.flaechen.filter((x) => x.rolle === 'aussparung')) {
    for (const q of poly(f, loch.punkte)) {
      if (!aussen.some((ap) => innen(q, ap))) fehler.push('Aussparung ragt aus der Figur');
    }
  }
  // Maße: Wert gleich dem Punktabstand; gesuchte Größen ohne Wert
  for (const m of f.masse) {
    const a = p.get(m.von);
    const b = p.get(m.bis);
    if (!a || !b) {
      fehler.push('Maß mit unbekanntem Punkt');
      continue;
    }
    if (m.gesucht && m.wert !== null) fehler.push(`Gesuchtes Maß ${m.bezeichner} enthält einen Wert`);
    if (m.wert !== null) {
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]) * mm;
      const w = num(m.wert) * mmJeLaenge(m.einheit);
      if (!nahe(d, w)) fehler.push(`Maß ${m.bezeichner}: Abbildung ${d} mm, Wert ${w} mm`);
    }
  }
  // Rechte Winkel: Skalarprodukt
  for (const w of f.rechteWinkel) {
    const s = p.get(w.scheitel) as V;
    const a = p.get(w.schenkel1) as V;
    const b = p.get(w.schenkel2) as V;
    const la = Math.hypot(a[0] - s[0], a[1] - s[1]);
    const lb = Math.hypot(b[0] - s[0], b[1] - s[1]);
    if (la === 0 || lb === 0 || Math.abs(skalarprodukt(s, a, b)) > 1e-4 * la * lb) fehler.push(`Winkel bei ${w.scheitel} nicht rechtwinklig`);
  }
  return fehler;
}

// ---------------------------------------------------------------------------
// SVG
// ---------------------------------------------------------------------------

/** Prüft die SVG-Zeichenkette auf Wohlgeformtheit (Tag-Stapel) und Sicherheit. */
export function pruefeSvg(r: RenderErgebnis, figur: EbeneFigur | SchraegbildFigur): string[] {
  const fehler: string[] = [];
  const svg = r.svg;
  if (!svg.startsWith('<svg ') || !svg.endsWith('</svg>')) fehler.push('kein svg-Element');
  if (/<script|<foreignObject|<image|<use|<a[ >]|href=|xlink:|\son[a-z]+=|url\((?!#)/i.test(svg)) fehler.push('unerlaubtes Element oder Attribut');
  if (/https?:\/\/(?!www\.w3\.org\/2000\/svg)/.test(svg)) fehler.push('externe Ressource');
  // Wohlgeformtheit
  const stapel: string[] = [];
  for (const m of svg.matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*?)(\/?)>/g)) {
    const [, zu, name, , selbst] = m as unknown as [string, string, string, string, string];
    if (selbst === '/') continue;
    if (zu === '/') {
      if (stapel.pop() !== name) fehler.push(`Tag-Schachtelung bei </${name}>`);
    } else {
      stapel.push(name);
    }
  }
  if (stapel.length > 0) fehler.push('ungeschlossene Tags');
  const vb = r.viewBox;
  if (!(vb[2] > 0 && vb[3] > 0)) fehler.push('viewBox ohne Fläche');
  if (!new RegExp(`viewBox="${vb.join(' ').replace(/\./g, '\\.')}"`).test(svg.replace(/(\d)\.0+(?!\d)/g, '$1'))) {
    // Zahlenformat (Rundung) kann abweichen; nur Existenz prüfen
    if (!/viewBox="[-\d. ]+"/.test(svg)) fehler.push('viewBox fehlt');
  }
  if (!/<title id="[^"]+">[^<]+<\/title>/.test(svg) || !/<desc id="[^"]+">[^<]+<\/desc>/.test(svg)) fehler.push('Titel oder Beschreibung fehlt');
  if (!/role="img"/.test(svg) || !/aria-labelledby=/.test(svg)) fehler.push('Zugänglichkeitsattribute fehlen');
  // Rechte Winkel nur als Winkelbogen mit Punkt: keine rect-Markierungen außerhalb eines Musters
  const ohnePattern = svg.replace(/<pattern[\s\S]*?<\/pattern>/g, '');
  if (/<rect/.test(ohnePattern)) fehler.push('rect-Element außerhalb eines Musters (quadratische Winkelmarkierung)');
  const erwartet = figur.kind === 'ebene-figur' ? figur.rechteWinkel.length : 0;
  const boegen = [...svg.matchAll(/<path d="M([-\d.]+) ([-\d.]+) A([-\d.]+) ([-\d.]+) 0 0 ([01]) ([-\d.]+) ([-\d.]+)"[^>]*data-art="rechter-winkel"/g)];
  const punkte = [...svg.matchAll(/<circle cx="([-\d.]+)" cy="([-\d.]+)" r="[-\d.]+"[^>]*data-art="rechter-winkel-punkt"/g)];
  if (boegen.length !== erwartet || punkte.length !== erwartet) fehler.push(`Winkelmarken: ${boegen.length} Bögen, ${punkte.length} Punkte, erwartet ${erwartet}`);
  // Gezeichnete Linien und deren Punkte (ohne die Winkelmarken selbst): Scheitel liegt auf einer Linie, Schenkel führen zu Punkten.
  const ecken: V[] = [];
  const linien: [V, V][] = [];
  for (const m of svg.matchAll(/<path d="([^"]+)"[^>]*data-art="(?!rechter-winkel)[^"]*"/g)) {
    const d = m[1] as string;
    const zahlen = [...d.matchAll(/-?\d+(?:\.\d+)?/g)].map((z) => Number(z[0]));
    const pts: V[] = [];
    for (let k = 0; k + 1 < zahlen.length; k += 2) pts.push([zahlen[k] as number, zahlen[k + 1] as number]);
    ecken.push(...pts);
    pts.forEach((q, k) => {
      if (k + 1 < pts.length) linien.push([q, pts[k + 1] as V]);
      else if (/Z/i.test(d)) linien.push([q, pts[0] as V]);
    });
  }
  boegen.forEach((b, i) => {
    const [x0, y0, r0, , sweep, x1, y1] = b.slice(1).map(Number) as [number, number, number, number, number, number, number];
    const d = punkte[i];
    if (!d) return;
    const [px, py] = [Number(d[1]), Number(d[2])];
    const sehne = Math.hypot(x1 - x0, y1 - y0);
    if (Math.abs(sehne - r0 * Math.SQRT2) > 0.05 * r0) fehler.push('Winkelbogen ist kein 90°-Bogen');
    const mx = (x0 + x1) / 2;
    const my = (y0 + y1) / 2;
    const nx = -(y1 - y0) / sehne;
    const ny = (x1 - x0) / sehne;
    // Zwei mögliche Mittelpunkte eines Kreisbogens mit Radius r0 durch beide Endpunkte; der SVG-Parameter
    // sweep (large-arc = 0) legt fest, welcher davon tatsächlich gezeichnet wird: Bei sweep = 1 gilt
    // kreuz(Anfang − M, Ende − M) > 0 (Bogen im Uhrzeigersinn auf dem Bildschirm, y nach unten).
    const kandidaten: V[] = [[mx + (nx * sehne) / 2, my + (ny * sehne) / 2], [mx - (nx * sehne) / 2, my - (ny * sehne) / 2]];
    const wirksam = kandidaten.find((c) => ((x0 - c[0]) * (y1 - c[1]) - (y0 - c[1]) * (x1 - c[0]) > 0) === (sweep === 1)) as V;
    // Der Scheitel ist der Eckpunkt der Figur, an dem beide Bogenenden auf Schenkeln liegen; die Sweep-Richtung
    // muss genau diesen Punkt als Bogenmittelpunkt ergeben (sonst wölbt sich der Bogen aus dem Winkel heraus).
    const nah = (u: V, v: V): boolean => Math.hypot(u[0] - v[0], u[1] - v[1]) < 0.05 * Math.max(1, r0);
    const aufLinie = linien.some(([u, v]) => {
      const len = Math.hypot(v[0] - u[0], v[1] - u[1]);
      const t = ((wirksam[0] - u[0]) * (v[0] - u[0]) + (wirksam[1] - u[1]) * (v[1] - u[1])) / (len * len);
      return len > 0 && t > -0.01 && t < 1.01 && Math.hypot(u[0] + t * (v[0] - u[0]) - wirksam[0], u[1] + t * (v[1] - u[1]) - wirksam[1]) < 0.05 * Math.max(1, r0);
    });
    if (!aufLinie) fehler.push('Winkelbogen: Mittelpunkt (aus Sweep-Richtung) liegt nicht auf der Figur – Bogenrichtung falsch');
    const aufSchenkel = (q: V): boolean => ecken.some((e) => {
      if (nah(e, wirksam)) return false;
      const ex = e[0] - wirksam[0];
      const ey = e[1] - wirksam[1];
      const qx = q[0] - wirksam[0];
      const qy = q[1] - wirksam[1];
      return Math.abs(ex * qy - ey * qx) < 0.02 * Math.hypot(ex, ey) * Math.hypot(qx, qy) && ex * qx + ey * qy > 0;
    });
    if (!aufSchenkel([x0, y0]) || !aufSchenkel([x1, y1])) fehler.push('Winkelbogen verläuft nicht zwischen den tatsächlichen Winkelschenkeln');
    const zumPunkt: V = [px - wirksam[0], py - wirksam[1]];
    const zuMitte: V = [mx - wirksam[0], my - wirksam[1]];
    const kreuz = zumPunkt[0] * zuMitte[1] - zumPunkt[1] * zuMitte[0];
    const abstandPunkt = Math.hypot(zumPunkt[0], zumPunkt[1]);
    // Punkt auf der Winkelhalbierenden innerhalb des Winkelbereichs (gleiche Seite wie die Sehnenmitte)
    if (Math.abs(kreuz) > 0.02 * abstandPunkt * Math.hypot(zuMitte[0], zuMitte[1]) || zumPunkt[0] * zuMitte[0] + zumPunkt[1] * zuMitte[1] <= 0) {
      fehler.push('Punkt liegt nicht auf der Winkelhalbierenden im Winkelbereich');
    }
    if (abstandPunkt >= r0 * 0.9 || abstandPunkt <= 0.2 * r0) fehler.push('Punkt liegt auf dem Bogen oder am Scheitel');
  });
  // Gesuchte Größen: nur Bezeichnung oder „?“
  if (figur.kind === 'ebene-figur') {
    for (const m of figur.masse.filter((x) => x.gesucht)) {
      const bez = m.bezeichner.replace(/_\{?([A-Za-z0-9]+)\}?/, '$1');
      const treffer = r.beschriftungen.filter((b) => b.art === 'mass' && b.text.replace(/\s/g, '') === `${bez}=?`.replace(/\s/g, ''));
      if (m.bezeichner !== '' && treffer.length === 0) fehler.push(`Gesuchte Größe ${m.bezeichner} nicht als „= ?“ beschriftet`);
      // Titel und Beschreibung (Screenreader) nennen keinen Wert der gesuchten Größe
      const kurz = bez.replace(/[^A-Za-z0-9]/g, '');
      if (m.bezeichner !== '' && new RegExp(`(^|[^A-Za-z0-9])${kurz}\\s*=\\s*[0-9]`).test(`${r.titel} ${r.beschreibung}`.replace(/_\{?([A-Za-z0-9]+)\}?/g, '$1'))) {
        fehler.push(`Beschreibung verrät den Wert der gesuchten Größe ${m.bezeichner}`);
      }
    }
  }
  // Beschriftungen liegen im Bild und überlappen einander nicht
  for (const b of r.beschriftungen) {
    if (b.x0 < vb[0] - 0.01 || b.y0 < vb[1] - 0.01 || b.x1 > vb[0] + vb[2] + 0.01 || b.y1 > vb[1] + vb[3] + 0.01) fehler.push(`Beschriftung ${b.text} außerhalb der viewBox`);
  }
  for (let i = 0; i < r.beschriftungen.length; i++) {
    for (let j = i + 1; j < r.beschriftungen.length; j++) {
      const a = r.beschriftungen[i] as RenderErgebnis['beschriftungen'][number];
      const c = r.beschriftungen[j] as RenderErgebnis['beschriftungen'][number];
      if (a.x0 < c.x1 && c.x0 < a.x1 && a.y0 < c.y1 && c.y0 < a.y1) fehler.push(`Beschriftungen überlappen: ${a.text} / ${c.text}`);
    }
  }
  return fehler;
}

/** Gesamtprüfung einer Aufgabe: Referenzwert aus der Abbildung, Ketten, Texte, Figur und SVG. */
export function pruefeAufgabeGeo(task: MathTask): string[] {
  const fehler: string[] = [];
  if (task.profile !== 'alle') fehler.push('Profil nicht „alle“');
  if (task.answerType !== 'number') fehler.push('Antworttyp nicht number');
  if (task.requiredForm !== (task.expected.d === 1 ? 'integer' : 'any')) fehler.push('requiredForm passt nicht zum Wert');
  if (task.calculatorAllowed !== false) fehler.push('Taschenrechner erlaubt');
  if (task.choices !== null) fehler.push('Antwortmöglichkeiten bei Zahleneingabe');
  const ref = referenzAusFigur(task);
  if (task.variant === 'seite-vervielfacht') {
    // Die Abbildung zeigt das ursprüngliche Rechteck; die Antwort gehört zum vergrößerten (Faktor in params).
    const [a, b, k, seite] = [Number(task.params['a']), Number(task.params['b']), Number(task.params['faktor']), String(task.params['seite'])];
    const neu = seite === 'a' ? k * a * b : a * k * b;
    if (!nahe(neu, num(task.expected))) fehler.push(`Referenz (Vervielfachung) ${neu} ≠ erwartet ${num(task.expected)}`);
  } else if (ref.wert !== null && !nahe(ref.wert, num(task.expected))) fehler.push(`Referenz (${ref.quelle}) ${ref.wert} ≠ erwartet ${num(task.expected)}`);
  fehler.push(...pruefeKetten(task), ...pruefeTexte(task), ...pruefeFigurDaten(task));
  if (task.figure !== null) {
    const r = renderFigure(task.figure, { id: 'pruefung' });
    if (r === null) fehler.push('Figur nicht renderbar');
    else fehler.push(...pruefeSvg(r, task.figure as EbeneFigur | SchraegbildFigur));
  }
  return fehler;
}

export { kreuzprodukt, skalarprodukt };
