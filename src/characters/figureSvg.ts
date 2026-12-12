/**
 * SVG-Ausgabe der vorläufigen Lehrkraftfiguren (ZH-22): Abnahme-Übersicht aller Figuren aus denselben Formen wie die Szene.
 * Reine Entwicklungshilfe zur gestalterischen Abnahme, kein Spielinhalt; Namen stehen nur in der Übersicht (im Spiel erst im Gespräch).
 */
import { POSE_STEPS, idleRhythm, idlePose, teacherFigureShapes, type FigureShape } from './figure';
import type { TeacherCharacter } from './types';

const hex = (n: number): string => `#${(n & 0xffffff).toString(16).padStart(6, '0')}`;
const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const f = (n: number): string => String(Math.round(n * 100) / 100);

/** Formen als SVG-Fragment (Koordinaten wie in der Szene, Ursprung = Standort). */
export function shapesToSvg(shapes: readonly FigureShape[]): string {
  const stroke = (s?: { color: number; width: number }): string => (s ? ` stroke="${hex(s.color)}" stroke-width="${f(s.width)}" stroke-linejoin="round"` : '');
  const op = (a?: number): string => (a !== undefined && a < 1 ? ` fill-opacity="${a}"` : '');
  return shapes
    .map((s) => {
      switch (s.t) {
        case 'ellipse': return `<ellipse cx="${f(s.cx)}" cy="${f(s.cy)}" rx="${f(s.rx)}" ry="${f(s.ry)}" fill="${hex(s.fill)}"${op(s.alpha)}/>`;
        case 'rect': return `<rect x="${f(s.x)}" y="${f(s.y)}" width="${f(s.w)}" height="${f(s.h)}" fill="${hex(s.fill)}"${op(s.alpha)}${stroke(s.stroke)}/>`;
        case 'circle': return `<circle cx="${f(s.cx)}" cy="${f(s.cy)}" r="${f(s.r)}" fill="${hex(s.fill)}"${op(s.alpha)}${stroke(s.stroke)}/>`;
        case 'poly': return `<polygon points="${s.pts.map((p) => `${f(p.x)},${f(p.y)}`).join(' ')}" fill="${hex(s.fill)}"${op(s.alpha)}${stroke(s.stroke)}/>`;
        case 'line': return `<polyline points="${s.pts.map((p) => `${f(p.x)},${f(p.y)}`).join(' ')}" fill="none" stroke="${hex(s.color)}" stroke-width="${f(s.width)}" stroke-linecap="round" stroke-linejoin="round"/>`;
      }
    })
    .join('');
}

/**
 * Übersichtsblatt: je Lehrkraft eine große Darstellung (Pose 0), vier Ruhe-Posen (Viertel des Zyklus und Lidschlag) und die
 * Originalgröße (1:1, wie in der Welt) auf einem Rasenstück samt Spielfigur-Größenvergleich (Kreis, Radius 11).
 */
export function teacherOverviewSvg(teachers: readonly TeacherCharacter[]): string {
  const cols = 4;
  const cw = 360;
  const ch = 380;
  const rows = Math.ceil(teachers.length / cols);
  const W = cols * cw;
  const H = rows * ch + 70;
  const out: string[] = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="sans-serif">`);
  out.push(`<rect width="${W}" height="${H}" fill="#f4f1ea"/>`);
  out.push(`<text x="20" y="30" font-size="20" font-weight="bold" fill="#222">Zahlenheim – die acht Lehrkräfte (vorläufige Vektorgrafik, ZH-22)</text>`);
  out.push(`<text x="20" y="52" font-size="12" fill="#555">Platzhalter nach G8; Z50 (2D-Retro-Pixel-Art) bleibt Ziel. Farbe ist nie das einzige Merkmal: Das Kennzeichen in der Hand unterscheidet die Figuren. Namen nur hier; im Spiel erst im Gespräch.</text>`);
  teachers.forEach((t, i) => {
    const x0 = (i % cols) * cw;
    const y0 = 70 + Math.floor(i / cols) * ch;
    out.push(`<g transform="translate(${x0},${y0})">`);
    out.push(`<rect x="8" y="4" width="${cw - 16}" height="${ch - 12}" rx="8" fill="#ffffff" stroke="#d6d0c2"/>`);
    out.push(`<rect x="20" y="40" width="160" height="190" rx="6" fill="#9bbf7a"/>`);
    out.push(`<g transform="translate(84,150) scale(4.4)">${shapesToSvg(teacherFigureShapes(t.look, idlePose(t.id, 0)))}</g>`);
    out.push(`<text x="20" y="28" font-size="16" font-weight="bold" fill="#222">${esc(t.displayName)}</text>`);
    out.push(`<text x="${cw - 20}" y="28" font-size="11" fill="#666" text-anchor="end">${esc(t.look.accessory)} · ${hex(t.look.color)}</text>`);
    // Originalgröße auf Rasen, daneben die Spielfigur (Kreis, Radius 11) als Größenvergleich
    out.push(`<rect x="192" y="40" width="148" height="86" rx="6" fill="#9bbf7a"/>`);
    out.push(`<text x="198" y="54" font-size="10" fill="#244">1:1 (wie in der Welt)</text>`);
    out.push(`<g transform="translate(232,96)">${shapesToSvg(teacherFigureShapes(t.look, idlePose(t.id, 0)))}</g>`);
    out.push(`<circle cx="300" cy="100" r="11" fill="#ffffff" stroke="#23272b" stroke-width="2"/><text x="300" y="120" font-size="9" fill="#244" text-anchor="middle">Spielfigur</text>`);
    // Ruhe-Posen: Viertel des Zyklus und Lidschlag
    const { count } = idleRhythm(t.id);
    const picks = [0, Math.floor(count / 4), Math.floor(count / 2), count - 1];
    out.push(`<text x="192" y="146" font-size="10" fill="#555">Ruhe-Posen (Zyklus ${count} Posen)</text>`);
    picks.forEach((idx, k) => {
      const { offset } = idleRhythm(t.id);
      const pose = idlePose(t.id, ((idx - offset + count) % count) * POSE_STEPS); // `idlePose` addiert den Phasenversatz
      out.push(`<g transform="translate(${206 + k * 38},${208}) scale(1.2)">${shapesToSvg(teacherFigureShapes(t.look, pose))}</g>`);
      out.push(`<text x="${206 + k * 38}" y="238" font-size="9" fill="#666" text-anchor="middle">${pose.blink ? 'Lidschlag' : `Pose ${pose.index}`}</text>`);
    });
    out.push(`<text x="20" y="252" font-size="9.5" fill="#333">Eigenart: ${esc(t.quirk)}</text>`);
    out.push(`<text x="20" y="272" font-size="10" fill="#666">Entwurfstext (G2, nicht freigegeben):</text>`);
    const words = t.greeting.split(' ');
    let lineText = '';
    let ly = 288;
    for (const w of words) {
      if ((lineText + ' ' + w).length > 52) {
        out.push(`<text x="20" y="${ly}" font-size="10" fill="#333">${esc(lineText.trim())}</text>`);
        lineText = w;
        ly += 14;
      } else lineText += ' ' + w;
    }
    out.push(`<text x="20" y="${ly}" font-size="10" fill="#333">${esc(lineText.trim())}</text>`);
    out.push('</g>');
  });
  out.push('</svg>');
  return out.join('');
}
