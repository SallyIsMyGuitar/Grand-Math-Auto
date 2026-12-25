// Rechnet einfache KaTeX-Terme aus (Zahlen, Variablen, Klammern, Brüche, Wurzeln, Potenzen, unsichtbarer Malpunkt, Einheiten).
// Nur für Tests: unabhängige Probe der angezeigten Rechnungen.
export function texWert(tex: string, werte: Readonly<Record<string, number>>, einheiten: Readonly<Record<string, number>> = {}): number {
  const teile = tex.match(/\\text\{\w+\}|\\[a-z]+|\d+(?:\{,\}\d+)?|[a-zA-Z]|[()+\-:{}^]/g) ?? [];
  if (teile.join('') !== tex.replace(/\\ |\s/g, '')) throw new Error(`Unbekannte Schreibweise: ${tex}`);
  let i = 0;
  const nimm = (t: string): void => {
    if (teile[i++] !== t) throw new Error(`${t} erwartet: ${tex}`);
  };
  const gruppe = (auf: string, zu: string): number => {
    nimm(auf);
    const w = summe();
    nimm(zu);
    return w;
  };
  const kern = (): number => {
    const t = teile[i]!;
    if (t === '(') return gruppe('(', ')');
    i++;
    if (/^\d/.test(t)) return Number(t.replace('{,}', '.'));
    if (/^\\[td]?frac$/.test(t)) return gruppe('{', '}') / gruppe('{', '}');
    if (t === '\\sqrt') return Math.sqrt(gruppe('{', '}'));
    if (t === '\\pi') return Math.PI;
    const wert = t.startsWith('\\text') ? einheiten[t.slice(6, -1)] : werte[t];
    if (wert === undefined) throw new Error(`Unbekannt: ${t} in ${tex}`);
    return wert;
  };
  const potenz = (): number => {
    const basis = kern();
    if (teile[i] !== '^') return basis;
    i++;
    return basis ** gruppe('{', '}');
  };
  const produkt = (): number => {
    let w = potenz();
    while (i < teile.length && !['+', '-', ')', '}'].includes(teile[i]!)) {
      if (teile[i] === ':') { i++; w /= potenz(); continue; }
      if (teile[i] === '\\cdot') i++;
      w *= potenz();
    }
    return w;
  };
  function summe(): number {
    let w = 0;
    let vz = 1;
    if (teile[i] === '-') { vz = -1; i++; }
    for (;;) {
      w += vz * produkt();
      if (teile[i] !== '+' && teile[i] !== '-') return w;
      vz = teile[i++] === '+' ? 1 : -1;
    }
  }
  const w = summe();
  if (i !== teile.length) throw new Error(`Rest: ${tex}`);
  return w;
}
