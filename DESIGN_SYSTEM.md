# Design System

> **Hinweis 08.12.2026 (D25):** Dieses Dokument beschreibt den Gestaltungsstand des früheren Konzepts. Verbindlich für das Zielkonzept ist `GDD.md`: einheitliche Retro-Pixelgrafik in Anlehnung an GTA 2 (N93), dezente abschaltbare Musik (N95), HUD ohne XP- und Ranganzeige (N27), fiktive Städte statt Panorama realer Orte (N05), keine Auftragsterminals (N20). Abweichende Angaben unten (Terminalfarbe, Titelpanorama, HUD-Inhalte, „keine Musik“) sind historisch.
>
> **Ergänzung 09.12.2026 (D26):** Der Status „Stil bestätigt“ bezieht sich auf den früheren Hybridstil (D12) und ist historisch; maßgeblich ist N93. Ebenfalls historisch sind die „Wahrzeichen“ realer Städte und die Verwaltung von Einwilligungen realer Personen, da Lehrkräfte und Orte ausschließlich fiktiv sind (N05). Weiter als vorläufige Arbeitsgrundlage nutzbar, solange das GDD nichts anderes festlegt: Farbe nie als einziges Signal, Kontrast- und Gerätetests, deutschsprachige Beschriftungen, Touchflächen mindestens 44 CSS-Pixel, keine Funktion nur über Hover, sichtbarer Tastaturfokus, Assetregister. **Offen (K-K):** ob Pixelmaße und Palette, „keine negativen Fehlersounds“ und „Umgebung während Aufgaben still“ für das Zielkonzept gelten; zu entscheiden bei der gestalterischen Ausarbeitung von Zahlenheim.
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
HUD: oben links Stadt/Jahrgang/XP/Rang und aktives Ziel, oben rechts Buch/Menü/Minimap; unten links Joystick, unten rechts bis zu zwei kontextuelle Aktionen in fester Position (obere Taste P „Beschleunigen“, nur im Fahrzeug; untere Taste L „Einsteigen“ / „Bremsen“ / „Aussteigen“ sowie zu Fuß bei Lehrkraft „Sprechen“ und bei Terminal „Öffnen“). Modal: Aufgabe, Dialog, Übersichtskarte, Buch, Menü. Welt pausiert. Menü siehe GDD. Touchflächen als vorläufiges Ziel mindestens 44 CSS-Pixel, Abstand und Safe Areas beachten. Keine Funktion allein über Hover. Tastaturfokus sichtbar; Eingabefelder und Bruchdarstellung auf iPad testen. Keine Dialekte, kein Tutorial.

## Bewegungen und Sound
Laufanimation, Fahrzeugdrehung, Ampeln, XP und Rangaufstieg. Keine Partikel oder dynamischen Schatten. Umgebung und Effekte getrennt abschaltbar; Umgebung während Aufgaben still. Keine Musik, Stimme oder negative Fehlersounds. Assetregister mit Herkunft, Lizenz, Bearbeitung und Freigabe pflegen (noch anzulegen). Einwilligungen außerhalb des öffentlichen Repositorys verwalten.
