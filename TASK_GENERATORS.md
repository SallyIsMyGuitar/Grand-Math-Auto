# Aufgabengeneratoren
Status: Schnittstellenentwurf; fachliche Familien und Parameterbereiche noch nicht freigegeben.

Generatoren sind deterministisch testbare, von Phaser unabhängige Funktionen. Pro Thema Grundlagen, Anwendung, Vernetzung. Kein Laufzeit-KI-Aufruf. Aufgaben innerhalb einer Mission nicht identisch; über Missionen hinweg Wiederholung möglich.

## Vorgeschlagener Vertrag
Input: generatorId, topicId, level (1–3), profile, seed. Output: stabile Aufgaben-ID bzw. Fingerprint, Parameter, Aufgabentext, optionale KaTeX-/SVG-Darstellung, Antworttyp, erwartete Antwort und Formregeln, Taschenrechnerkennzeichnung, gestufte Hinweise, optionale Zwischenschritte, Musterlösung. Fingerprint aus kanonisierten Aufgabenparametern, nicht bloß Zufalls-ID. Bei erschöpftem Aufgabenraum kein Endlosloop; Konfigurationsfehler melden bzw. geprüfte Alternative nutzen.

Antworttypen: Single Choice, Multiple Choice, Zahl, Bruch, Wahr/Falsch, strukturierte Koordinaten und Einheiten. Keine freie komplexe Formel oder Handschrift. Generator prüft Definitionsbereich, Eindeutigkeit, plausible Distraktoren und Übereinstimmung von Frage, Antwort, Diagramm und Musterlösung.

## Vorlage je Familie
ID; Quelle/Seite; Profil; Niveau; Aufgabenmuster; Parametergrenzen; Ausschlüsse; Antwortschema; Normalisierung; Hinweise; Musterlösung; Fingerprint; Grenzfälle; Referenztests; Review; Freigabe.

## Adaptivität
Neue Themen starten auf Grundlagen. Globale XP und Themenleistung berücksichtigen, bei Fehlern vorübergehend absenken. Genaue Schwellen, Beobachtungsfenster und Aufstiegskriterien offen. Schwierigkeit während Mission verborgen; Sterne im Buch. Keine detaillierte Schwächengewichtung oder Wiederholungsplanung.
