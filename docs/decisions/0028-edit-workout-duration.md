# 0028 – Trainingsdauer nachträglich ändern

**Datum:** 2027-01-01 · **Status:** entschieden (ergänzt [0012](0012-history.md), [0023](0023-pause-workout.md) und [0025](0025-cardio-and-calories.md))

## Kontext
Wer vergisst, ein Training abzuschliessen, hat danach eine viel zu lange Dauer im Verlauf. Sie verfälscht auch Kalorien, Statistik und bei Ausdauer das Tempo. Bisher half nur Löschen.

## Entscheid
- **Einstieg:** Verlauf-Detail → Drei-Punkte-Menü → «Dauer ändern», für jedes abgeschlossene Training.
- **Geändert wird die Dauer, nicht der Start.** Die Dauer bleibt aus Zeitstempeln abgeleitet: `finishedAt` wird so gesetzt, dass die aktive Zeit (ohne Pausen) der Eingabe entspricht. Startzeit, Datum und Sätze lassen sich nicht ändern.
- **Sheet** (`DurationSheet`): Stepper in 1-Min.-Schritten, darunter Start und neues Ende. Erst «Speichern» ändert etwas, weil Kürzen Pausen und Übungszeiten verwirft; Schliessen verwirft die Eingabe.
- **Vorschlag «Bis zum letzten Satz»:** der Zeitpunkt, zu dem zuletzt ein Satz oder Eintrag abgehakt wurde. Er fehlt, wenn er der angezeigten Dauer entspricht oder unter 1 Min. liegt, und bei Ausdauer ohne Plan, denn dort hakt erst das Abschliessen den Eintrag ab.
- **Ausdauer ohne Plan:** Der Eintrag dauert so lange wie das Training, `durationSec` ändert sich mit. Tempo und geschätzte kcal folgen, kcal vom Gerät bleiben. Cardio-Einträge in einem Plan behalten ihre eigene Dauer.
- **Grenzen:** ab 1 Min., das Ende nie in der Zukunft, im Sheet höchstens 24 h (oder die bestehende Dauer, wenn sie länger ist).
- **Kürzen ist endgültig:** Pausen nach dem neuen Ende werden gelöscht (Soft Delete), Übungsintervalle gekürzt oder gelöscht. Späteres Verlängern stellt sie nicht wieder her.

## Umsetzungshinweise
- `finishAfter()` in `core/workout/pauses.ts` ist die Umkehrung von `activeDurationMs()`. `pausedMs()` zählt Pausen nur noch bis `until`, auch wenn sie später enden.
- `HistoryService.setDuration()` schreibt alles in einer Transaktion. `HistoryDetail` liefert dafür `pauses` und `lastSetAt`.
- Keine Migration. Figma hat keinen Frame dafür (nur Code). Vorschau: `/dev/components`.
