import { createApp, type AppInstance } from './app';
import { installZoomGuard } from './ui/zoomGuard';
import { fixtureMapEntries } from './testing/fixtureMaps';
import { testMissionCatalog, testSpezialKatalog } from './testing/fixtureMissions';
import { DEFAULT_MAP_KEY, MAP_REGISTRY, selectMap, weltSelection } from './world/maps';
import type { WeltId } from './world/welten';
import { WELTENAUSWAHL_EREIGNIS, Weltenauswahl } from './ui/weltenauswahl';
import { istNeuesSpiel, ProgressStore, sitzungVerbinden, sitzungWiederherstellen } from './progress';
import { bilderAnteil, Ladebildschirm, nachDemZeichnen, WELT_SCHRITTE } from './ui/ladebildschirm';
import { FIGUR_EREIGNIS, Figurenauswahl } from './ui/figurenauswahl';
import { merkerLoeschen, standLesen } from './tutorial/merker';
import { tonBedienung, tonErzeugen } from './ton/bedienung';
import { stilWahl } from './scenes/glatt/stil';

function start(): void {
  const gameRoot = document.getElementById('game');
  const hudRoot = document.getElementById('hud');
  const startRoot = document.getElementById('start');
  const ladenRoot = document.getElementById('laden');
  if (!gameRoot || !hudRoot || !startRoot || !ladenRoot) throw new Error('Wurzelelemente #game/#hud/#start/#laden fehlen');
  const ladebildschirm = new Ladebildschirm(ladenRoot);

  // Kartenwahl (F1, geändert 11.12.2026): Der öffentliche Build kennt keinen URL-Parameter und lädt stets die Standardwelt.
  // Nur im instrumentierten E2E-Build wählt `?welt=…` eine Welt (interne Tests; unbekannte Werte → Standardwelt mit Hinweis);
  // synthetische Testwelten gibt es ebenfalls nur dort (__GMA_E2E__ ist im regulären Build konstant false).
  const registry = __GMA_E2E__ ? [...MAP_REGISTRY, ...fixtureMapEntries] : MAP_REGISTRY;
  const selection = selectMap(window.location.search, registry, __GMA_E2E__);
  installZoomGuard(); // Issue #35: kein ungewollter Seitenzoom (Doppeltipp, Pinch) unter Safari/iPadOS

  // GRAFIK-06: Startbildschirm. Die Spielinstanz entsteht erst mit der Wahl einer Welt; bei der Rückkehr über das Pausemenü
  // bleibt sie pausiert erhalten und wird bei erneuter Wahl derselben Welt fortgesetzt. W2-2: Es gibt höchstens eine Instanz
  // (Speicher auf dem iPad); die Wahl einer anderen Welt beendet die laufende. Fortschritt und XP bleiben, Position und ein
  // angefangener Auftrag nicht. AR-S01: Auch das Laden eines Codes beendet sie, damit nichts vom alten Stand weiterläuft.
  let app: AppInstance | null = null;
  let aktiveWelt: WeltId = 'zahlenheim';
  // `?welt=…` (nur E2E-Build) ersetzt die Karte hinter Welt 1.
  const karteVon = (welt: WeltId) => (welt === DEFAULT_MAP_KEY ? selection : (weltSelection(welt) ?? selection));
  // SP-1: ein Fortschritt für die ganze Sitzung, unabhängig von der Spielinstanz (Neustart im Test, Weltenauswahl).
  const progress = new ProgressStore();
  // SP-2 (S-E3): Tab-Sicherung – übersteht Neuladen, verfällt mit dem Tab; dauerhaft nur über den Spielstandscode.
  sitzungWiederherstellen(progress);
  // Die Rückfrage beim Verlassen entfällt im E2E-Build (Neuladen in Tests darf nicht blockieren); geprüft per Unit-Test.
  sitzungVerbinden(progress, __GMA_E2E__ ? null : window);
  // Automatischer Verkehr (LW-1): im Spiel immer an. Im E2E-Build nur mit `?verkehr=an`, damit die bestehenden Fahr- und
  // Kollisionstests ohne bewegte Fahrzeuge deterministisch bleiben.
  const verkehr = __GMA_E2E__ ? new URLSearchParams(window.location.search).get('verkehr') === 'an' : true;
  // TO-1/TO-2: Geräusche und Musik; im E2E-Build nur mit `?ton=an` (kein AudioContext, keine Musikberechnung in den übrigen Tests).
  const ton = !__GMA_E2E__ || new URLSearchParams(window.location.search).get('ton') === 'an' ? tonErzeugen() : null;
  tonBedienung(ton);
  const neueInstanz = (): AppInstance => (app = createApp(gameRoot, hudRoot, karteVon(aktiveWelt), __GMA_E2E__ ? testMissionCatalog : undefined, verkehr, progress, __GMA_E2E__ ? testSpezialKatalog : undefined, !__GMA_E2E__ || new URLSearchParams(window.location.search).get('tutorial') === 'an', {
    bilder: (anteil) => ladebildschirm.fortschritt(bilderAnteil(anteil)),
    fertig: () => ladebildschirm.verbergen(),
  }, ton));
  // FA-1: Figurenauswahl beim Neubeginn (vor dem Tutorial) und über das Menü. Nur im glatten Stil (der Pixel-Stil behält
  // die feste Figur); im E2E-Build nur mit `?figur=an`, damit bestehende Tests ohne das Fenster starten.
  const figurenauswahl = new Figurenauswahl(document.body);
  const figurErlaubt = stilWahl() === 'glatt' && (!__GMA_E2E__ || new URLSearchParams(window.location.search).get('figur') === 'an');
  // Neubeginn: nichts erreicht, noch keine Figur gewählt und kein Tutorial in diesem Tab begonnen (sonst Neuladen).
  const figurBeimStart = (): boolean => figurErlaubt && !progress.state.figur && istNeuesSpiel(progress.state) && standLesen() === null;
  let startLaeuft = false;
  const auswahl = new Weltenauswahl(startRoot, (welt) => {
    if (app && !app.zerstoert && welt === aktiveWelt) {
      auswahl.verbergen();
      ton?.musik.setzen(welt);
      app.weltFortsetzen();
      return;
    }
    if (startLaeuft) return;
    if (figurBeimStart()) {
      startLaeuft = true;
      void figurenauswahl.oeffnen(undefined, 'start', progress.state).then((w) => {
        startLaeuft = false;
        if (w) progress.setFigur(w);
        weltStarten(welt);
      });
      return;
    }
    weltStarten(welt);
  }, progress, () => {
    // AR-S01: Geladen wird wie in einem neuen Tab: ohne laufende Welt und ohne begonnene Einführung.
    if (app && !app.zerstoert) app.destroy();
    merkerLoeschen();
  });
  function weltStarten(welt: WeltId): void {
    auswahl.verbergen();
    if (app && !app.zerstoert) app.destroy();
    aktiveWelt = welt;
    ton?.musik.setzen(welt);
    // Die Schnittstelle der beendeten Welt darf während des Ladens nicht als laufendes Spiel gelten.
    if (__GMA_E2E__) Reflect.deleteProperty(window, '__gma');
    // LB-1: Der Kartenaufbau blockiert den Hauptthread; vorher muss der Ladebildschirm gezeichnet sein.
    ladebildschirm.weltZeigen(welt);
    nachDemZeichnen(() => {
      try {
        weltAufbauen();
      } catch (e) {
        ladebildschirm.verbergen();
        auswahl.zeigen();
        ton?.musik.setzen('titel');
        throw e;
      }
    });
  }
  function weltAufbauen(): void {
    const erste = neueInstanz();
    ladebildschirm.fortschritt(WELT_SCHRITTE.karte);
    // Testschnittstelle nur im ausdrücklich instrumentierten E2E-Build. Im regulären Build ist
    // __GMA_E2E__ konstant false: der Zweig und das Modul werden vollständig entfernt (kein ?e2e-Schalter).
    if (__GMA_E2E__) {
      void import('./testing/e2eApi').then((m) => m.installE2eApi(erste, neueInstanz, () => auswahl.sichtbar));
    }
  }
  hudRoot.addEventListener(FIGUR_EREIGNIS, () => {
    if (stilWahl() !== 'glatt' || figurenauswahl.offen) return;
    void figurenauswahl.oeffnen(progress.state.figur, 'menue', progress.state).then((w) => {
      if (w) progress.setFigur(w);
    });
  });
  // Ein einziger Listener für alle Spielinstanzen (das HUD meldet die Rückkehr auf seiner Wurzel).
  hudRoot.addEventListener(WELTENAUSWAHL_EREIGNIS, () => {
    if (!app || app.zerstoert) return;
    app.zurWeltenauswahl();
    auswahl.zeigen();
    ton?.musik.setzen('titel');
  });
  auswahl.zeigen();
  ladebildschirm.verbergen();
  ton?.musik.setzen('titel');
}

start();
