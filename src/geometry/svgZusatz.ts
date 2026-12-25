// SVG-Renderer für die Abbildungen von Herrn Winkel und Frau Zufall (ZW-0): Diagramme, Kreisdiagramme,
// Baumdiagramme und Geometrieskizzen (Linien, Winkel, Kreise, Koordinatensystem mit vier Quadranten).
//
// Eigenständig wie svgRenderer.ts: keine Abhängigkeit von Phaser, HUD oder DOM; Ausgabe ist eine SVG-Zeichenkette
// ohne Skripte und externe Ressourcen. Zeichenregeln (docs/mathe/MATH_STYLE_GUIDE.md): Linienarten unterscheiden sich durch
// Strichmuster und Dicke, Sektoren durch Muster und Beschriftung, nicht nur durch Farbe; rechte Winkel als Bogen mit
// Punkt; Abbildungen zeigen nie den gesuchten Wert.

import type {
  BaumKnoten,
  BaumdiagrammFigure,
  DiagrammFigure,
  GeoSkizzeFigure,
  KoerperArt,
  KoerperFigure,
  KreisdiagrammFigure,
  ZahlengeradeFigure,
} from '../math/types';

export interface ZusatzErgebnis {
  readonly svg: string;
  readonly titel: string;
  readonly beschreibung: string;
  readonly viewBox: readonly [number, number, number, number];
}

const SCHRIFT = 16;
const KLEIN = 14;
/** Luft über den Überschriften: Je nach Systemschrift ragt der Textrahmen etwas über y = 0 hinaus (B02). */
const OBEN_LUFT = 3;
const FARBEN = {
  linie: '#1f2937',
  text: '#111827',
  gitter: '#d7dde6',
  gitterStark: '#9aa5b4',
  flaeche: '#dbe7fd',
  saeule: '#7aa2e3',
  markiert: '#1d4ed8',
  sektoren: ['#dbe7fd', '#fff1cc', '#e3f4e6', '#fde2e2', '#ede4fb', '#e0f2f1'],
};

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function f(x: number): string {
  const r = Math.round(x * 100) / 100;
  return Object.is(r, -0) ? '0' : String(r);
}

/** Geschätzte Textbreite (Systemschrift, Ziffern und Buchstaben gemittelt). */
function textBreite(text: string, groesse: number): number {
  return [...text].length * groesse * 0.62;
}

function text(t: string, x: number, y: number, opt: { groesse?: number; anker?: 'start' | 'middle' | 'end'; fett?: boolean; art?: string } = {}): string {
  const g = opt.groesse ?? SCHRIFT;
  return `<text x="${f(x)}" y="${f(y)}" font-size="${g}" text-anchor="${opt.anker ?? 'middle'}" dominant-baseline="middle" fill="${FARBEN.text}"${opt.fett ? ' font-weight="600"' : ''}${opt.art ? ` data-art="${opt.art}"` : ''}>${esc(t)}</text>`;
}

function huelle(id: string, titel: string, beschreibung: string, vb: [number, number, number, number], defs: string, inhalt: readonly string[]): ZusatzErgebnis {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map(f).join(' ')}" width="${f(vb[2])}" height="${f(vb[3])}" role="img" aria-labelledby="${id}-titel ${id}-beschr" font-family="system-ui, -apple-system, 'Segoe UI', Arial, sans-serif" style="max-width:100%;height:auto">` +
    `<title id="${id}-titel">${esc(titel)}</title><desc id="${id}-beschr">${esc(beschreibung)}</desc>` +
    (defs ? `<defs>${defs}</defs>` : '') +
    inhalt.join('') +
    '</svg>';
  return { svg, titel, beschreibung, viewBox: vb };
}

// ---------------------------------------------------------------------------
// Säulen-, Balken- und Liniendiagramm
// ---------------------------------------------------------------------------

function achsenWert(max: number, teilung: number, k: number): number {
  return (k * max) / teilung;
}

function zahl(v: number): string {
  return Number.isInteger(v) ? String(v) : String(v).replace('.', ',');
}

export function renderDiagramm(fig: DiagrammFigure, id: string): ZusatzErgebnis {
  const inhalt: string[] = [];
  const { achse } = fig;
  const n = fig.kategorien.length;
  const tickTexte = Array.from({ length: achse.teilung + 1 }, (_, k) => zahl(achsenWert(achse.max, achse.teilung, k)));
  const beschriftet = (k: number): boolean => k % achse.beschriftungAlle === 0;
  const titelY = 12;
  if (fig.art === 'balken') {
    const katBreite = Math.max(...fig.kategorien.map((k) => textBreite(k, KLEIN)), textBreite(fig.kategorienBezeichnung, KLEIN)) + 18;
    const x0 = katBreite;
    const breite = 320;
    const zeile = 38;
    const y0 = 44;
    const hoehe = n * zeile;
    inhalt.push(text(fig.titel, (x0 + breite) / 2 + 10, titelY, { fett: true }));
    for (let k = 0; k <= achse.teilung; k++) {
      const x = x0 + (k / achse.teilung) * breite;
      inhalt.push(`<line x1="${f(x)}" y1="${y0}" x2="${f(x)}" y2="${y0 + hoehe}" stroke="${k === 0 ? FARBEN.linie : beschriftet(k) ? FARBEN.gitterStark : FARBEN.gitter}" stroke-width="${k === 0 ? 2 : 1}"/>`);
      if (beschriftet(k)) inhalt.push(text(tickTexte[k] ?? '', x, y0 + hoehe + 14, { groesse: KLEIN }));
    }
    inhalt.push(`<line x1="${x0}" y1="${y0 + hoehe}" x2="${x0 + breite + 10}" y2="${y0 + hoehe}" stroke="${FARBEN.linie}" stroke-width="2"/>`);
    inhalt.push(text(achse.bezeichnung, x0 + breite / 2, y0 + hoehe + 34, { groesse: KLEIN }));
    inhalt.push(text(fig.kategorienBezeichnung, x0 - 8, y0 - 14, { groesse: KLEIN, anker: 'end' }));
    fig.kategorien.forEach((kat, i) => {
      const y = y0 + i * zeile + zeile / 2;
      const w = (fig.werte[i]! / achse.max) * breite;
      inhalt.push(`<rect x="${x0}" y="${f(y - 12)}" width="${f(w)}" height="24" fill="${FARBEN.saeule}" stroke="${FARBEN.linie}" stroke-width="1.5" data-art="balken"/>`);
      inhalt.push(text(kat, x0 - 8, y, { groesse: KLEIN, anker: 'end' }));
    });
    const vb: [number, number, number, number] = [0, -OBEN_LUFT, x0 + breite + 24, y0 + hoehe + 46 + OBEN_LUFT];
    return huelle(id, fig.titel, beschreibeDiagramm(fig), vb, '', inhalt);
  }
  const links = Math.max(...tickTexte.map((t) => textBreite(t, KLEIN))) + 14;
  const x0 = links;
  const y0 = 50;
  const hoehe = 220;
  const slot = Math.max(48, Math.min(76, 380 / n));
  const breite = slot * n;
  const yWert = (v: number): number => y0 + hoehe - (v / achse.max) * hoehe;
  inhalt.push(text(fig.titel, x0 + breite / 2, titelY, { fett: true }));
  inhalt.push(text(achse.bezeichnung, x0 - 4, y0 - 20, { groesse: KLEIN, anker: 'start' }));
  for (let k = 0; k <= achse.teilung; k++) {
    const y = y0 + hoehe - (k / achse.teilung) * hoehe;
    inhalt.push(`<line x1="${f(x0)}" y1="${f(y)}" x2="${f(x0 + breite)}" y2="${f(y)}" stroke="${k === 0 ? FARBEN.linie : beschriftet(k) ? FARBEN.gitterStark : FARBEN.gitter}" stroke-width="${k === 0 ? 2 : 1}"/>`);
    inhalt.push(`<line x1="${f(x0 - 4)}" y1="${f(y)}" x2="${f(x0)}" y2="${f(y)}" stroke="${FARBEN.linie}" stroke-width="1.5"/>`);
    if (beschriftet(k)) inhalt.push(text(tickTexte[k] ?? '', x0 - 7, y, { groesse: KLEIN, anker: 'end' }));
  }
  inhalt.push(`<line x1="${f(x0)}" y1="${f(y0 - 8)}" x2="${f(x0)}" y2="${f(y0 + hoehe)}" stroke="${FARBEN.linie}" stroke-width="2"/>`);
  const punkte: string[] = [];
  fig.kategorien.forEach((kat, i) => {
    const xm = x0 + slot * i + slot / 2;
    const v = fig.werte[i]!;
    if (fig.art === 'saeulen') {
      const w = slot * 0.55;
      inhalt.push(`<rect x="${f(xm - w / 2)}" y="${f(yWert(v))}" width="${f(w)}" height="${f(y0 + hoehe - yWert(v))}" fill="${FARBEN.saeule}" stroke="${FARBEN.linie}" stroke-width="1.5" data-art="saeule"/>`);
    } else {
      punkte.push(`${f(xm)},${f(yWert(v))}`);
      inhalt.push(`<line x1="${f(xm)}" y1="${f(y0 + hoehe)}" x2="${f(xm)}" y2="${f(y0 + hoehe + 4)}" stroke="${FARBEN.linie}" stroke-width="1.5"/>`);
    }
    inhalt.push(text(kat, xm, y0 + hoehe + 16, { groesse: KLEIN }));
  });
  if (fig.art === 'linie') {
    inhalt.push(`<polyline points="${punkte.join(' ')}" fill="none" stroke="${FARBEN.markiert}" stroke-width="2.5" data-art="linie"/>`);
    for (const p of punkte) {
      const [x, y] = p.split(',');
      inhalt.push(`<circle cx="${x}" cy="${y}" r="4" fill="${FARBEN.markiert}" data-art="datenpunkt"/>`);
    }
  }
  inhalt.push(text(fig.kategorienBezeichnung, x0 + breite / 2, y0 + hoehe + 36, { groesse: KLEIN }));
  const vb: [number, number, number, number] = [0, -OBEN_LUFT, x0 + breite + 12, y0 + hoehe + 50 + OBEN_LUFT];
  return huelle(id, fig.titel, beschreibeDiagramm(fig), vb, '', inhalt);
}

function beschreibeDiagramm(fig: DiagrammFigure): string {
  const art = fig.art === 'saeulen' ? 'Säulendiagramm' : fig.art === 'balken' ? 'Balkendiagramm' : 'Liniendiagramm';
  const schritt = zahl(fig.achse.max / fig.achse.teilung);
  return `${art} „${fig.titel}“ mit ${fig.kategorien.length} Einträgen (${fig.kategorienBezeichnung}: ${fig.kategorien.join(', ')}). Die Achse „${fig.achse.bezeichnung}“ reicht von 0 bis ${zahl(fig.achse.max)}; Gitterlinien im Abstand ${schritt}. Die Werte sind am Gitter abzulesen.`;
}

// ---------------------------------------------------------------------------
// Zahlengerade (GK-1)
// ---------------------------------------------------------------------------

export function renderZahlengerade(fig: ZahlengeradeFigure, id: string): ZusatzErgebnis {
  const breite = 420;
  const x = (strich: number): number => 24 + (strich / fig.teilstriche) * (breite - 60);
  const y = 44;
  const beschriftet = new Set(fig.beschriftungen.map((b) => b.strich));
  const inhalt = [`<line x1="8" y1="${y}" x2="${breite - 8}" y2="${y}" stroke="${FARBEN.linie}" stroke-width="2" marker-end="url(#${id}-spitze)"/>`];
  for (let i = 0; i <= fig.teilstriche; i++) {
    const h = beschriftet.has(i) ? 9 : 5;
    inhalt.push(`<line x1="${f(x(i))}" y1="${y - h}" x2="${f(x(i))}" y2="${y + h}" stroke="${FARBEN.linie}" stroke-width="${beschriftet.has(i) ? 2 : 1.3}" data-art="teilstrich"/>`);
  }
  for (const b of fig.beschriftungen) inhalt.push(text(b.text, x(b.strich), y + 22, { art: 'skalenwert' }));
  for (const p of fig.punkte) {
    inhalt.push(`<circle cx="${f(x(p.strich))}" cy="${y}" r="5" fill="${FARBEN.markiert}" data-art="punkt"/>`);
    inhalt.push(text(p.name, x(p.strich), y - 20, { fett: true, art: 'name' }));
  }
  const beschreibung = `Zahlengerade mit gleich langen Abschnitten. Beschriftet sind ${fig.beschriftungen.map((b) => `Teilstrich ${b.strich + 1} mit ${b.text}`).join(', ')}. ${fig.punkte.map((p) => `Punkt ${p.name} liegt auf Teilstrich ${p.strich + 1}`).join('; ')}.`;
  const defs = `<marker id="${id}-spitze" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0L10 5L0 10z" fill="${FARBEN.linie}"/></marker>`;
  return huelle(id, 'Zahlengerade', beschreibung, [0, 0, breite, 80], defs, inhalt);
}

// ---------------------------------------------------------------------------
// Geometrische Körper (GK-5)
// ---------------------------------------------------------------------------

/** Flächen (hell gefüllt), sichtbare und verdeckte Kanten als SVG-Pfade im Feld 200 × 170; die Beschreibung nennt den Namen nicht. */
const KOERPER: Record<KoerperArt, { flaeche: string; sichtbar: string; verdeckt: string; text: string }> = {
  wuerfel: { flaeche: 'M40 60H130V150H40zM40 60L72 28H162L130 60zM130 60L162 28V118L130 150z', sichtbar: 'M40 60H130V150H40zM40 60L72 28H162L130 60M162 28V118L130 150', verdeckt: 'M40 150L72 118H162M72 118V28', text: 'Körper aus sechs gleich großen Quadraten' },
  quader: { flaeche: 'M20 80H140V145H20zM20 80L55 45H175L140 80zM140 80L175 45V110L140 145z', sichtbar: 'M20 80H140V145H20zM20 80L55 45H175L140 80M175 45V110L140 145', verdeckt: 'M20 145L55 110H175M55 110V45', text: 'Körper aus sechs Rechtecken, gegenüberliegende sind gleich groß' },
  prisma: { flaeche: 'M20 145H110L65 65zM110 145L175 100L130 20L65 65z', sichtbar: 'M20 145H110L65 65zM65 65L130 20L175 100L110 145', verdeckt: 'M20 145L85 100H175M85 100L130 20', text: 'Körper mit zwei zueinander parallelen, gleich großen Dreiecken und drei Rechtecken' },
  pyramide: { flaeche: 'M25 145H130L105 20zM130 145L175 105L105 20z', sichtbar: 'M25 145H130L105 20zM130 145L175 105L105 20', verdeckt: 'M25 145L70 105H175M70 105L105 20', text: 'Körper mit einem Viereck als Grundfläche und vier Dreiecken, die in einer Spitze zusammentreffen' },
  zylinder: { flaeche: 'M45 40A55 16 0 0 1 155 40V135A55 16 0 0 1 45 135z', sichtbar: 'M45 40A55 16 0 0 1 155 40A55 16 0 0 1 45 40V135A55 16 0 0 0 155 135V40', verdeckt: 'M45 135A55 16 0 0 1 155 135', text: 'Körper mit zwei gleich großen, zueinander parallelen Kreisflächen und einer gekrümmten Seitenfläche' },
  kegel: { flaeche: 'M45 135A55 16 0 0 0 155 135L100 20z', sichtbar: 'M45 135A55 16 0 0 0 155 135L100 20z', verdeckt: 'M45 135A55 16 0 0 1 155 135', text: 'Körper mit einer Kreisfläche und einer gekrümmten Seitenfläche, die in einer Spitze endet' },
  kugel: { flaeche: 'M35 85A65 65 0 0 1 165 85A65 65 0 0 1 35 85z', sichtbar: 'M35 85A65 65 0 0 1 165 85A65 65 0 0 1 35 85A65 18 0 0 0 165 85', verdeckt: 'M35 85A65 18 0 0 1 165 85', text: 'Körper mit nur einer, überall gekrümmten Fläche' },
};

export function renderKoerper(fig: KoerperFigure, id: string): ZusatzErgebnis {
  const k = KOERPER[fig.koerper];
  return huelle(id, 'Geometrischer Körper', `${k.text}. Verdeckte Kanten sind gestrichelt.`, [0, 0, 200, 170], '', [
    `<path d="${k.flaeche}" fill="${FARBEN.flaeche}" stroke="none" data-art="koerperflaeche"/>`,
    `<path d="${k.verdeckt}" fill="none" stroke="${FARBEN.linie}" stroke-width="1.4" stroke-dasharray="5 4" data-art="verdeckte-kante"/>`,
    `<path d="${k.sichtbar}" fill="none" stroke="${FARBEN.linie}" stroke-width="2.4" stroke-linejoin="round" data-art="sichtbare-kante"/>`,
  ]);
}

// ---------------------------------------------------------------------------
// Kreisdiagramm
// ---------------------------------------------------------------------------

const MUSTER = ['', 'schraeg', 'punkte', 'kreuz', 'quer', 'senkrecht'];

function musterDefs(id: string): string {
  return (
    `<pattern id="${id}-schraeg" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#475569" stroke-width="1.5"/></pattern>` +
    `<pattern id="${id}-punkte" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1.4" fill="#475569"/></pattern>` +
    `<pattern id="${id}-kreuz" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0 5H10M5 0V10" stroke="#475569" stroke-width="1"/></pattern>` +
    `<pattern id="${id}-quer" width="8" height="8" patternUnits="userSpaceOnUse"><line x1="0" y1="4" x2="8" y2="4" stroke="#475569" stroke-width="1.5"/></pattern>` +
    `<pattern id="${id}-senkrecht" width="8" height="8" patternUnits="userSpaceOnUse"><line x1="4" y1="0" x2="4" y2="8" stroke="#475569" stroke-width="1.5"/></pattern>`
  );
}

export function renderKreisdiagramm(fig: KreisdiagrammFigure, id: string): ZusatzErgebnis {
  const R = 100;
  const labelBreite = Math.max(...fig.sektoren.map((s) => textBreite(s.beschriftung, KLEIN)));
  const cx = labelBreite + 30 + R;
  const cy = 40 + R;
  const inhalt: string[] = [];
  inhalt.push(text(fig.titel, cx, 12, { fett: true }));
  // Winkel im Uhrzeigersinn ab „oben“ (12 Uhr), in Bildschirmkoordinaten.
  const punkt = (anteil: number, r: number): [number, number] => {
    const w = anteil * 2 * Math.PI;
    return [cx + r * Math.sin(w), cy - r * Math.cos(w)];
  };
  let start = 0;
  fig.sektoren.forEach((s, i) => {
    const a = s.anteil.n / s.anteil.d;
    const ende = start + a;
    const pfad: string[] = [`M${f(cx)} ${f(cy)}`];
    const schritte = Math.max(2, Math.ceil(a * 72));
    for (let k = 0; k <= schritte; k++) {
      const [x, y] = punkt(start + (a * k) / schritte, R);
      pfad.push(`L${f(x)} ${f(y)}`);
    }
    pfad.push('Z');
    const d = pfad.join(' ');
    inhalt.push(`<path d="${d}" fill="${FARBEN.sektoren[i % FARBEN.sektoren.length]}" stroke="none" data-art="sektor"/>`);
    const muster = MUSTER[i % MUSTER.length];
    if (muster) inhalt.push(`<path d="${d}" fill="url(#${id}-${muster})" stroke="none"/>`);
    start = ende;
  });
  if (fig.teilung > 1) {
    for (let k = 0; k < fig.teilung; k++) {
      const [x, y] = punkt(k / fig.teilung, R);
      inhalt.push(`<line x1="${f(cx)}" y1="${f(cy)}" x2="${f(x)}" y2="${f(y)}" stroke="#64748b" stroke-width="1" stroke-dasharray="3 3" data-art="hilfsradius"/>`);
    }
  }
  start = 0;
  fig.sektoren.forEach((s) => {
    const [x, y] = punkt(start, R);
    inhalt.push(`<line x1="${f(cx)}" y1="${f(cy)}" x2="${f(x)}" y2="${f(y)}" stroke="${FARBEN.linie}" stroke-width="2"/>`);
    start += s.anteil.n / s.anteil.d;
  });
  inhalt.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${R}" fill="none" stroke="${FARBEN.linie}" stroke-width="2"/>`);
  start = 0;
  let minX = 0;
  let maxX = 0;
  fig.sektoren.forEach((s) => {
    const a = s.anteil.n / s.anteil.d;
    const mitte = start + a / 2;
    const [lx, ly] = punkt(mitte, R + 12);
    const [px, py] = punkt(mitte, R * 0.75);
    const anker = lx > cx + 4 ? 'start' : lx < cx - 4 ? 'end' : 'middle';
    const ty = anker === 'middle' ? (ly < cy ? ly - 6 : ly + 6) : ly;
    inhalt.push(`<line x1="${f(px)}" y1="${f(py)}" x2="${f(lx)}" y2="${f(ly)}" stroke="${FARBEN.linie}" stroke-width="1"/>`);
    inhalt.push(text(s.beschriftung, lx + (anker === 'start' ? 3 : anker === 'end' ? -3 : 0), ty, { groesse: KLEIN, anker, art: 'sektor-text' }));
    const w = textBreite(s.beschriftung, KLEIN);
    minX = Math.min(minX, anker === 'end' ? lx - w - 6 : anker === 'middle' ? lx - w / 2 : lx);
    maxX = Math.max(maxX, anker === 'start' ? lx + w + 6 : anker === 'middle' ? lx + w / 2 : lx);
    start += a;
  });
  const breite = Math.max(cx + R + 20, maxX + 10, cx * 2);
  const vb: [number, number, number, number] = [Math.min(0, minX - 4), -OBEN_LUFT, breite - Math.min(0, minX - 4), cy + R + 34 + OBEN_LUFT];
  const anteile = fig.sektoren.map((s) => s.beschriftung).join(', ');
  const beschreibung = `Kreisdiagramm „${fig.titel}“ mit ${fig.sektoren.length} Sektoren (${anteile}), beginnend oben im Uhrzeigersinn.${fig.teilung > 1 ? ` Gestrichelte Hilfslinien teilen den Kreis in ${fig.teilung} gleich große Teile.` : ''}`;
  return huelle(id, fig.titel, beschreibung, vb, musterDefs(id), inhalt);
}

// ---------------------------------------------------------------------------
// Baumdiagramm
// ---------------------------------------------------------------------------

export function renderBaumdiagramm(fig: BaumdiagrammFigure, id: string): ZusatzErgebnis {
  const ZEILE = 28;
  const OBEN = 34;
  const inhalt: string[] = [];
  const knotenTexte: string[] = [];
  let blatt = 0;
  const textW = (t: string): number => Math.max(14, textBreite(t, KLEIN));
  // Lange Beschriftungen rücken die Spalten auseinander, damit jeder Ast mindestens 24 Einheiten lang sichtbar bleibt.
  const abstand = (k: BaumKnoten): number => Math.max(0, ...k.kinder.map((c) => Math.max((textW(k.text) + textW(c.text)) / 2 + 36, abstand(c))));
  const SPALTE = Math.max(120, ...fig.aeste.map((k) => Math.max(textW(k.text) / 2 + 34, abstand(k))));
  // Liefert die y-Position des Knotens.
  const zeichne = (k: BaumKnoten, ebene: number): number => {
    knotenTexte.push(k.text);
    let y: number;
    if (k.kinder.length === 0) {
      y = OBEN + blatt * ZEILE + ZEILE / 2;
      blatt += 1;
    } else {
      const ys = k.kinder.map((c) => zeichne(c, ebene + 1));
      y = (ys[0]! + ys[ys.length - 1]!) / 2;
      const x = 24 + ebene * SPALTE;
      k.kinder.forEach((c, i) => {
        inhalt.push(`<line x1="${f(x + textW(k.text) / 2 + 6)}" y1="${f(y)}" x2="${f(x + SPALTE - textW(c.text) / 2 - 6)}" y2="${f(ys[i]!)}" stroke="${FARBEN.linie}" stroke-width="1.5"/>`);
      });
    }
    const x = 24 + ebene * SPALTE;
    const fehlt = k.text === '?';
    if (fehlt) inhalt.push(`<rect x="${f(x - 12)}" y="${f(y - 11)}" width="24" height="22" fill="#fff7d6" stroke="${FARBEN.linie}" stroke-dasharray="4 2"/>`);
    inhalt.push(text(k.text, x, y, { groesse: KLEIN, art: fehlt ? 'luecke' : 'knoten' }));
    return y;
  };
  const wurzelYs = fig.aeste.map((k) => zeichne(k, 1));
  const wy = (wurzelYs[0]! + wurzelYs[wurzelYs.length - 1]!) / 2;
  inhalt.unshift(`<circle cx="24" cy="${f(wy)}" r="4" fill="${FARBEN.linie}" data-art="wurzel"/>`);
  fig.aeste.forEach((k, i) => {
    inhalt.unshift(`<line x1="28" y1="${f(wy)}" x2="${f(24 + SPALTE - textW(k.text) / 2 - 6)}" y2="${f(wurzelYs[i]!)}" stroke="${FARBEN.linie}" stroke-width="1.5"/>`);
  });
  fig.stufen.forEach((s, i) => inhalt.push(text(s, 24 + (i + 1) * SPALTE, 12, { groesse: KLEIN, fett: true })));
  const tiefe = fig.stufen.length;
  const maxText = Math.max(...knotenTexte.map(textW), ...fig.stufen.map((s) => textBreite(s, KLEIN)));
  const vb: [number, number, number, number] = [0, -OBEN_LUFT, 24 + tiefe * SPALTE + maxText / 2 + 12, OBEN + blatt * ZEILE + 6 + OBEN_LUFT];
  const luecken = knotenTexte.filter((t) => t === '?').length;
  const beschreibung = `Baumdiagramm mit ${tiefe} Stufen (${fig.stufen.join(', ')}) und ${blatt} Pfaden.${luecken > 0 ? ` ${luecken} Eintrag ist mit einem Fragezeichen markiert.` : ''}`;
  return huelle(id, 'Baumdiagramm', beschreibung, vb, '', inhalt);
}

// ---------------------------------------------------------------------------
// Geometrieskizze und Koordinatensystem
// ---------------------------------------------------------------------------

type P = readonly [number, number];

function bogenPunkte(m: P, r: number, von: number, bis: number): P[] {
  let ende = bis;
  while (ende <= von) ende += 360;
  const n = Math.max(4, Math.ceil((ende - von) / 5));
  return Array.from({ length: n + 1 }, (_, k) => {
    const w = ((von + ((ende - von) * k) / n) * Math.PI) / 180;
    return [m[0] + r * Math.cos(w), m[1] + r * Math.sin(w)] as const;
  });
}

/** Schnitt einer Geraden p + t·d mit einem achsenparallelen Rechteck: Parameterintervall [t0, t1]. */
function clip(p: P, d: P, box: { x0: number; x1: number; y0: number; y1: number }): [number, number] {
  let t0 = -Infinity;
  let t1 = Infinity;
  const achse = (pp: number, dd: number, lo: number, hi: number): void => {
    if (Math.abs(dd) < 1e-12) return;
    const a = (lo - pp) / dd;
    const b = (hi - pp) / dd;
    t0 = Math.max(t0, Math.min(a, b));
    t1 = Math.min(t1, Math.max(a, b));
  };
  achse(p[0], d[0], box.x0, box.x1);
  achse(p[1], d[1], box.y0, box.y1);
  return [t0, t1];
}

/** Innenrand der Skizzen in Bildpunkten. */
const PAD = 14;

/**
 * Lage des Koordinatengitters im Bild (viewBox-Koordinaten), damit eine Eingabe durch Antippen denselben Maßstab benutzt
 * wie die Zeichnung (GK-1, AF07).
 */
export function gitterLage(k: NonNullable<GeoSkizzeFigure['koordinaten']>): { readonly u: number; readonly x: (x: number) => number; readonly y: (y: number) => number; readonly vonBild: (px: number, py: number) => readonly [number, number] } {
  const [x0, x1, y0, y1] = [k.xMin - 0.6, k.xMax + 0.6, k.yMin - 0.6, k.yMax + 0.6];
  const u = Math.min(34, 380 / (x1 - x0), 300 / (y1 - y0));
  return { u, x: (x) => PAD + (x - x0) * u, y: (y) => PAD + (y1 - y) * u, vonBild: (px, py) => [(px - PAD) / u + x0, y1 - (py - PAD) / u] };
}

export function renderGeoSkizze(fig: GeoSkizzeFigure, id: string): ZusatzErgebnis {
  const pkt = new Map<string, P>(fig.punkte.map((p) => [p.name, [p.x, p.y] as const]));
  const hole = (n: string): P => {
    const p = pkt.get(n);
    if (!p) throw new Error(`Skizze: unbekannter Punkt ${n}`);
    return p;
  };
  // Grenzen in mathematischen Koordinaten.
  let box: { x0: number; x1: number; y0: number; y1: number };
  if (fig.koordinaten) {
    const k = fig.koordinaten;
    box = { x0: k.xMin - 0.6, x1: k.xMax + 0.6, y0: k.yMin - 0.6, y1: k.yMax + 0.6 };
  } else {
    const xs: number[] = [];
    const ys: number[] = [];
    for (const p of fig.punkte) {
      xs.push(p.x);
      ys.push(p.y);
    }
    for (const k of fig.kreise) {
      const m = hole(k.mittelpunkt);
      xs.push(m[0] - k.radius, m[0] + k.radius);
      ys.push(m[1] - k.radius, m[1] + k.radius);
    }
    for (const b of fig.boegen) {
      for (const q of bogenPunkte(hole(b.mittelpunkt), b.radius, b.vonGrad, b.bisGrad)) {
        xs.push(q[0]);
        ys.push(q[1]);
      }
    }
    const rand = fig.linien.some((l) => l.art !== 'strecke') ? 1.2 : 0.6;
    box = { x0: Math.min(...xs) - rand, x1: Math.max(...xs) + rand, y0: Math.min(...ys) - rand, y1: Math.max(...ys) + rand };
    if (fig.raster) box = { x0: Math.floor(box.x0), x1: Math.ceil(box.x1), y0: Math.floor(box.y0), y1: Math.ceil(box.y1) };
  }
  const w = box.x1 - box.x0;
  const h = box.y1 - box.y0;
  const u = Math.min(fig.koordinaten ? 34 : 40, 380 / w, 300 / h);
  const X = (x: number): number => PAD + (x - box.x0) * u;
  const Y = (y: number): number => PAD + (box.y1 - y) * u;
  const S = (p: P): string => `${f(X(p[0]))},${f(Y(p[1]))}`;
  const inhalt: string[] = [];
  const hinder: P[] = []; // Bildschirmpunkte, die Beschriftungen meiden sollen
  const boxen: Box[] = []; // Beschriftungen, die im Bild liegen müssen
  const breite = w * u + 2 * PAD;
  const hoehe = h * u + 2 * PAD;

  if (fig.koordinaten || fig.raster) {
    for (let x = Math.ceil(box.x0); x <= Math.floor(box.x1); x++) {
      inhalt.push(`<line x1="${f(X(x))}" y1="${f(Y(box.y0))}" x2="${f(X(x))}" y2="${f(Y(box.y1))}" stroke="${FARBEN.gitter}" stroke-width="1"/>`);
    }
    for (let y = Math.ceil(box.y0); y <= Math.floor(box.y1); y++) {
      inhalt.push(`<line x1="${f(X(box.x0))}" y1="${f(Y(y))}" x2="${f(X(box.x1))}" y2="${f(Y(y))}" stroke="${FARBEN.gitter}" stroke-width="1"/>`);
    }
  }
  if (fig.koordinaten) {
    const k = fig.koordinaten;
    const pfeil = (x1: number, y1: number, x2: number, y2: number): string =>
      `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${FARBEN.linie}" stroke-width="1.8" marker-end="url(#${id}-pfeil)"/>`;
    inhalt.push(pfeil(X(box.x0), Y(0), X(box.x1), Y(0)));
    inhalt.push(pfeil(X(0), Y(box.y0), X(0), Y(box.y1)));
    inhalt.push(text('x', X(box.x1) + 8, Y(0), { groesse: KLEIN }));
    inhalt.push(text('y', X(0), Y(box.y1) - 9, { groesse: KLEIN }));
    boxen.push(textBox('x', X(box.x1) + 8, Y(0), KLEIN, 'middle'), textBox('y', X(0), Y(box.y1) - 9, KLEIN, 'middle'));
    for (let x = k.xMin; x <= k.xMax; x++) {
      if (x === 0) continue;
      inhalt.push(`<line x1="${f(X(x))}" y1="${f(Y(0) - 3)}" x2="${f(X(x))}" y2="${f(Y(0) + 3)}" stroke="${FARBEN.linie}" stroke-width="1.2"/>`);
      inhalt.push(text(x < 0 ? `\u2212${-x}` : String(x), X(x), Y(0) + 12, { groesse: 12, art: 'achsenzahl' }));
    }
    for (let y = k.yMin; y <= k.yMax; y++) {
      if (y === 0) continue;
      inhalt.push(`<line x1="${f(X(0) - 3)}" y1="${f(Y(y))}" x2="${f(X(0) + 3)}" y2="${f(Y(y))}" stroke="${FARBEN.linie}" stroke-width="1.2"/>`);
      inhalt.push(text(y < 0 ? `\u2212${-y}` : String(y), X(0) - 6, Y(y), { groesse: 12, anker: 'end', art: 'achsenzahl' }));
    }
    inhalt.push(text('O', X(0) - 8, Y(0) + 12, { groesse: 12 }));
    for (let x = k.xMin; x <= k.xMax; x++) hinder.push([X(x), Y(0) + 12]);
    for (let y = k.yMin; y <= k.yMax; y++) hinder.push([X(0) - 10, Y(y)]);
    // Beide Pfeilspitzen (rund 13 lang, 7 je Seite) freihalten, sonst verdecken sie Namen an den Achsenenden (B01).
    for (const [laengs, quer] of [[0, 0], [6.5, 0], [6.5, 3.5], [6.5, -3.5], [13, 0], [13, 7], [13, -7]] as const) {
      hinder.push([X(box.x1) - laengs, Y(0) + quer], [X(0) + quer, Y(box.y1) + laengs]);
    }
  }

  for (const b of fig.boegen) {
    const q = bogenPunkte(hole(b.mittelpunkt), b.radius, b.vonGrad, b.bisGrad);
    if (b.art === 'sektor') {
      inhalt.push(`<polygon points="${[hole(b.mittelpunkt), ...q].map(S).join(' ')}" fill="${FARBEN.flaeche}" stroke="${FARBEN.markiert}" stroke-width="2.5" data-art="sektor"/>`);
    } else {
      inhalt.push(`<polyline points="${q.map(S).join(' ')}" fill="none" stroke="#475569" stroke-width="1.2" data-art="konstruktionsbogen"/>`);
    }
  }
  for (const p of fig.polygone) {
    inhalt.push(`<polygon points="${p.punkte.map((n) => S(hole(n))).join(' ')}" fill="${p.flaeche ? FARBEN.flaeche : 'none'}" stroke="${FARBEN.linie}" stroke-width="2.2" stroke-linejoin="round"${p.flaeche && fig.koordinaten ? ' fill-opacity="0.55"' : ''} data-art="polygon"/>`);
    // Beschriftungen meiden auch die Seiten.
    p.punkte.forEach((n, i) => {
      const [a, b] = [hole(n), hole(p.punkte[(i + 1) % p.punkte.length]!)];
      for (let k = 0; k <= 20; k++) hinder.push([X(a[0] + ((b[0] - a[0]) * k) / 20), Y(a[1] + ((b[1] - a[1]) * k) / 20)]);
    });
  }
  for (const k of fig.kreise) {
    const m = hole(k.mittelpunkt);
    inhalt.push(`<circle cx="${f(X(m[0]))}" cy="${f(Y(m[1]))}" r="${f(k.radius * u)}" fill="${k.flaeche ? FARBEN.flaeche : 'none'}" stroke="${FARBEN.linie}" stroke-width="2.2" data-art="kreis"/>`);
    for (let i = 0; i < 24; i++) {
      const wi = (i * Math.PI) / 12;
      hinder.push([X(m[0] + k.radius * Math.cos(wi)), Y(m[1] + k.radius * Math.sin(wi))]);
    }
  }
  const innen = { x0: box.x0 + 0.15, x1: box.x1 - 0.15, y0: box.y0 + 0.15, y1: box.y1 - 0.15 };
  const namen: string[] = [];
  const sichtbar: { name: string; strecke: boolean; a: P; d: P; t0: number; t1: number }[] = [];
  for (const l of fig.linien) {
    const a = hole(l.von);
    const b = hole(l.bis);
    const d: P = [b[0] - a[0], b[1] - a[1]];
    let [t0, t1] = l.art === 'strecke' ? [0, 1] : clip(a, d, innen);
    if (l.art === 'halbgerade') t0 = 0;
    const p0: P = [a[0] + t0 * d[0], a[1] + t0 * d[1]];
    const p1: P = [a[0] + t1 * d[0], a[1] + t1 * d[1]];
    const stil =
      l.stil === 'achse'
        ? `stroke="${FARBEN.markiert}" stroke-width="2" stroke-dasharray="10 4 2 4"`
        : l.stil === 'hilfslinie'
          ? `stroke="#475569" stroke-width="1.4" stroke-dasharray="6 4"`
          : l.stil === 'markiert'
            ? `stroke="${FARBEN.markiert}" stroke-width="3.6"`
            : `stroke="${FARBEN.linie}" stroke-width="2.2"`;
    inhalt.push(`<line x1="${f(X(p0[0]))}" y1="${f(Y(p0[1]))}" x2="${f(X(p1[0]))}" y2="${f(Y(p1[1]))}" ${stil} stroke-linecap="round"${l.pfeil ? ` marker-end="url(#${id}-verschiebung)"` : ''} data-art="${l.pfeil ? 'pfeil' : l.art}"/>`);
    for (let k = 0; k <= 30; k++) {
      const t = t0 + ((t1 - t0) * k) / 30;
      hinder.push([X(a[0] + t * d[0]), Y(a[1] + t * d[1])]);
    }
    if (l.name) sichtbar.push({ name: l.name, strecke: l.art === 'strecke', a, d, t0, t1 });
  }
  for (const s of fig.streckenText) {
    const a = hole(s.von);
    const b = hole(s.bis);
    const m: P = [X((a[0] + b[0]) / 2), Y((a[1] + b[1]) / 2)];
    const d: P = [X(b[0]) - X(a[0]), Y(b[1]) - Y(a[1])];
    const len = Math.hypot(d[0], d[1]) || 1;
    const nrm: P = [-d[1] / len, d[0] / len];
    const abst = 10 + textBreite(s.text, KLEIN) * Math.abs(nrm[0]) * 0.5 + 4;
    // Seitenlängen stehen außen an der Figur; innen lägen sie in schmalen Dreiecken an der falschen Seite. Das Bild wächst unten mit.
    const plaetze: P[] = [[m[0] + nrm[0] * abst, m[1] + nrm[1] * abst], [m[0] - nrm[0] * abst, m[1] - nrm[1] * abst]];
    const seite = fig.polygone.some((p) => p.punkte.some((n, i) => {
      const nach = p.punkte[(i + 1) % p.punkte.length];
      return (n === s.von && nach === s.bis) || (n === s.bis && nach === s.von);
    }));
    const aussen = plaetze.filter((c) => !fig.polygone.some((p) => liegtIn(c, p.punkte.map((n) => [X(hole(n)[0]), Y(hole(n)[1])]))));
    namen.push(platziere(s.text, seite && aussen.length === 1 ? aussen : plaetze, hinder, { breite, hoehe }, KLEIN, boxen));
    // Punktnamen meiden die ganze Breite des Texts, nicht nur seine Mitte (kurze Seiten, M06-GW-14).
    const t = boxen[boxen.length - 1]!;
    for (let k = 0; k <= 4; k++) hinder.push([t.x0 + ((t.x1 - t.x0) * k) / 4, (t.y0 + t.y1) / 2]);
  }
  for (const wi of fig.winkel) {
    const s = hole(wi.scheitel);
    const a = hole(wi.schenkel1);
    const b = hole(wi.schenkel2);
    const w1 = (Math.atan2(a[1] - s[1], a[0] - s[0]) * 180) / Math.PI;
    const w2 = (Math.atan2(b[1] - s[1], b[0] - s[0]) * 180) / Math.PI;
    const r = (wi.recht ? 16 : 24) / u;
    const q = bogenPunkte(s, r, w1, w2);
    const fl = [s, ...q];
    if (wi.bogen !== false) {
      inhalt.push(`<polygon points="${fl.map(S).join(' ')}" fill="#fde68a" fill-opacity="0.55" stroke="none"/>`);
      inhalt.push(`<polyline points="${q.map(S).join(' ')}" fill="none" stroke="${FARBEN.linie}" stroke-width="1.5" data-art="winkelbogen"/>`);
    }
    let ende = w2;
    while (ende <= w1) ende += 360;
    const mitte = (((w1 + ende) / 2) * Math.PI) / 180;
    if (wi.recht) {
      inhalt.push(`<circle cx="${f(X(s[0] + (r / 2) * Math.cos(mitte)))}" cy="${f(Y(s[1] + (r / 2) * Math.sin(mitte)))}" r="2" fill="${FARBEN.linie}" data-art="rechter-winkel"/>`);
    }
    if (wi.beschriftung) {
      const tw = textBreite(wi.beschriftung, KLEIN);
      // In spitzen Winkeln rückt die Beschriftung so weit nach außen, dass sie zwischen die Schenkel passt.
      const halb = (((ende - w1) / 2) * Math.PI) / 180;
      const platzbedarf = (tw / 2) * Math.abs(Math.sin(mitte)) + (KLEIN / 2) * Math.abs(Math.cos(mitte)) + 3;
      const kurz = Math.min(Math.hypot(a[0] - s[0], a[1] - s[1]), Math.hypot(b[0] - s[0], b[1] - s[1])) * u;
      const noetig = tw > 15 && halb < Math.PI / 6 ? Math.min(platzbedarf / Math.sin(halb), 0.7 * kurz, 90) : 0;
      const rr = Math.max((wi.recht ? 16 : 24) + 8 + tw * 0.45, noetig);
      const c: P = [X(s[0]) + rr * Math.cos(mitte), Y(s[1]) - rr * Math.sin(mitte)];
      namen.push(text(wi.beschriftung, c[0], c[1], { groesse: KLEIN, art: 'winkel-text' }));
      boxen.push(textBox(wi.beschriftung, c[0], c[1], KLEIN, 'middle'));
      hinder.push(c);
    }
  }
  for (const p of fig.punkte) {
    if (!p.beschriftet) continue;
    const q: P = [X(p.x), Y(p.y)];
    inhalt.push(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="3.5" fill="${FARBEN.linie}" data-art="punkt"/>`);
  }
  for (const p of fig.punkte) {
    if (!p.beschriftet) continue;
    const q: P = [X(p.x), Y(p.y)];
    const kand: P[] = [];
    // Neben einer Pfeilspitze ist es eng (B01): Der Name rückt quer zur Achse aus und darf etwas weiter weg stehen.
    const amPfeil = fig.koordinaten && ((p.y === 0 && X(box.x1) - q[0] < 26) || (p.x === 0 && q[1] - Y(box.y1) < 26));
    for (let k = 0; k < 8; k++) {
      const wk = (k * Math.PI) / 4 + Math.PI / 4;
      if (amPfeil && ((p.y === 0 && k % 4 === 3) || (p.x === 0 && k % 4 === 1))) continue;
      for (const r of amPfeil ? [14, 20] : [14]) kand.push([q[0] + r * Math.cos(wk), q[1] - r * Math.sin(wk)]);
    }
    const andere = fig.punkte.filter((o) => o !== p).map((o) => [X(o.x), Y(o.y)] as P);
    namen.push(platziere(p.name, kand, [...hinder, ...andere], { breite, hoehe }, SCHRIFT, boxen));
    hinder.push(q, letzteMitte(boxen));
  }
  // Namen der Linien zuletzt: nahe einem Ende der sichtbaren Linie, senkrecht versetzt und frei von Punktnamen und Winkelmaßen.
  for (const l of sichtbar) {
    const len = Math.hypot(l.d[0], l.d[1]) || 1;
    const nrm: P = [-l.d[1] / len, -l.d[0] / len]; // Bildschirmnormale (y nach unten)
    const kand: P[] = [];
    for (const anteil of l.strecke ? [0.5] : [0.88, 0.12, 0.78, 0.22]) {
      const t = l.t0 + (l.t1 - l.t0) * anteil;
      const q: P = [X(l.a[0] + t * l.d[0]), Y(l.a[1] + t * l.d[1])];
      kand.push([q[0] + nrm[0] * 14, q[1] + nrm[1] * 14], [q[0] - nrm[0] * 14, q[1] - nrm[1] * 14]);
    }
    namen.push(platziere(l.name, kand, hinder, { breite, hoehe }, SCHRIFT, boxen));
    hinder.push(letzteMitte(boxen));
  }
  inhalt.push(...namen);
  const spitze = fig.linien.some((l) => l.pfeil)
    ? `<marker id="${id}-verschiebung" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="${FARBEN.linie}"/></marker>`
    : '';
  const defs = fig.koordinaten
    ? `<marker id="${id}-pfeil" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${FARBEN.linie}"/></marker>`
    : '';
  // Bild so erweitern, dass alle Beschriftungen vollständig sichtbar sind.
  const vx0 = Math.min(0, ...boxen.map((b) => b.x0 - 3));
  const vy0 = Math.min(0, ...boxen.map((b) => b.y0 - 3));
  const vx1 = Math.max(breite, ...boxen.map((b) => b.x1 + 3));
  const vy1 = Math.max(hoehe, ...boxen.map((b) => b.y1 + 3));
  const vb: [number, number, number, number] = [vx0, vy0, vx1 - vx0, vy1 - vy0];
  return huelle(id, fig.koordinaten ? 'Koordinatensystem' : 'Geometrische Skizze', beschreibeSkizze(fig), vb, defs + spitze, inhalt);
}

/** Liegt der Punkt im Vieleck? (Strahl nach rechts, Schnitte zählen) */
function liegtIn([x, y]: P, ecken: readonly P[]): boolean {
  let innen = false;
  ecken.forEach(([x1, y1], i) => {
    const [x2, y2] = ecken[(i + 1) % ecken.length]!;
    if (y1 > y !== y2 > y && x < x1 + ((y - y1) * (x2 - x1)) / (y2 - y1)) innen = !innen;
  });
  return innen;
}

/** Mittelpunkt der zuletzt platzierten Beschriftung. */
function letzteMitte(boxen: readonly Box[]): P {
  const b = boxen[boxen.length - 1]!;
  return [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2];
}

/** Wählt unter den Kandidaten den Platz mit dem größten Abstand zu den Hindernissen (innerhalb des Bildes). */
function platziere(t: string, kand: readonly P[], hinder: readonly P[], bild: { breite: number; hoehe: number }, groesse = SCHRIFT, boxen?: Box[]): string {
  let best = kand[0]!;
  let bestWert = -Infinity;
  for (const c of kand) {
    const innen = c[0] > 6 && c[0] < bild.breite - 6 && c[1] > 8 && c[1] < bild.hoehe - 8;
    const abst = hinder.reduce((m, h) => Math.min(m, Math.hypot(h[0] - c[0], h[1] - c[1])), Infinity);
    const wert = (innen ? 0 : -1000) + Math.min(abst, 30);
    if (wert > bestWert + 0.01) {
      best = c;
      bestWert = wert;
    }
  }
  boxen?.push(textBox(t, best[0], best[1], groesse, 'middle'));
  return text(t, best[0], best[1], { groesse, art: 'name' });
}

interface Box {
  readonly x0: number;
  readonly y0: number;
  readonly x1: number;
  readonly y1: number;
}

function textBox(t: string, x: number, y: number, groesse: number, anker: 'start' | 'middle' | 'end'): Box {
  const w = textBreite(t, groesse);
  const x0 = anker === 'start' ? x : anker === 'end' ? x - w : x - w / 2;
  return { x0, y0: y - groesse * 0.6, x1: x0 + w, y1: y + groesse * 0.6 };
}

function beschreibeSkizze(fig: GeoSkizzeFigure): string {
  const teile: string[] = [];
  if (fig.koordinaten) {
    const k = fig.koordinaten;
    teile.push(`Koordinatensystem mit x-Achse von ${k.xMin} bis ${k.xMax} und y-Achse von ${k.yMin} bis ${k.yMax}, Einheit 1`);
  } else if (fig.raster) {
    teile.push('Skizze auf Karogitter');
  } else {
    teile.push('Geometrische Skizze');
  }
  const benannt = fig.punkte.filter((p) => p.beschriftet).map((p) => p.name);
  if (benannt.length) teile.push(`Punkte ${benannt.join(', ')}`);
  const art = { strecke: 'Strecke', halbgerade: 'Halbgerade', gerade: 'Gerade' } as const;
  for (const l of fig.linien) {
    teile.push(l.pfeil ? `Pfeil${l.name ? ` ${l.name}` : ''} von ${l.von} nach ${l.bis}` : `${l.stil === 'achse' ? 'Achse' : art[l.art]}${l.name ? ` ${l.name}` : ''} durch ${l.von} und ${l.bis}`);
  }
  if (fig.kreise.length) teile.push(`${fig.kreise.length} Kreis(e)`);
  if (fig.boegen.length) teile.push(`${fig.boegen.length} Kreisbogen/Kreisbögen`);
  for (const w of fig.winkel) teile.push(`Winkel am Scheitel ${w.scheitel}${w.beschriftung ? ` mit „${w.beschriftung}“` : ''}${w.recht ? ' (rechter Winkel)' : ''}`);
  return `${teile.join('. ')}.`;
}
