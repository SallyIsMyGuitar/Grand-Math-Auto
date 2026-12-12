# Design System

> **Hinweis 08.12.2026 (D25):** Dieses Dokument beschreibt den Gestaltungsstand des früheren Konzepts. Verbindlich für das Zielkonzept ist `GDD.md`: einheitliche Retro-Pixelgrafik in Anlehnung an GTA 2 (N93), dezente abschaltbare Musik (N95), HUD ohne XP- und Ranganzeige (N27), fiktive Städte statt Panorama realer Orte (N05), keine Auftragsterminals (N20). Abweichende Angaben unten (Terminalfarbe, Titelpanorama, HUD-Inhalte, „keine Musik“) sind historisch.
>
> **Ergänzung 09.12.2026 (D26):** Der Status „Stil bestätigt“ bezieht sich auf den früheren Hybridstil (D12) und ist historisch; maßgeblich ist N93. Ebenfalls historisch sind die „Wahrzeichen“ realer Städte und die Verwaltung von Einwilligungen realer Personen, da Lehrkräfte und Orte ausschließlich fiktiv sind (N05). Weiter als vorläufige Arbeitsgrundlage nutzbar, solange das GDD nichts anderes festlegt: Farbe nie als einziges Signal, Kontrast- und Gerätetests, deutschsprachige Beschriftungen, Touchflächen mindestens 44 CSS-Pixel, keine Funktion nur über Hover, sichtbarer Tastaturfokus, Assetregister. **Offen (K-K):** ob Pixelmaße und Palette, „keine negativen Fehlersounds“ und „Umgebung während Aufgaben still“ für das Zielkonzept gelten; zu entscheiden bei der gestalterischen Ausarbeitung von Zahlenheim.
>
> **Ergänzung 09.12.2026 (D28):** Für Zahlenheim gelten Z50–Z67 (`DECISIONS.md` D28, `WORLD_ZAHLENHEIM.md` Abschnitte 14 und 15): einheitlicher 2D-Retro-Pixel-Art-Stil statt „16-Bit-Pixel-Art kombiniert mit minimalistischen Flächen“ (Z50), feste senkrechte Vogelperspektive ohne Drehung (Z51, Z52; deckt sich mit „Senkrechte 2D-Draufsicht“ unten), Farben zur Unterscheidung von Stadtvierteln und wichtigen Objekten (Z55), kleine Animationen für Wasser, Vegetation, Figuren und Fahrzeuge (Z56), konstante Tagesbeleuchtung (Z58, Z59), Umgebungs- und Naturgeräusche, optionale Retro-Musik, Musik und Geräusche getrennt einstellbar statt „Umgebung und Effekte getrennt abschaltbar“ (Z60–Z65), akustische Zurücknahme der Welt während Mathematikaufgaben (Z66), keine Sprachausgabe in der ersten Ausbaustufe (Z67). K-K ist damit **teilweise präzisiert**; weiterhin offen sind Pixelmaße (Porträts 128×128, Weltsprites 32×32), Palette, „keine negativen Fehlersounds“ und ob „zurückgenommen“ (Z66) leiser oder stumm bedeutet. Die Palette unten bleibt vorläufig.
Status: Stil bestätigt; Maße, Palette und Layoutdetails vorläufig.

## Grafik
Senkrechte 2D-Draufsicht, feste Kamera-Zoomstufe, 16-Bit-Pixel-Art kombiniert mit minimalistischen Flächen. Straßen und Flächen sehr einfach, Standardgebäude/Fahrzeuge einfach, Wahrzeichen und Lehrkraftporträts individuell. Keine fremden GTA-Grafiken oder Logo-Kopie. Porträts 128×128, Weltsprites 32×32 als Zielwerte, vier Richtungen. Pixelraster und Skalierung am Prototyp prüfen.

| Rolle | Vorschlag |
|---|---|
| Vegetation | #789B60 |
| Dächer | #B77752 |
| Straßen | #777D83 |
| Mission | #DDBB65 |
| Terminal | #5999C5 |

Farbe nie als einziges Signal. Kontrast und Lesbarkeit auf echten Geräten prüfen. Einheitliche Symbole und deutschsprachige Beschriftungen. Titelpanorama kombiniert Diedorf, Friedberg, Gersthofen und Augsburg (zentral). Eigenständiges Logo; Markenprüfung offen. Keine fertigen Assets in diesem Paket.

## UI
HUD: oben links Stadt/Jahrgang/XP/Rang und aktives Ziel, oben rechts Buch/Menü/Minimap; unten links Joystick, unten rechts bis zu drei kontextuelle Aktionen in fester Position (im Fahrzeug von oben nach unten: E „Aussteigen“ (nur im Stillstand mit freiem Ausstieg aktiv), P „Beschleunigen“, L „Bremsen“ bzw. „Rückwärts“; zu Fuß nur L „Einsteigen“ sowie bei Lehrkraft „Sprechen“ und bei Terminal „Öffnen“; Stand Branch `feature/zahlenheim-characters`, EXT-01, ZD-30; in `main` noch zwei Tasten mit L „Aussteigen“). Bei geringer Höhe (≤ 520 px, Querformat von Handy bis kleinem Tablet) stehen Menü und Minimap nebeneinander (Menü links der Minimap) und die Aktionstasten sind 44 px hoch, damit sich Menü und Aktionstasten nie überlappen (ZH-R19, ZD-34). Modal: Aufgabe, Dialog, Übersichtskarte, Buch, Menü. Welt pausiert. Menü siehe GDD. Touchflächen als vorläufiges Ziel mindestens 44 CSS-Pixel, Abstand und Safe Areas beachten. Keine Funktion allein über Hover. Tastaturfokus sichtbar; Eingabefelder und Bruchdarstellung auf iPad testen. Keine Dialekte, kein Tutorial.

## Bewegungen und Sound
Laufanimation, Fahrzeugdrehung, Ampeln, XP und Rangaufstieg. Keine Partikel oder dynamischen Schatten. Umgebung und Effekte getrennt abschaltbar; Umgebung während Aufgaben still. Keine Musik, Stimme oder negative Fehlersounds. Assetregister mit Herkunft, Lizenz, Bearbeitung und Freigabe pflegen (noch anzulegen). Einwilligungen außerhalb des öffentlichen Repositorys verwalten.
