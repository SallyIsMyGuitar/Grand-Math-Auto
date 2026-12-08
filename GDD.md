# Grand Math Auto (GMA) – Game Design Document

**Version:** 0.1.0 · **Stand:** 02.12.2026 · **Status:** Konzeptbaseline; Umsetzungs- und Prüfstand siehe Hinweis unten

**Game Director:** Stefan Späth · **Arbeitstitel:** Grand Math Auto · **Vorgeschlagener Untertitel:** Deine Stadt. Dein Abenteuer. Deine Mathematik.

Dieses Dokument fasst die bestätigten Designentscheidungen zusammen. Als Vorschläge oder offen markierte Details sind keine Freigabe zur eigenmächtigen Erweiterung. Die ergänzenden 13 Dokumente konkretisieren die Umsetzung. Bei Widersprüchen entscheidet der Game Director; die Entscheidung wird in `DECISIONS.md` festgehalten.

**Umsetzungsstand (08.12.2026):** Die Konzeptbaseline bleibt inhaltlich unverändert. Umgesetzt ist Version `0.9.0-prototype`: P2.1 und P2.2.1 bis P2.2.6 sind abgeschlossen, gemergt (PR #4 bis PR #10) und deployed; P2.3 – Missionssystem (GAME-04) ist technisch abgeschlossen und unabhängig freigegeben (PR #17 gemergt, Nachreview 6228945233 APPROVED), die physische Abnahme auf dem iPad hat der Game Director am 08.12.2026 durchgeführt. Offen sind die fachliche Abnahme, O14, die amtlichen PDF-Sichtprüfungen, P2.4 (nicht begonnen) und P2.5 (zurückgestellt). Maßgeblich für den Status sind `TASKS.md`, `ROADMAP.md` und `CHANGELOG.md`.

## 1. Projektvision und Spielidentität
Eine gewaltfreie, frei erkundbare 2D-Spielwelt nach dem grundlegenden Spielgefühl von GTA 1/2 verbindet regionale Orte mit mathematischer Grundwissenswiederholung. Das Spiel ist kein Nachbau geschützter Grafiken, Karten oder Logos. Es besitzt keinen verpflichtenden Handlungsstrang. Der Spieler ist ein Abenteurer, der selbst bestimmt, wo er unterwegs ist und welche Herausforderungen er annimmt. Mathematik ist der zentrale Inhalt und nicht bloß ein Zugangsschlüssel zu einem ansonsten fachfremden Spiel.

## 2. Zielgruppe und Einsatz
Schülerinnen und Schüler (SuS) der bayerischen Realschule ab Jahrgangsstufe 7 bis 10; primär schulische iPads im Querformat. Einsatz zu Hause auf freiwilliger Basis, in Vertretungsstunden oder gezielten Wiederholungsstunden. Keine synchronisierte Klassenaufgabe, keine Lehrkraftüberwachung und keine verpflichtende Bearbeitungsreihenfolge. Alle Städte sind sofort zugänglich. Die Jahrgangsstufen der Karten bezeichnen das wiederholte Grundwissen, nicht die Zugangsvoraussetzung.

## 3. Designprinzipien
- Mathematik zuerst: in aktiven Missionen ungefähr 70 % Mathematik und 30 % Spielhandlung als Gestaltungsrichtwert, nicht als gemessene Zeitvorgabe.
- Freie Wahl, keine Zeitnot, keine Strafen, keine Gewalt und keine monetären Mechaniken.
- Einfachheit vor Funktionsumfang; gemeinsame Engine, getrennte Inhalte.
- Fachliche Korrektheit vor Veröffentlichungsgeschwindigkeit.
- Eigenverantwortliche Wiederholung, keine automatischen Erinnerungen oder Lernpläne.
- Verständliche hochdeutsche Sprache, konstruktive Rückmeldung, altersgerechter Humor ohne Herabsetzung realer Personen.

## 4. Core Gameplay Loop
1. Stadt wählen oder am gespeicherten Standort fortsetzen.
2. Zu Fuß oder mit einem verfügbaren Fahrzeug erkunden.
3. Lehrkraft oder Auftragsterminal aufsuchen; Mission freiwillig annehmen.
4. Mathematikaufgaben bearbeiten, bei Bedarf Hilfen nutzen; bei Liefermissionen zum Ziel fahren.
5. Abschlussübersicht mit gelösten Aufgaben, Erstversuchen, XP und Rangfortschritt sehen.
6. Erneut frei erkunden oder weitere Missionen annehmen.

Die Welt pausiert bei Aufgaben, Menü und anderen modalen Eingaben. Es gibt global höchstens eine aktive Mission. Ein Abbruch ist jederzeit ohne Strafe möglich. Kein direkter Missionsstart aus dem Menü. Die Karte dient der Orientierung, nicht der automatischen Navigation.

## 5. Vier offene Spielwelten
| Stadt | Grundwissen | Charakter | Richtwert Durchquerung (Fahrzeug) |
|---|---|---|---|
| Diedorf | 5 + 6 | Ländliche Umgebung, Wohnhäuser, Natur | 30–45 s |
| Friedberg | 7 | Historischer Stadtkern, Handel | 45–60 s |
| Gersthofen | 8 | Industrie, Gewerbe, Logistik | 60–90 s |
| Augsburg | 9 | Dichtes urbanes Umfeld, Schule, Sehenswürdigkeiten | 90–120 s |

Die Richtwerte sind vorläufige Designziele und keine reale geografische Fahrzeit. Karten sind komprimierte, stilisierte Versionen realer Orte. Größe und Verkehrsdichte nehmen zu. Grenzen entstehen durch natürliche Hindernisse oder gesperrte Straßen. Augsburg enthält eine erkennbare Frauentorstraße mit Maria-Ward-Realschule, Dom, Rathausplatz, Rathaus und Perlachturm. Ausgewählte Innenräume sind separate Spielräume, keine exakten realen Schulgrundrisse. Easter Eggs, ungewöhnliche Orte und versteckte Wege belohnen Erkundung. Versteckte Inhalte erscheinen nicht vorab als Marker. Übersichtskarte von Anfang an vollständig sichtbar. Keine Kamerarotation und kein Zoom durch Spieler.

## 6. Spielfigur, Lehrkräfte und NPCs
Eine feste Spielfigur; keine Charakterauswahl. Senkrechte Draufsicht, Kamera folgt dem Spieler. Lehrkräfte stehen an festen Standorten und gehören jeweils genau einer Stadt an. Reale Namen und erkennbare Porträts nur mit geeigneter Einwilligung. Zielgröße Porträt 128 × 128 px, Weltsprite 32 × 32 px (vorläufige Assetvorgabe), vier einfache Richtungsdarstellungen. Lehrkräfte bleiben stationär, ohne aufwendige Animation. Entdeckung beim ersten Gespräch, unbekannte Identitäten und Orte bleiben im Buch verborgen; Anzahl je Stadt sichtbar. Gewöhnliche Fußgänger bewegen sich und haben kurze individuelle Dialoge, vergeben aber keine Missionen. Digitale stationäre Auftragsterminals sind die zweite reguläre Missionsquelle; einheitliches Erscheinungsbild, auf der Karte gekennzeichnet. Optionale Infotafeln, Briefkästen oder Denkmäler sind noch nicht verbindlich spezifiziert.

## 7. Fahrzeuge und Verkehr
Alle Fahrzeuge sind von Beginn an frei nutzbar; kein Diebstahl, Kauf, Besitzsystem oder Freischalten. Arcade-Steuerung mit unterscheidbarer Geschwindigkeit, Beschleunigung und Handhabung. Kein Treibstoff, Schaden, Explosionen, Polizei oder Strafsystem. Kollisionen bleiben harmlos; vor Fußgängern automatisch bremsen, keine Verletzungsdarstellung. NPC-Verkehr beachtet Ampeln. Verkehrsdichte steigt zwischen den Städten. Keine Wetter- oder Tageszeitwechsel. Konkrete Fahrzeugtypen, Werte und Verkehrsregeln im Detail werden prototypisch ermittelt.

## 8. Missionssystem
Reguläre Missionen sind unbegrenzt wiederholbar; Sonderentdeckungen einmalig belohnbar. Lehrkräfte haben feste Themen, Terminals fest zugeordnete Themen und gemischte Aufgaben. Profile I, II/III und alle Inhalte filtern das Angebot, sind aber keine Fortschrittssperre. Drei Typen:

| Typ | Ablauf |
|---|---|
| Mathematik-Challenge | Kurze Serie mathematischer Aufgaben |
| Lieferung | Aufgaben am Start, Weg zum Ziel, weitere Aufgaben; keine Frachtsimulation |
| Code knacken | Aufgaben ergeben einen dynamischen Zifferncode; kurze und lange Varianten |

Kurze Missionen: meist 3–5 Aufgaben, etwa 1–3 Minuten; lange: meist 6–10 Aufgaben, etwa 5–10 Minuten. Nur Richtwerte, keine Countdown-Mechanik. Missionen generieren Aufgaben neu; keine identischen regulären Aufgaben innerhalb derselben Mission, Wiederholung über mehrere Missionen zulässig. Aktives Ziel auf Karte markiert, keine Pfeilnavigation/GPS. Missionsverzeichnis filtert und zeigt Orte, startet keine Mission. Ein Abbruch zieht weder XP noch sonstige Strafen nach sich. Regeln für Codebildung, XP-Höhe und Verhalten bei Stadtwechsel während einer Mission sind noch zu spezifizieren.

## 9. Mathematikengine
Vollständiges offizielles Grundwissen der Jahrgangsstufen 5–9 einschließlich I und II/III; Erweiterungen über das Grundwissen hinaus sind nicht Teil der ersten vollständigen Version. Die verbindliche Themenliste entsteht aus den offiziellen Quellen (`CURRICULUM_SOURCES.md`), nicht aus einer geschätzten Liste.

Pro Thema drei Stufen: Grundlagen, Anwendung, Vernetzung. Neue Themen starten auf Grundlagen. Globale XP und themenbezogene Leistung beeinflussen die Auswahl; Fehler können die Schwierigkeit vorübergehend senken. Keine detaillierte Schwächengewichtung. Schwierigkeit bleibt in der Mission verborgen, Sterne im Abenteurerbuch. Die Stufen dürfen keine unzulässigen späteren Lerninhalte einführen.

Aufgabenformate: Single-/Multiple-Choice, Zahlen, Brüche, Wahr/Falsch, strukturierte Koordinaten- und Einheiteneingaben. Keine freie komplexe Formeleingabe, Handschrifterkennung oder KI-Auswertung. KaTeX und statische dynamisch erzeugte SVG-Diagramme. Antwortprüfung deterministisch und regelbasiert. Äquivalente Lösungen akzeptieren, sofern keine bestimmte Form gefordert ist; Endbrüche vollständig gekürzt. Bei wertgleichem ungekürztem Bruch: „Richtig gerechnet – kürze vollständig!“; erst nach Korrektur gelöst. Aufgaben mit „Ohne Taschenrechner“ oder „Taschenrechner erlaubt“ kennzeichnen; externe Hilfsmittel im erlaubten Fall möglich. Kein integrierter Taschenrechner, keine Formelsammlung, kein Notizblock im ersten Umfang.

Hilfe ist immer erreichbar und wird bei Fehlern angeboten. Gestufte Hinweise, gegebenenfalls Zwischenschritte, schließlich nachvollziehbare dynamische Musterlösung. Danach vergleichbare Übung möglich; Überspringen erst nach Musterlösung erlaubt. Übersprungene Aufgabe nicht als gelöst oder eigenständig gelöst werten, keine XP-Abzüge. Genaue Übergänge und adaptive Schwellen offen. Lösungen und Notation nach bayerischen Realschulstandards. Alle bekannten mathematischen Fehler blockieren Veröffentlichung.

## 10. Didaktik
Das Spiel unterstützt selbstbestimmte Grundwissenswiederholung, ersetzt keinen systematischen Unterricht und keine Leistungsdiagnostik. Abenteurerbuch zeigt persönliche Aktivität und Fortschritt, keine Noten oder belastbaren Kompetenzbewertungen. Einzelne Aufgaben werden individuell generiert. Kein isolierter Übungsmodus, kein Lehrer-Dashboard, keine zentrale Übermittlung von Lernständen. SuS können freiwillig ihr Buch oder einen Screenshot zeigen. Keine Wiederholungserinnerungen, Streaks, täglichen Aufgaben oder detaillierten Schwächenprofile.

## 11. Motivation, XP und Ränge
Globale XP sind die einzige Fortschrittswährung; keine Ausgaben, keine Ranglisten, keine Geldmechanik. Mathematik liefert den Hauptanteil der XP, Entdeckungen einen kleineren einmaligen Anteil. Hilfen verursachen keine XP-Abzüge. Sechs symbolische Ränge: Neuling, Entdecker, Abenteurer, Expeditionsprofi, Meisterentdecker, Legende. XP können nach dem höchsten Rang weiter steigen. Schwellen und konkrete Belohnungswerte offen. Kein Rang sperrt Inhalte. Abschlussübersicht zeigt XP, Anzahl gelöster Aufgaben, Erstversuchserfolge, Rangfortschritt und kurzen positiven Sound.

## 12. Abenteurerbuch
Globales Buch mit Stadtfiltern, Zahl bekannter/unbekannter Lehrkräfte, Entdeckungen und persönlichem Themenfortschritt (Sterne, gelöste Aufgaben). Unentdeckte Identitäten und Orte bleiben verborgen. Keine detaillierte Kompetenzdiagnose. Keine öffentliche Vergleichbarkeit. Sterne und Schwellen sind noch zu spezifizieren; sie dürfen nicht als Schulnoten bezeichnet werden.

## 13. Benutzeroberfläche und Steuerung
Querformat, Touch-first. Links virtueller Joystick (zu Fuß zweidimensional; im Fahrzeug ausschließlich horizontale Lenkung), rechts höchstens zwei beschriftete kontextabhängige Aktionstasten in fester Position (oben P: Beschleunigen, nur im Fahrzeug; unten L: zu Fuß je nach Ziel Einsteigen, Sprechen (Lehrkraft in Reichweite) oder Öffnen (Terminal in Reichweite), im Fahrzeug Bremsen, im Stillstand Aussteigen); nicht benötigte Tasten ausblenden. Oben links Stadt, Grundwissen, Rang, XP und nur bei aktiver Mission das Ziel. Oben rechts Minimap, Buch und Menü. Minimap antippbar für Übersichtskarte. Menü pausiert Welt: Weiterspielen, Spielwelt wechseln, Missionsverzeichnis, Abenteurerbuch, Spielstand sichern/laden, Einstellungen. Einstellungen: Umgebungston, Soundeffekte, mathematisches Profil, neues Spiel (Bestätigung). Erststart bietet Profilwahl I / II/III / alle Inhalte, später änderbar.

Desktop: WASD/Pfeiltasten (im Fahrzeug nur A/D bzw. links/rechts zum Lenken), P Beschleunigen, L Einsteigen/Sprechen/Öffnen/Bremsen/Aussteigen, Esc Menü, B Buch, M Karte, Maus/Tastatur für Aufgaben. Keine separate Smartphone-Optimierung, Android-Tablets nach Möglichkeit mit derselben Touch-Steuerung. Kein Tutorial. Bedienelemente eindeutig, große Touchflächen, gute Kontraste und Symbole zusätzlich zu Farbe. Aufgabenfenster als Overlay; Welt pausiert. Bildschirmtastatur und Fokusführung müssen auf iPad geprüft werden.

## 14. Grafik, Animation, Audio
Hybrid aus modernem 16-Bit-Pixel-Art und minimalistischer 2D-Grafik. Einfache Straßen/Flächen/Häuser, erkennbare Sehenswürdigkeiten, individuelle Lehrerporträts. Natürliche Grundfarben mit deutlichen Farbakzenten. KI-generierte Illustrationen, programmgesteuerte Flächen und wiederverwendbare Sprites. Keine fremden GTA-Assets. Funktionale Animationen: Gehen, Fahrzeugdrehung, Ampeln, kurze XP-/Rangeinblendung; keine Partikel, dynamischen Schatten, animierte Vegetation oder Wasser. Titelbildschirm: statisches Panorama aller vier Welten, Augsburg zentral, Spiellogo, vorgeschlagener Untertitel, Neues Spiel/Fortsetzen/Spielstand laden. Kein animiertes Intro.

Umgebungston (Verkehr, Vögel, Glocken, Motoren, Schritte) und positive Interaktions-/Erfolgssounds, getrennt abschaltbar. Umgebungston pausiert während Mathematikaufgaben. Keine Musik, Autoradio, Sprachausgabe oder negativen Fehlersounds. Alle Inhalte hochdeutsch, kein Dialekt.

## 15. Spielstand
Ein lokaler Spielstand pro Browserprofil/Origin, automatische Speicherung in localStorage. Globale XP, Rangableitung, Buch, Profil, Einstellungen, Themenfortschritt und Positionen je Stadt; höchstens eine aktive Mission global. Export/Import über kompakten, versionierten, selbstständigen Kopiercode mit Validierung und Überschreibbestätigung. Keine personenbezogenen Spielerdaten. Reset nur nach Bestätigung; alter gültiger Code kann Fortschritt wiederherstellen. Kein Cloudsync, kein Konto. Verhalten bei Speicherfehlern, Versionsmigration und Unterbrechung einer Mission wird in Architektur präzisiert. Browserdaten können gelöscht werden; Export als Sicherung erklären.

## 16. Architektur
Phaser, TypeScript, Vite, HTML/CSS, KaTeX, SVG, JSON, Vitest, Playwright, GitHub Actions/Pages. Kein Backend, keine Datenbank, kein Frontendframework, keine KI-Laufzeitaufrufe und keine native App. Gemeinsame Engine; separat definierte Karten, Missionen, Aufgaben und Assets. Versionen erst beim Setup festlegen. Details: `ARCHITECTURE.md`.

## 17. Entwicklungsorganisation
Game Director entscheidet und gibt Fachinhalte frei. ChatGPT: Konzeption und Spezifikationen; Claude Sonnet 5.5 als geplanter Hauptentwickler; Claude Opus 5.5 als geplanter Berater; Codex als Reviewer; GLM 5.3 als geplanter Bearbeiter von Routineaufgaben. Modellbezeichnungen sind gewünschte Besetzung, Verfügbarkeit nicht verifiziert. GitHub wird zentrale Informationsquelle. Spezifizieren, implementieren, testen, unabhängig reviewen, fachlich freigeben, integrieren, dokumentieren. Keine ungeprüften main-Änderungen. Siehe `AGENTS.md`.

## 18. Qualitätssicherung
Angestrebt 60 FPS auf Schüler-iPads und Ladezeit unter 5 s bei guter Verbindung; konkrete Testbedingungen festlegen. Keine Werbung, kein Tracking, möglichst keine laufenden Kosten. Internet zum Laden erforderlich, keine Offline-Garantie. Keine bekannten kritischen Fehler oder mathematischen Fehler zur Veröffentlichung. Definition of Done: Anforderungen erfüllt, Tests bestanden, unabhängiges Review, keine relevanten bekannten Fehler, Dokumentation aktualisiert und bei Mathematik fachliche Freigabe. Echte iPad-Tests obligatorisch. Siehe `TESTING.md`.

## 19. Roadmap
Technischer Prototyp → spielbarer Ausschnitt Diedorf → vollständiges Diedorf (5/6) → Friedberg (7) → Gersthofen (8) → Augsburg (9) → Abschlussprüfung und Veröffentlichung. Qualitätssicherung in jeder Stufe. Parallel mathematische Generatoren und Assets nach freigegebenen Spezifikationen. Keine Terminzusagen.

## 20. Abgrenzung und offene Entscheidungen
Nicht im Erstumfang: Gewalt, Geld, Fahrzeugbesitz, Storyzwang, Multiplayer, Ranglisten, Konten, Cloudsync, KI im Spiel, Musik, Wetter, Tageszeit, komplexe Grafik, separate Smartphone-Optimierung, integrierte Rechenwerkzeuge, Lernplanung und separate Übungsoberfläche.

Offen: vollständige Quellenextraktion und fachliche Freigabe, Aufgaben-IDs und Generatoren, XP-/Sternschwellen, konkrete Missionsdaten, Codebildung, Verhalten aktiver Mission bei Stadtwechsel und Neustart, Kartenlayouts, Assetproduktion und Einwilligungen, Soundlizenzen, tatsächliche Geräte-/Browserprofile, Bibliotheksversionen, Repository-Einrichtung, Name/Logo-Markenprüfung und Veröffentlichungsfreigabe. Keine dieser offenen Fragen ist durch dieses Dokument stillschweigend entschieden.
