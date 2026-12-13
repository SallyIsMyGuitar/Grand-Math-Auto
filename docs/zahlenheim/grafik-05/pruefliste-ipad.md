# GRAFIK-05 – Physische Abnahme auf dem Schüler-iPad (Prüfliste)

**Status:** offen. Keine der folgenden Messungen ist bisher auf einem physischen Gerät erfolgt. Die Containerwerte in `README.md` ersetzen sie nicht.

**Gerät:** Modell ______ · iPadOS ______ · Safari ______ · verwaltet (Jamf) ja/nein · Datum ______ · Prüfende Person ______

Zugang: `vorschau-macbook.md`. Alle Prüfungen im Querformat; vor jeder Messung die Seite neu laden.

## 1. Laden (Ziel unter 5 s)
| Nr. | Prüfung | Ergebnis |
|---|---|---|
| L1 | Zeit vom Antippen der Adresse bis zur bewegbaren Spielfigur (Stoppuhr, Kaltstart nach Schließen aller Tabs), 3 Durchgänge | __ s / __ s / __ s |
| L2 | Pixel-Art sichtbar (Dächer, Pflaster, Marktstände, Brunnen animiert) | ja/nein |

## 2. Bildrate (Ziel 60 FPS)
| Nr. | Prüfung | Ergebnis |
|---|---|---|
| F1 | Stillstand am Marktplatz 30 s: Ruckeln sichtbar? | ja/nein |
| F2 | Laufen über den Marktplatz und durch die Bäckergasse 30 s: gleichmäßig? | ja/nein |
| F3 | Fahren mit dem Kleinwagen durch die Westgasse: gleichmäßig, Richtungswechsel ohne Springen? | ja/nein |
| F4 | Optional: Safari-Webinformationen am MacBook (Entwickler → iPad → Zeitleisten), FPS im Mittel / Minimum | __ / __ |

## 3. Darstellung
| Nr. | Prüfung | Ergebnis |
|---|---|---|
| D1 | E1 (Standard): Pixel gleichmäßig scharf? Ungleich breite Pixelreihen auffällig? | |
| D2 | E2 (nur im Testbuild über die Testschnittstelle; Ausführung durch Entwicklung): Vergleich der Schärfe und der sichtbaren Welthöhe | |
| D3 | T-V32: Fahrzeug in allen Richtungen eindeutig erkennbar, Drehung flüssig genug? | |
| D4 | T-L4/8: vier Laufrichtungen ausreichend (8 nur Vergleich im Testbuild)? | |
| D5 | Übergang Pixel-Art ↔ bisherige Darstellung am Rand des Vertikalschnitts (bekannter Stilbruch) | |
| D6 | Lesbarkeit: Dialogtext, Mathematik im Aufgabenoverlay, Titelschrift | |

## 4. Bedienung
| Nr. | Prüfung | Ergebnis |
|---|---|---|
| B1 | Joystick und Aktionstasten (Pixel-Rahmen) reagieren wie bisher, Trefferflächen unverändert | |
| B2 | Gespräch mit Herrn Winkel: Porträt erscheint scharf (128 × 128), Dialog vollständig sichtbar | |
| B3 | Gespräch mit Frau Bruchmann: ohne Porträt (B-02 fehlt), Dialog vollständig | |
| B4 | Pinch-Zoom nur in Lesekontexten (Dialog, Menü, Aufgabenoverlay), nicht in der Spielwelt | |
| B5 | Kollision: Figur und Fahrzeug stoppen an Gebäuden und Marktständen wie bisher | |

## 5. Speicher und Stabilität
| Nr. | Prüfung | Ergebnis |
|---|---|---|
| S1 | 10 Minuten spielen (laufen, fahren, Dialoge): kein Neuladen der Seite durch Safari, keine Abstürze | |
| S2 | App-Wechsel und Rückkehr: Spiel pausiert, Grafik vollständig | |

## Entscheidungen nach der Messung (Game Director)
- E1 oder E2 (AP-E06)
- T-V32 ausreichend / Anpassung
- T-L4 ausreichend / 8 Richtungen
- Freigabe des Vertikalschnitts für GRAFIK-06
