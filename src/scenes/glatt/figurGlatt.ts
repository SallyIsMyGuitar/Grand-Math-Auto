/**
 * OV-2 – Figuren im glatten Stil (Stilentscheidung OV-E1, Vorschlag A): Schrägansicht von vorn oben wie in klassischen
 * Rollenspielen, großer Kopf mit Gesicht, vier Blickrichtungen, vier Laufbilder und zwei Ruhebilder. Gezeichnet zur
 * Laufzeit mit Kantenglättung in vierfacher Auflösung; im Spiel auf die Weltgröße verkleinert. Reine Zeichenfunktionen
 * ohne Phaser (Unit-Tests). Farben aus Palette v2.
 */

/** Rahmengröße in Weltpixeln und Auflösungsfaktor der Textur. */
export const FIGUR_W = 20;
export const FIGUR_H = 30;
export const FIGUR_AUFLOESUNG = 4;

export type Richtung = 'o' | 's' | 'w' | 'n';
export type Frisur = 'kurz' | 'lang' | 'zopf' | 'dutt' | 'locken' | 'seite' | 'muetze' | 'stacheln';
export type Kennzeichen = 'zaehlstriche' | 'pizzastueck' | 'preisschild' | 'massband' | 'geodreieck' | 'kiste' | 'fragezeichen' | 'wuerfel' | 'zirkel' | 'pfeil' | 'muenze' | 'kehrpfeil'
  | 'lineal' | 'klammern' | 'gipfel' | 'raute' | 'leiter' | 'spaten' | 'kreisel' | 'lupe';

export interface FigurAussehen {
  /** Jacke dunkel, mittel, hell. */
  jacke: readonly [string, string, string];
  /** Haare dunkel, mittel, hell. */
  haare: readonly [string, string, string];
  /** Haut dunkel, hell. */
  haut: readonly [string, string];
  hose: string;
  frisur: Frisur;
  kennzeichen?: Kennzeichen;
  /** FA-1: Schuhfarbe; fehlt = Beine enden in Hosenfarbe (Fußgänger, Lehrkräfte). */
  schuhe?: string;
  /** FA-1: Körperform; `w` mit schmaleren Schultern und Wimpern. Fehlt = `m`. */
  koerper?: 'm' | 'w';
}

export interface Pose {
  richtung: Richtung;
  /** Laufbild 0–3 oder null für Ruhe. */
  lauf: number | null;
  /** Ruhebild 0–3 (Atmen, Blinzeln). */
  ruhe: number;
}

/** Kontur und Schatten (N1, N0). */
const KONTUR = '#2e2c36';
const SCHATTEN = 'rgba(22,20,27,0.28)';

/** Der benötigte Ausschnitt der Canvas-2D-API. */
export type Zeichenflaeche = Pick<
  CanvasRenderingContext2D,
  | 'save' | 'restore' | 'translate' | 'scale' | 'beginPath' | 'closePath' | 'moveTo' | 'lineTo' | 'arc' | 'ellipse' | 'quadraticCurveTo'
  | 'fill' | 'stroke' | 'fillRect' | 'createLinearGradient'
> & { fillStyle: string | CanvasGradient | CanvasPattern; strokeStyle: string | CanvasGradient | CanvasPattern; lineWidth: number; lineJoin: CanvasLineJoin; lineCap: CanvasLineCap; globalAlpha: number };

/** Pfad eines Rechtecks mit runden Ecken (auch für die Fahrzeuge). */
export function rund(c: Zeichenflaeche, x: number, y: number, w: number, h: number, r: number): void {
  const q = Math.max(0, Math.min(r, w / 2, h / 2));
  c.beginPath();
  c.moveTo(x + q, y);
  c.lineTo(x + w - q, y);
  c.quadraticCurveTo(x + w, y, x + w, y + q);
  c.lineTo(x + w, y + h - q);
  c.quadraticCurveTo(x + w, y + h, x + w - q, y + h);
  c.lineTo(x + q, y + h);
  c.quadraticCurveTo(x, y + h, x, y + h - q);
  c.lineTo(x, y + q);
  c.quadraticCurveTo(x, y, x + q, y);
  c.closePath();
}

const fuellen = (c: Zeichenflaeche, farbe: string | CanvasGradient): void => {
  c.fillStyle = farbe;
  c.fill();
  c.stroke();
};

/** Schrittphase: Beinversatz und Armschwung je Laufbild (0 und 2 Kontaktstellung, 1 und 3 Durchschwung). */
const SCHRITT = [1, 0, -1, 0] as const;

/**
 * Zeichnet eine Figur in den Rahmen (0, 0)–(FIGUR_W, FIGUR_H) in Weltpixeln. Der Aufrufer skaliert die Fläche vorher auf
 * die Texturauflösung. Füße bei y ≈ 28, Mitte bei (10, 15) wie der Anker der Pixel-Sprites.
 */
export function zeichneFigur(c: Zeichenflaeche, a: FigurAussehen, p: Pose): void {
  const seite = p.richtung === 'o' || p.richtung === 'w';
  c.save();
  if (p.richtung === 'w') {
    c.translate(FIGUR_W, 0);
    c.scale(-1, 1);
  }
  const schritt = p.lauf === null ? 0 : SCHRITT[p.lauf % 4]!;
  const hub = p.lauf === null ? (p.ruhe % 2 === 1 ? 0.35 : 0) : p.lauf % 2 === 1 ? -0.6 : 0;
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.lineWidth = 0.9;
  c.strokeStyle = KONTUR;

  // Bodenschatten
  c.fillStyle = SCHATTEN;
  c.beginPath();
  c.ellipse(10, 27.6, seite ? 5.2 : 6, 1.9, 0, 0, Math.PI * 2);
  c.fill();

  c.translate(0, hub);
  // Beine (FA-1: mit Schuhen als gerundete Kappe am Fußende, seitlich nach vorn verlängert)
  const bein = (x: number, y: number, h: number): void => {
    rund(c, x, y, 3.4, h, 1.4);
    fuellen(c, a.hose);
    if (!a.schuhe) return;
    rund(c, seite ? x - 0.2 : x - 0.3, y + h - 2.1, seite ? 4.6 : 4, 2.3, 1.1);
    fuellen(c, a.schuhe);
  };
  if (seite) {
    bein(8.2 + schritt * 1.6, 20.5, 6.8);
    bein(8.6 - schritt * 1.6, 20.5, 6.8);
  } else {
    bein(6.4, 20.5 - Math.max(0, schritt) * 0.9, 6.8 + Math.max(0, schritt) * 0.3);
    bein(10.2, 20.5 - Math.max(0, -schritt) * 0.9, 6.8 + Math.max(0, -schritt) * 0.3);
  }
  const weiblich = a.koerper === 'w';

  // Rumpf mit Lichtkante links
  const g = c.createLinearGradient(4, 0, 16, 0);
  g.addColorStop(0, a.jacke[2]);
  g.addColorStop(0.35, a.jacke[1]);
  g.addColorStop(1, a.jacke[0]);
  if (seite) rund(c, 6, 12.6, 8.4, 9.6, 3.4);
  else if (weiblich) taille(c);
  else rund(c, 4.4, 12.6, 11.2, 9.6, 3.6);
  fuellen(c, g);
  if (p.richtung === 's') {
    // Reißverschluss/Hemdkante
    c.strokeStyle = a.jacke[0];
    c.lineWidth = 0.7;
    c.beginPath();
    c.moveTo(10, 14.2);
    c.lineTo(10, 21.4);
    c.stroke();
    c.strokeStyle = KONTUR;
    c.lineWidth = 0.9;
  }

  // Arme
  const arm = (x: number, dy: number): void => {
    rund(c, x, 13.4 + dy, 2.8, 7.2, 1.3);
    fuellen(c, a.jacke[1]);
    c.fillStyle = a.haut[1];
    c.beginPath();
    c.arc(x + 1.4, 20.9 + dy, 1.25, 0, Math.PI * 2);
    c.fill();
    c.stroke();
  };
  if (seite) arm(8.8 - schritt * 1.2, 0);
  else {
    arm(weiblich ? 3.3 : 2.6, schritt * 0.8);
    arm(weiblich ? 13.9 : 14.6, -schritt * 0.8);
  }

  // Kopf
  const kx = seite ? 10.6 : 10;
  const ky = 7.4;
  if (a.frisur === 'lang' && p.richtung !== 'n') {
    // Langes Haar hinter dem Kopf
    rund(c, seite ? kx - 7 : kx - 6.8, ky - 1, seite ? 9 : 13.6, 9.4, 3);
    fuellen(c, a.haare[1]);
  }
  c.fillStyle = a.haut[1];
  c.beginPath();
  c.arc(kx, ky, 6.3, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  zeichneHaare(c, a, p.richtung, kx, ky);
  if (p.richtung === 's') zeichneGesicht(c, a, kx, ky, p.ruhe === 3, 0);
  if (seite) zeichneGesicht(c, a, kx, ky, p.ruhe === 3, 1);

  if (a.kennzeichen && p.richtung === 's') zeichneKennzeichen(c, a.kennzeichen, p.ruhe);
  c.restore();
}

/** FA-1: Rumpf mit schmaleren Schultern und leichter Taille (Körperform `w`, Blick nach Süden oder Norden). */
function taille(c: Zeichenflaeche): void {
  c.beginPath();
  c.moveTo(8.2, 12.6);
  c.lineTo(11.8, 12.6);
  c.quadraticCurveTo(15.2, 12.6, 15.1, 15.6);
  c.quadraticCurveTo(14.2, 17.6, 14.9, 19.6);
  c.quadraticCurveTo(15.4, 22.2, 12.4, 22.2);
  c.lineTo(7.6, 22.2);
  c.quadraticCurveTo(4.6, 22.2, 5.1, 19.6);
  c.quadraticCurveTo(5.8, 17.6, 4.9, 15.6);
  c.quadraticCurveTo(4.8, 12.6, 8.2, 12.6);
  c.closePath();
}

function zeichneGesicht(c: Zeichenflaeche, a: FigurAussehen, kx: number, ky: number, zu: boolean, seitlich: 0 | 1): void {
  c.fillStyle = KONTUR;
  const augen = seitlich ? [kx + 3.4] : [kx - 2.4, kx + 2.4];
  for (const x of augen) {
    if (zu) c.fillRect(x - 0.8, ky + 1.4, 1.6, 0.5);
    else {
      c.beginPath();
      c.ellipse(x, ky + 1.5, 0.75, 1.0, 0, 0, Math.PI * 2);
      c.fill();
    }
  }
  if (a.koerper === 'w' && !zu) {
    // Wimpern: je Auge ein kleiner Schwung am äußeren Augenwinkel (nicht über dem Auge, sonst wirkt es wie Brauen)
    c.lineWidth = 0.4;
    c.beginPath();
    for (const x of augen) {
      const aussen = seitlich ? 1 : x < kx ? -1 : 1;
      c.moveTo(x + aussen * 0.6, ky + 1.0);
      c.lineTo(x + aussen * 1.3, ky + 0.85);
    }
    c.stroke();
    c.lineWidth = 0.9;
  }
  // Wangen
  c.fillStyle = 'rgba(231,127,166,0.45)';
  for (const x of seitlich ? [kx + 2.6] : [kx - 3.9, kx + 3.9]) {
    c.beginPath();
    c.arc(x, ky + 3.3, 1.1, 0, Math.PI * 2);
    c.fill();
  }
  void a;
}

function zeichneHaare(c: Zeichenflaeche, a: FigurAussehen, r: Richtung, kx: number, ky: number): void {
  const [dunkel, mittel, hell] = a.haare;
  const g = c.createLinearGradient(kx - 6, ky - 6, kx + 6, ky + 2);
  g.addColorStop(0, hell);
  g.addColorStop(0.45, mittel);
  g.addColorStop(1, dunkel);
  c.fillStyle = g;
  // hinten herabhängende Haare zuerst (lang, zopf)
  if (a.frisur === 'lang' && r === 'n') {
    rund(c, kx - 6.6, ky - 1, 13.2, 9.2, 3);
    c.fillStyle = mittel;
    c.fill();
    c.stroke();
    c.fillStyle = g;
  }
  if (a.frisur === 'muetze') {
    c.beginPath();
    c.arc(kx, ky - 0.6, 6.5, Math.PI, 0);
    c.closePath();
    c.fill();
    c.stroke();
    if (r !== 'n') {
      // Schirm
      c.fillStyle = dunkel;
      rund(c, r === 's' ? kx - 5 : kx + 0.5, ky - 1.6, r === 's' ? 10 : 6.6, 1.9, 0.9);
      c.fill();
      c.stroke();
    }
    return;
  }
  c.beginPath();
  if (r === 'n') {
    c.arc(kx, ky, 6.4, 0, Math.PI * 2);
  } else if (r === 's') {
    c.moveTo(kx - 6.4, ky + 0.8);
    c.quadraticCurveTo(kx - 6.8, ky - 7.4, kx, ky - 6.6);
    c.quadraticCurveTo(kx + 6.8, ky - 7.4, kx + 6.4, ky + 0.8);
    if (a.frisur === 'seite') c.quadraticCurveTo(kx + 2, ky - 3.6, kx - 3, ky - 1.2);
    else c.quadraticCurveTo(kx + 3.5, ky - 2.6, kx, ky - 2.2);
    c.quadraticCurveTo(kx - 3.5, ky - 2.6, kx - 6.4, ky + 0.8);
  } else {
    // seitlich (Blick nach rechts): Haare hinten und oben
    c.moveTo(kx + 4.2, ky - 1.8);
    c.quadraticCurveTo(kx + 4.6, ky - 7, kx - 1, ky - 6.6);
    c.quadraticCurveTo(kx - 7.2, ky - 5.6, kx - 6.2, ky + 2.4);
    c.quadraticCurveTo(kx - 4, ky + 4.4, kx - 2.2, ky + 2);
    c.quadraticCurveTo(kx - 1, ky - 1.4, kx + 4.2, ky - 1.8);
  }
  c.closePath();
  c.fill();
  c.stroke();
  // Glanzlicht
  c.strokeStyle = hell;
  c.lineWidth = 0.6;
  c.beginPath();
  c.arc(kx - 1.2, ky - 2.4, 3.6, Math.PI * 1.15, Math.PI * 1.45);
  c.stroke();
  c.strokeStyle = KONTUR;
  c.lineWidth = 0.9;

  c.fillStyle = mittel;
  if (a.frisur === 'dutt') {
    c.beginPath();
    c.arc(kx + (r === 'o' || r === 'w' ? -4 : 0), ky - 6.8, 2.4, 0, Math.PI * 2);
    c.fill();
    c.stroke();
  } else if (a.frisur === 'zopf' && r !== 's') {
    rund(c, r === 'n' ? kx - 1.2 : kx - 7.2, ky + 2, 2.6, 7, 1.2);
    c.fill();
    c.stroke();
  } else if (a.frisur === 'stacheln') {
    // FA-1: drei bis vier Haarspitzen auf dem Oberkopf
    const spitzen = r === 's' || r === 'n' ? [-4, -1.4, 1.4, 4] : [-4.4, -1.6, 1.2];
    for (const dx of spitzen) {
      c.beginPath();
      c.moveTo(kx + dx - 1.5, ky - 5.2 + Math.abs(dx) * 0.25);
      c.lineTo(kx + dx + (r === 'o' || r === 'w' ? -0.8 : 0), ky - 7.2 + Math.abs(dx) * 0.2);
      c.lineTo(kx + dx + 1.5, ky - 5.2 + Math.abs(dx) * 0.25);
      c.closePath();
      c.fill();
      c.stroke();
    }
  } else if (a.frisur === 'locken') {
    for (const [dx, dy] of r === 'n' ? [[-5, 1.5], [5, 1.5], [0, 3]] : r === 's' ? [[-6, 1], [6, 1]] : [[-5.5, 2.5], [-3.5, 4]]) {
      c.beginPath();
      c.arc(kx + dx!, ky + dy!, 1.9, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }
  }
}

type Punkte = readonly (readonly [number, number])[];
const pfad = (c: Zeichenflaeche, x: number, y: number, pts: Punkte): void => {
  c.beginPath();
  pts.forEach(([a, b], i) => (i === 0 ? c.moveTo(x + a, y + b) : c.lineTo(x + a, y + b)));
};
const vieleck = (c: Zeichenflaeche, x: number, y: number, pts: Punkte, farbe: string): void => {
  pfad(c, x, y, pts);
  c.closePath();
  fuellen(c, farbe);
};
const strich = (c: Zeichenflaeche, x: number, y: number, pts: Punkte, farbe: string, breite: number): void => {
  const [w, s] = [c.lineWidth, c.strokeStyle];
  c.lineWidth = breite;
  c.strokeStyle = farbe;
  pfad(c, x, y, pts);
  c.stroke();
  c.lineWidth = w;
  c.strokeStyle = s;
};

/** Kennzeichen in der rechten Hand (Blick nach Süden); Ruhebild 1 und 2 heben es leicht an. */
function zeichneKennzeichen(c: Zeichenflaeche, k: Kennzeichen, ruhe: number): void {
  const x = 15.2;
  const y = 18.6 - (ruhe === 1 || ruhe === 2 ? 0.6 : 0);
  c.save();
  c.lineWidth = 0.7;
  switch (k) {
    case 'zaehlstriche':
      rund(c, x - 1, y - 3, 6, 5, 0.8);
      fuellen(c, '#2a5a28');
      c.strokeStyle = '#fbf3de';
      c.beginPath();
      for (const dx of [0.6, 1.8, 3]) {
        c.moveTo(x + dx, y - 1.8);
        c.lineTo(x + dx, y + 0.8);
      }
      c.moveTo(x - 0.2, y + 0.4);
      c.lineTo(x + 4, y - 1.4);
      c.stroke();
      break;
    case 'pizzastueck':
      c.beginPath();
      c.moveTo(x - 0.5, y - 3);
      c.lineTo(x + 5, y - 2);
      c.lineTo(x + 1.2, y + 2.6);
      c.closePath();
      fuellen(c, '#f8b425');
      c.fillStyle = '#dc3132';
      c.beginPath();
      c.arc(x + 1.8, y - 1.2, 0.8, 0, Math.PI * 2);
      c.fill();
      break;
    case 'preisschild':
      c.beginPath();
      c.moveTo(x, y - 2.5);
      c.lineTo(x + 4, y - 2.5);
      c.lineTo(x + 5.4, y - 0.3);
      c.lineTo(x + 4, y + 1.9);
      c.lineTo(x, y + 1.9);
      c.closePath();
      fuellen(c, '#fbf3de');
      c.fillStyle = '#dc3132';
      c.beginPath();
      c.arc(x + 1.2, y - 0.3, 0.7, 0, Math.PI * 2);
      c.fill();
      break;
    case 'massband':
      c.beginPath();
      c.arc(x + 1.8, y - 0.4, 2.6, 0, Math.PI * 2);
      fuellen(c, '#f8b425');
      c.fillStyle = KONTUR;
      c.beginPath();
      c.arc(x + 1.8, y - 0.4, 0.8, 0, Math.PI * 2);
      c.fill();
      break;
    case 'geodreieck':
      c.beginPath();
      c.moveTo(x - 0.6, y + 2);
      c.lineTo(x + 5.4, y + 2);
      c.lineTo(x + 2.4, y - 3.4);
      c.closePath();
      c.globalAlpha = 0.85;
      fuellen(c, '#c9edf0');
      c.globalAlpha = 1;
      break;
    case 'kiste':
      rund(c, x - 1, y - 2.8, 5.6, 5, 0.6);
      fuellen(c, '#d4ae6e');
      c.strokeStyle = '#7a5434';
      c.beginPath();
      c.moveTo(x - 1, y - 0.6);
      c.lineTo(x + 4.6, y - 0.6);
      c.stroke();
      break;
    case 'fragezeichen':
      rund(c, x - 0.6, y - 3.2, 5, 6, 0.8);
      fuellen(c, '#fbf3de');
      c.strokeStyle = '#3a70c2';
      c.lineWidth = 0.8;
      c.beginPath();
      c.arc(x + 1.9, y - 1.2, 1.1, Math.PI * 1.1, Math.PI * 2.4);
      c.lineTo(x + 1.9, y + 0.8);
      c.stroke();
      c.fillStyle = '#3a70c2';
      c.fillRect(x + 1.55, y + 1.5, 0.7, 0.7);
      break;
    case 'wuerfel':
      rund(c, x - 0.6, y - 2.6, 4.8, 4.8, 1);
      fuellen(c, '#fbf3de');
      c.fillStyle = KONTUR;
      for (const [dx, dy] of [[0.6, -1.4], [1.8, -0.2], [3, 1]]) {
        c.beginPath();
        c.arc(x + dx!, y + dy!, 0.45, 0, Math.PI * 2);
        c.fill();
      }
      break;
    case 'zirkel':
      c.lineWidth = 1.1;
      c.strokeStyle = '#556070';
      c.beginPath();
      c.moveTo(x + 0.2, y + 2.4);
      c.lineTo(x + 2.2, y - 3.4);
      c.lineTo(x + 4.6, y + 2.4);
      c.stroke();
      c.lineWidth = 0.7;
      c.strokeStyle = KONTUR;
      c.beginPath();
      c.arc(x + 2.2, y - 3.6, 1.1, 0, Math.PI * 2);
      fuellen(c, '#f8b425');
      break;
    case 'pfeil':
      c.beginPath();
      c.moveTo(x - 0.8, y - 1.6);
      c.lineTo(x + 2.4, y - 1.6);
      c.lineTo(x + 2.4, y - 3.4);
      c.lineTo(x + 5.6, y - 0.4);
      c.lineTo(x + 2.4, y + 2.6);
      c.lineTo(x + 2.4, y + 0.8);
      c.lineTo(x - 0.8, y + 0.8);
      c.closePath();
      fuellen(c, '#dc3132');
      break;
    case 'muenze':
      for (const dy of [1.4, -0.4, -2.2]) {
        c.beginPath();
        c.ellipse(x + 1.8, y + dy, 2.8, 1.3, 0, 0, Math.PI * 2);
        fuellen(c, '#f8b425');
      }
      break;
    case 'kehrpfeil':
      rund(c, x - 1, y - 3.2, 5.8, 5.8, 0.8);
      fuellen(c, '#fbf3de');
      for (const [px, spitze, farbe] of [[0.6, -2.4, '#3a70c2'], [3.2, 1.8, '#dc3132']] as const) {
        const r = spitze < 0 ? 1 : -1;
        c.fillStyle = farbe;
        c.beginPath();
        c.moveTo(x + px, y + spitze);
        c.lineTo(x + px - 1.1, y + spitze + r * 1.7);
        c.lineTo(x + px + 1.1, y + spitze + r * 1.7);
        c.closePath();
        c.fill();
        c.fillRect(x + px - 0.35, y - 1.6, 0.7, 2.6);
      }
      break;
    case 'lineal':
      vieleck(c, x, y, [[0, 2.6], [1.8, 3.2], [4.4, -5], [2.6, -5.6]], '#f8b425');
      strich(c, x, y, [[2, 1.2], [1.2, 0.9]], '#46454c', 0.5);
      strich(c, x, y, [[2.8, -1.2], [2, -1.5]], '#46454c', 0.5);
      strich(c, x, y, [[3.5, -3.4], [2.7, -3.7]], '#46454c', 0.5);
      break;
    case 'klammern':
      rund(c, x - 1, y - 3.2, 6.6, 5.4, 0.8);
      fuellen(c, '#fbf3de');
      strich(c, x, y, [[1.2, -2.3], [0.2, -0.5], [1.2, 1.3]], '#3a70c2', 0.8);
      strich(c, x, y, [[3.4, -2.3], [4.4, -0.5], [3.4, 1.3]], '#3a70c2', 0.8);
      strich(c, x, y, [[1.6, -0.5], [3, -0.5]], '#dc3132', 0.7);
      strich(c, x, y, [[2.3, -1.2], [2.3, 0.2]], '#dc3132', 0.7);
      break;
    case 'gipfel':
      strich(c, x, y, [[-1, 2.6], [0.4, -0.2], [2.2, -1.2], [4, -0.2], [5.4, 2.6]], '#4f8a2a', 1.2);
      strich(c, x, y, [[2.2, -1.2], [2.2, -5.6]], '#46454c', 0.7);
      vieleck(c, x, y, [[2.2, -5.6], [5, -4.4], [2.2, -3.2]], '#dc3132');
      break;
    case 'raute':
      vieleck(c, x, y, [[2.2, -4.2], [5.4, -0.4], [2.2, 3.4], [-1, -0.4]], '#e77fa6');
      vieleck(c, x, y, [[2.2, -4.2], [5.4, -0.4], [2.2, -0.4]], '#fbf3de');
      vieleck(c, x, y, [[2.2, 3.4], [-1, -0.4], [2.2, -0.4]], '#fbf3de');
      break;
    case 'leiter':
      strich(c, x, y, [[0.2, 3.2], [1.4, -5.6]], '#7a5434', 0.9);
      strich(c, x, y, [[3.4, 3.2], [4.6, -5.6]], '#7a5434', 0.9);
      for (const dy of [1.8, -0.2, -2.2, -4.2]) strich(c, x, y, [[0.4 - (dy - 1.8) * 0.136, dy], [3.6 - (dy - 1.8) * 0.136, dy]], '#a87c4e', 0.7);
      break;
    case 'spaten':
      strich(c, x, y, [[2, -5], [2, 0]], '#7a5434', 1);
      strich(c, x, y, [[0.7, -5], [3.3, -5]], '#7a5434', 1);
      vieleck(c, x, y, [[0.2, -0.4], [3.8, -0.4], [3.8, 1.8], [2, 3.6], [0.2, 1.8]], '#a69e99');
      break;
    case 'kreisel':
      strich(c, x, y, [[2.2, -4.8], [2.2, -2.4]], '#46454c', 0.9);
      vieleck(c, x, y, [[-0.9, -1.6], [5.3, -1.6], [2.2, 3.2]], '#3bbfd6');
      c.beginPath();
      c.ellipse(x + 2.2, y - 1.6, 3.1, 1.2, 0, 0, Math.PI * 2);
      fuellen(c, '#f8b425');
      break;
    case 'lupe':
      strich(c, x, y, [[0.2, 3], [1.6, 0.6]], '#7a5434', 1.4);
      c.beginPath();
      c.arc(x + 2.9, y - 1.8, 2.7, 0, Math.PI * 2);
      fuellen(c, '#c9edf0');
      strich(c, x, y, [[1.7, -2.2], [2.7, -3.3]], '#fbf3de', 0.7);
      break;
  }
  c.restore();
}

/** Bildnamen wie bei den Pixel-Sprites der Spielfigur: `lauf-<r>-<0..3>`, `idle-<r>-<0..1>`. */
export const RICHTUNGEN: readonly Richtung[] = ['o', 's', 'w', 'n'];
export function bildListe(): { name: string; pose: Pose }[] {
  const out: { name: string; pose: Pose }[] = [];
  for (const r of RICHTUNGEN) {
    for (let i = 0; i < 4; i++) out.push({ name: `lauf-${r}-${i}`, pose: { richtung: r, lauf: i, ruhe: 0 } });
    for (let i = 0; i < 2; i++) out.push({ name: `idle-${r}-${i}`, pose: { richtung: r, lauf: null, ruhe: i } });
  }
  return out;
}

/** Ruhebilder 0–3 einer Lehrkraft (Blick Süden; 1/2 Kennzeichen angehoben, 3 Blinzeln). */
export function lehrkraftBilder(): { name: string; pose: Pose }[] {
  return [0, 1, 2, 3].map((i) => ({ name: String(i), pose: { richtung: 's' as const, lauf: null, ruhe: i } }));
}

/** Bildname der Spielfigur ohne Atlaspräfix; Diagonalen der Erprobung (8 Richtungen) auf die nächste Hauptrichtung. */
export function glattSpielerBild(atlasName: string): string {
  const name = atlasName.replace(/^shared_fig_spieler(-v8)?_/, '');
  return name.replace(/-(no|so|sw|nw)-/, (_, d: string) => `-${d[1] === 'o' ? 'o' : 'w'}-`);
}
