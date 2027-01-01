# Grynd – Projektplan

Kostenlose Trainings-App für iOS und Android: Pläne erstellen und Trainings schneller tracken als mit FitNotes – ohne Werbung, Pro-Abo oder Account-Zwang.

Designs und Tokens: [Figma-Datei grynd](https://www.figma.com/design/iCoAOIvfyeCFYFU4Og7rVf/grynd) (Seiten: Foundations, Components, Screens).

---

## 1. Umfang und Leitprinzipien

**Im MVP enthalten:** Pläne erstellen und bearbeiten, ein Training starten und Sätze loggen, Verlauf ansehen, Einstellungen. Alles läuft lokal auf dem Gerät.

**Bewusst nicht im MVP:** Backend, Login, Sync, Pläne teilen und bewerten, Ernährung, Rezepte.

**Leitprinzipien**

- **Loggen muss schneller sein als bei FitNotes:** letzte Werte vorausgefüllt, ein Tap pro Satz, Timer startet automatisch.
- **Offline-first:** Die App funktioniert komplett ohne Netz und ohne Login.
- **Einfachheit vor Features:** Was nicht zwingend nötig ist, kommt weg.
- **Moderationsfrei (für später):** Alles, was geteilt wird, ist strukturiert. Kein geteilter Freitext, keine Uploads.
- **Kosten nahe null:** nur Store-Gebühren.

## 2. Produktkonzept

Ein **Plan ist genau ein Training**: eine feste Abfolge von Übungen mit Sätzen und Wiederholungen pro Übung. Wer einen Split trainiert, legt mehrere Pläne an (z.B. «Oberkörper», «Beine», «Ganzkörper»).

- **Starten:** Die Plan-Karte öffnet den Plan; gestartet wird im Plan-Detail über «Training starten».
- **Wochentage (optional):** Hat ein Plan feste Wochentage, erscheint er an diesen Tagen im Abschnitt «Heute».
- **Reihenfolge:** im Plan per Drag-and-Drop änderbar, im laufenden Training jederzeit flexibel.
- **Bewusst weggelassen:** Trainingstage innerhalb eines Plans, Rhythmus/Rotation, Split-Kategorien, Vorlagen.

## 3. Tech-Stack

| Bereich | Entscheidung | Hinweis |
| --- | --- | --- |
| Framework | Angular (aktuelle Version), standalone, Signals, neue Control-Flow-Syntax | Keine NgModules, kein SSR |
| Native | Capacitor | iOS- und Android-Projekt im Repo |
| UI | Spartan UI (brain + helm) | Helm-Komponenten liegen in `shared/ui` |
| Styling | Tailwind CSS v4 | CSS-first über `@theme`, keine `tailwind.config.js` |
| Icons | Lucide via `ng-icons` | |
| Animation | `motion` (Springs, Stagger, Zahlen), `canvas-confetti` (Partikel) | Nur in Lazy-Chunks; respektiert `prefers-reduced-motion` ([0015](decisions/0015-celebrations.md)) |
| Datenbank | `@capacitor-community/sqlite` (+ `jeep-sqlite` im Browser) | |
| State | Signals in Services | NgRx SignalStore erst bei Bedarf |
| i18n | Transloco, Deutsch und Englisch | Keine hart codierten Texte |
| Package Manager | pnpm | |
| Tests | Vitest (Unit), Playwright (E2E im Browser) | |
| Qualität | angular-eslint, Prettier + `prettier-plugin-tailwindcss` | |
| CI | GitHub Actions | iOS-Builds in der Cloud (kein Mac vorhanden), Tests via TestFlight |

**App-Identität:** Name `Grynd` (Arbeitstitel), `appId: com.michaelisler.grynd`.

**Capacitor-Plugins:** `@capacitor/haptics`, `@capacitor/local-notifications`, `@capacitor-community/keep-awake`, `@capacitor/status-bar`, `@capacitor/splash-screen`, `@capacitor/filesystem`, `@capacitor/share`, `@capacitor/app`, `@capacitor/preferences`.

## 4. Konventionen

- Code, Kommentare und Commits auf Englisch; Commits nach Conventional Commits.
- Ordnerstruktur nach Features: `core/` (DB, Services), `features/plans`, `features/workout`, `features/history`, `features/settings`, `shared/ui` (Spartan-Helm), `shared/components` (eigene Komponenten).
- IDs als UUIDv7, von der App erzeugt. Jeder Datensatz hat `createdAt`, `updatedAt`, `deletedAt` (Soft Delete), damit ein späterer Sync ohne Migration klappt.
- Nie Farben, Abstände oder Radien hart im Code: nur Tokens bzw. Tailwind-Klassen, die auf Tokens zeigen.
- Komponentennamen im Code entsprechen den Figma-Namen (z.B. Figma `Grynd/Set Row` mit `State=open|completed|record|menu-open` → `SetRow` (`app-set-row`) mit `state: 'open' | 'completed' | 'record' | 'menu-open'`). Zuordnung in `docs/design/component-map.md`.

## 5. Design-System

Figma ist die Quelle für Tokens. Die Variablen tragen bereits ihren CSS-Namen als Code-Syntax (`var(--primary)` usw.) und können über den Figma-MCP-Server ausgelesen werden.

- **Markenfarbe:** Volt Lime (Skala `brand/50–950`), dazu `neutral/50–950` sowie Statusfarben `green`, `amber`, `red`.
- **Semantische Tokens** (Light und Dark, Namen wie shadcn/Spartan): `background`, `foreground`, `card`, `card-foreground`, `popover`, `popover-foreground`, `primary`, `primary-foreground`, `secondary`, `secondary-foreground`, `muted`, `muted-foreground`, `accent`, `accent-foreground`, `destructive`, `border`, `input`, `ring`, `chart-1` bis `chart-5` sowie eigene: `success`, `warning`, `highlight`, `surface-elevated`, `muscle-chest` … `muscle-core` (feste Farbe pro Muskelgruppe für Diagramme, [0016](decisions/0016-history-statistics.md)). Radien: `--radius` (12), `--radius-lg` (16), `--radius-xl` (20), `--radius-full` (Pill).
- **Farbregeln:** Fortschritt immer in `primary`. `success` nur für Status-Meldungen (Badges, Toasts, Trends). Icons übernehmen die Vordergrundfarbe ihrer Fläche (auf `primary` → `primary-foreground`).
- **Theme:** Automatisch (`prefers-color-scheme`, reagiert live), Hell oder Dunkel; Wahl in den Einstellungen gespeichert. Ein `ThemeService` setzt `.dark` am `html`-Element (Tailwind v4: `@custom-variant dark`) und passt die Statusleiste an. Light und Dark zeigen nur auf verschiedene Stufen derselben Palette.
- **Schrift:** Inter (Platzhalter, finale Wahl offen), lokal gebündelt, Tabellenziffern für alle Zahlen.
- **Layout:** 4er-Raster, Touch-Ziele mindestens 44 px, Kontrast für Text mindestens 4,5:1.

## 6. Datenmodell (lokal, SQLite)

Alle Tabellen haben `id` (UUIDv7), `createdAt`, `updatedAt`, `deletedAt`. Dazu kommt eine kleine `meta`-Tabelle (key/value, z.B. `catalogVersion`). Umsetzung und Details: [0008](decisions/0008-data-layer.md).

| Tabelle | Felder | Hinweis |
| --- | --- | --- |
| `exercise` | key, nameDe, nameEn, primaryMuscles, secondaryMuscles, muscleGroup, force (push / pull / static), equipment, level, category, images | Katalog aus free-exercise-db (gemeinfrei), mit der App ausgeliefert, nur lesbar; deutsche Namen per AI übersetzt. Dazu eigene Ausdauer-Aktivitäten (`Grynd_*`, ohne Bilder); `category = cardio` heisst Ausdauer ([0025](decisions/0025-cardio-and-calories.md)) |
| `exercise_note` | exerciseId, text | Notiz des Nutzers zu einer Übung, gilt in allen Plänen; höchstens eine pro Übung, max. 500 Zeichen ([0019](decisions/0019-exercise-notes.md)) |
| `exercise_note_image` | exerciseId | Bild zur Notiz einer Übung, höchstens 6 pro Übung; die JPEG-Datei liegt im Datenordner der App, nicht in SQLite ([0021](decisions/0021-note-images.md)) |
| `exercise_setting` | exerciseId, weightStepKg, weightStepLb | Einstellungen des Nutzers zu einer Übung, gelten in allen Plänen; Gewichtsschritt getrennt für kg und lb, `null` = 2,5 ([0022](decisions/0022-weight-step.md)) |
| `plan` | name, weekdays (Liste 0–6, optional) | Ein Plan = ein Training |
| `plan_exercise` | planId, exerciseId, position, targetSets, repMin, repMax, restSeconds, targetDurationSec | Feste Reihenfolge über `position`; Standard 3 × 8–12, 90 s; Ausdauer 1 × 10 Min. (`targetDurationSec`, [0025](decisions/0025-cardio-and-calories.md)) |
| `workout_session` | planId (optional), startedAt, finishedAt, status (active / finished / aborted), bodyWeightKg | Maximal eine aktive Session; ohne Plan = Ausdauer-Training einer Aktivität; `bodyWeightKg` aus den Einstellungen beim Start ([0025](decisions/0025-cardio-and-calories.md)) |
| `workout_pause` | sessionId, pausedAt, resumedAt | Pausen eines Trainings; `resumedAt` leer, solange es pausiert ist, höchstens eine offene pro Session ([0023](decisions/0023-pause-workout.md)) |
| `session_exercise` | sessionId, exerciseId, position, status (open / done), repMin, repMax, restSeconds, targetDurationSec | Kopie der Plan-Übungen inkl. Ziele beim Start |
| `exercise_interval` | sessionExerciseId, enteredAt, leftAt | Zeiträume, in denen die Übung angezeigt wurde; beliebig viele |
| `set_log` | sessionExerciseId, position, weightKg, reps, durationSec, distanceM, level, kcal, heartRate, completedAt, isExtra | Gewicht immer in kg, Distanz immer in m; ein Ausdauer-Eintrag hat Dauer statt kg × Wdh. ([0025](decisions/0025-cardio-and-calories.md)) |

## 7. Geschäftsregeln

- **Session als Kopie:** Beim Start werden Übungen und Soll-Sätze des Plans in `session_exercise` und `set_log` kopiert. Änderungen im Training (Reihenfolge, Extra-Sätze, Sätze löschen/duplizieren) betreffen nur die Session, nie den Plan. Einzige Ausnahme ist die Pausendauer: Eine Änderung im Training wird auch in der Plan-Übung gespeichert ([0026](decisions/0026-rest-per-exercise.md)).
- **Notizen pro Übung** gehören zur Übung, nicht zum Plan: Sie werden nicht in die Session kopiert, lassen sich jederzeit ändern (auch im Training) und erscheinen nicht im Verlauf ([0019](decisions/0019-exercise-notes.md)). Eine Notiz kann bis zu 6 Bilder haben, auch ohne Text; Bilder sind nur für den Nutzer und werden nie geteilt ([0021](decisions/0021-note-images.md)).
- **Gewichtsschritt pro Übung** gehört ebenso zur Übung: Er bestimmt nur ± und die Scrubber-Skala, wird nicht in die Session kopiert und lässt sich auch im Training ändern ([0022](decisions/0022-weight-step.md)).
- **Vorbefüllung** ([0028](decisions/0028-prefill-per-plan-and-exercise-history.md)): Gewicht und Wiederholungen pro Satzposition aus der letzten abgeschlossenen Session *desselben Plans* mit abgehakten Sätzen dieser Übung, sonst aus der letzten mit dieser Übung in irgendeinem Plan; fehlt eine Position, gelten die Werte des letzten Vorsatzes; sonst Gewicht leer und Wdh. = Plan-Minimum. Verworfene Trainings zählen nicht. So behält jeder Plan seine eigenen Werte, ohne dass etwas gespeichert wird.
- **Extra-Satz:** «+ Satz» übernimmt die Werte des letzten Satzes und setzt `isExtra = true`. Wurde in dieser Session ein geplanter Satz gelöscht, kommt stattdessen dieser zurück (offen, mit den neuen Werten), bis die Satzzahl des Plans wieder erreicht ist; das gilt auch für «Satz duplizieren».
- **Heute:** alle Pläne, deren `weekdays` den aktuellen Wochentag enthalten (mehrere möglich).
- **Fortsetzen:** Eine aktive Session überlebt App-Neustarts; die App öffnet sie beim Start wieder, ausser sie ist pausiert ([0023](decisions/0023-pause-workout.md)).
- **Pausieren:** Ein Training lässt sich pausieren; danach kann man die App normal nutzen, es bleibt das einzige aktive Training. Pausen zählen nicht zur Trainingsdauer ([0023](decisions/0023-pause-workout.md)).
- **Ausdauer** ([0025](decisions/0025-cardio-and-calories.md)): Cardio-Übungen (`category = cardio`) loggen Einträge mit Dauer, Distanz, Stufe, kcal vom Gerät und Puls. Vorbefüllt werden die Dauer aus dem Plan-Ziel (sonst vom letzten Mal), Distanz und Stufe vom letzten Mal, nie kcal und Puls. Einträge zählen für den Fortschritt, aber nicht als Sätze, Volumen, Muskelgruppen oder Rekorde. Ein Training ohne Plan hat eine Aktivität; beim Abschliessen wird die aktive Dauer zur Dauer des Eintrags.
- **Kalorien** ([0025](decisions/0025-cardio-and-calories.md)): MET × Körpergewicht × Stunden. Ein Cardio-Eintrag zählt mit den kcal des Geräts, sonst mit dem MET der Aktivität (bei Gehen, Laufen, Velo nach Tempo); dazu bei Kraftsätzen die übrige aktive Zeit mit 3,5 MET. Körpergewicht = Wert des Trainings, sonst die Einstellung; fehlt es und braucht ein Teil eine Schätzung, gibt es keine Kalorien (keine Teilsummen). Geschätzte Werte mit «≈».
- **Rekord:** Ein Satz ist ein PR, wenn sein geschätztes 1RM (Epley: kg × (1 + reps / 30)) über allen bisherigen abgehakten Sätzen dieser Übung liegt (abgeschlossene Sessions und frühere Sätze der laufenden). Ohne Basis und bei Gleichstand kein PR. Wird zur Laufzeit berechnet, nicht gespeichert.
- **Beenden/Abschliessen:** siehe [0011](decisions/0011-workout-flow.md). «Beenden und speichern» → `finished`, «Training verwerfen» → `aborted` (nicht im Verlauf).
- **Einheiten:** intern kg, Umrechnung in lb nur für die Anzeige (auf 0,1 gerundet; eingegebene lb bleiben exakt erhalten). Schritt pro Übung wählbar, getrennt für kg (0,25–10) und lb (0,5–10), Standard 2,5 ([0022](decisions/0022-weight-step.md)). Distanzen intern in m, angezeigt in km oder mi (eigene Einstellung, [0025](decisions/0025-cardio-and-calories.md)).
- **Zeiterfassung:**
  - Training: `startedAt` beim Start, `finishedAt` bei «Training abschliessen». Dauer = `finishedAt` − `startedAt` − Pausen (`workout_pause`, je `pausedAt` bis `resumedAt`).
  - Übung: Jedes Mal, wenn eine Übung zur aktuellen Seite wird, beginnt ein Intervall (`enteredAt`); beim Wegwischen, Pausieren oder Abschliessen wird es geschlossen (`leftAt`). Zeit pro Übung = Summe der Intervalle.
  - Intervalle unter ca. 3 Sekunden werden nicht gespeichert.
  - Wird die App beendet, schliesst sie offene Intervalle beim nächsten Start mit dem Zeitpunkt des letzten abgehakten Satzes.
  - Satz: `completedAt` beim Abhaken.
  - Alle Zeiten als UTC speichern, in Lokalzeit anzeigen; Dauern immer aus Zeitstempeln berechnen, nie hochzählen.

## 8. Screens

### Pläne (`/plans`)
- Abschnitt «Heute» nur, wenn ein Plan für heute geplant ist. Heutige Plan-Karte sieht aus wie alle anderen.
- Plan-Karte: Name, Anzahl Übungen, Wochentage als Chips, rechts Pfeil-Button (44 px). Karte und Pfeil öffnen den Plan; gestartet wird im Plan-Detail. Pfeil beim heutigen Plan in `primary`, sonst `secondary`.
- Kein Primary-Button unten. «Neuer Plan» und «Ausdauer starten» als Secondary-Buttons in der Liste (im Leer-Zustand untereinander).
- **Ausdauer starten** ([0025](decisions/0025-cardio-and-calories.md)): Sheet mit allen Cardio-Aktivitäten (zuletzt verwendete zuerst, dann A–Z); ein Tap startet ein Training ohne Plan.
- Bottom-Navigation: Pläne, Verlauf, Einstellungen. Ein laufendes Training ist ein Vollbild ohne Navigation und wird über den Plan gestartet (kein Training-Tab).
- Ein pausiertes Training steht auf den Tab-Screens als Leiste über der Navigation (Planname bzw. Aktivität, «Pausiert · 23:14»); ein Tap öffnet es ([0023](decisions/0023-pause-workout.md)). Ebenso ein laufendes Training, das man über den Übungsverlauf verlassen hat («Läuft · 23:14», die Zeit läuft mit, [0028](decisions/0028-prefill-per-plan-and-exercise-history.md)).

### Plan-Detail, Plan bearbeiten, Plan erstellen (`/plans/:id`, `/plans/:id/edit`, `/plans/new`)
- **Plan-Detail ist eine Ansicht** ([0010](decisions/0010-plan-detail-and-editor.md)): Wochentage und Reihenfolge nur angezeigt, Chevron klappt die Ziele auf; «Bearbeiten» oben rechts, «Training starten» als Primary.
- **Bearbeiten/Erstellen:** Ziele pro Übung (Sätze, Wdh. min/max, Pause) im aufgeklappten Eintrag; «Plan löschen» im Drei-Punkte-Menü mit Bestätigung (Soft Delete). «Plan duplizieren» im selben Menü öffnet «Neuer Plan» mit «Name (Kopie)», Wochentagen, Übungen und Zielen des gespeicherten Plans; gespeichert wird erst mit «Plan speichern».
- **Notizen:** Ein Notiz-Symbol neben den Zielen markiert Übungen mit Notiz (Text oder Bilder; Detail und Editor). Im Detail zeigt der aufgeklappte Eintrag die Notiz mit ihren Bildern oder «Notiz hinzufügen»; bearbeitet wird im selben Sheet wie im Training ([0019](decisions/0019-exercise-notes.md), [0021](decisions/0021-note-images.md)).
- **Gewichtsschritt:** Im Detail zeigt der aufgeklappte Eintrag «Gewichtsschritt 2,5 kg»; ein Tap öffnet dasselbe Sheet wie im Training. Der Editor zeigt ihn nicht ([0022](decisions/0022-weight-step.md)).
- **Übungsverlauf:** Hat eine Kraftübung schon Trainings, zeigt der aufgeklappte Eintrag im Detail «Verlauf ansehen»; er öffnet den Übungsverlauf mit diesem Plan ([0028](decisions/0028-prefill-per-plan-and-exercise-history.md)).
- **Ausdauer** ([0025](decisions/0025-cardio-and-calories.md)): Cardio-Übungen zeigen «10 Min.» bzw. «2 × 10 Min.» oder «Ohne Ziel»; der Editor hat dafür Dauer und Einträge statt Sätze, Wdh. und Pause; im Detail keine Pause und kein Gewichtsschritt.
- Planname, «Wochentage (optional)» als 7 Chips, Übungsliste mit Drag-Handle, Name, «3 × 8–10», Menü.
- «Plan erstellen» = gleicher Screen wie Bearbeiten, Titel «Neuer Plan», Empty State; «Plan speichern» deaktiviert, solange Name oder Übungen fehlen.
- Kein Abbrechen-Button, verlassen über den Zurück-Pfeil.
- **Unsaved Changes Guard:** Bei ungespeicherten Änderungen Dialog «Änderungen verwerfen?» mit «Verwerfen» (destructive) und «Weiter bearbeiten». Umsetzung als `CanDeactivateFn`; greift auch beim Android-Zurück-Button (`App`-Listener `backButton`, Navigation über den Router). Rückgängig gemachte Änderungen zählen nicht als dirty.

### Übungen hinzufügen (`/plans/new/add-exercises`, `/plans/:id/edit/add-exercises`)
- Vollbild mit X, Suchfeld (tolerant bei Umlauten und Gross-/Kleinschreibung, mit Löschen-X; findet auch Muskel- und Gerätewörter wie «Brust Kurzhantel», «bizeps», «kh»), Filter: Muskelgruppe (Brust, Rücken, Schultern, Beine, Po, Arme, Core) und Equipment (Langhantel, Kurzhantel, Kabel, Maschine, Körpergewicht). Innerhalb einer Gruppe ODER, zwischen Gruppen UND. Push/Pull steckt in den Daten, der Picker bietet es nicht an.
- **Kopf bleibt stehen, nur die Liste scrollt** ([0024](decisions/0024-exercise-picker-filters.md)): eine Zeile Muskel-Chips (ein Tap filtert) mit «Ausdauer» am Ende für Cardio-Übungen ([0025](decisions/0025-cardio-and-calories.md); Muskeln zeigen nur Kraftübungen), darunter der Chip «Alle Geräte ▾» mit Dropdown direkt darunter und rechts, sobald ein Filter aktiv ist, «✕ Filter löschen». Die Trefferzahl steht als Überschrift über den Ergebnissen; im Leerzustand «Filter zurücksetzen».
- «Zuletzt verwendet» (3 Übungen aus `session_exercise`), dann alphabetische Liste mit Vorschaubild, Muskelgruppe (bei Cardio «Ausdauer») und Equipment; ohne Bild das Icon der Aktivität bzw. eine Hantel.
- Mehrfachauswahl, Primary-Button «3 Übungen hinzufügen». Übungen, die schon im Plan sind: gedimmt, «Im Plan», nicht auswählbar.
- Neue Übungen am Ende des Plans mit Standard 3 × 8–12, Ausdauer mit 1 × 10 Min. Schliessen mit Auswahl → Guard-Dialog.

### Training (`/workout`)
- **Eine Übung pro Seite,** horizontales Wischen per CSS Scroll-Snap (`scroll-snap-type: x mandatory`). Kopfbereich und Weiter-Button bewegen sich nicht mit.
- **Segment-Indikator oben:** ein Segment pro Übung (Session-Reihenfolge), füllt sich anteilig zu den erledigten Sätzen (inkl. Extra-Sätze), aktuelles Segment hervorgehoben, ohne Zahlen. Tippen auf ein Segment springt zur Übung (in der Pause gesperrt). Rechts daneben der Gesamtfortschritt in Prozent (erledigte Sätze aller Übungen inkl. Extra-Sätze, abgerundet: 100 % erst, wenn alles abgehakt ist).
- **Übersicht:** Pill «2 / 6» mit Listen-Icon und Chevron öffnet ein Sheet mit allen Übungen. Umsortieren per Angular CDK Drag and Drop, alle Zeilen immer verschiebbar. Status als Fortschrittsring in `primary` (voll = Haken), aktuelle Übung über Hintergrund und Rahmen markiert, kein Text. Tippen springt zur Übung.
- **Übungsmenü (drei Punkte):** «Notiz hinzufügen» bzw. «Notiz bearbeiten», «Gewichtsschritt: 2,5 kg» (Sheet mit den Schritten als Chips, [0022](decisions/0022-weight-step.md)), «Pausendauer: 1:30» (Sheet mit den Timer-Dauern als Chips und einem Stepper in 15-s-Schritten, wird auch im Plan gespeichert, [0026](decisions/0026-rest-per-exercise.md)), «Verlauf ansehen» (nur Kraftübungen mit Trainings; öffnet den Übungsverlauf mit dem Plan des Trainings, «Zurück» führt ins laufende Training, [0028](decisions/0028-prefill-per-plan-and-exercise-history.md)), «1 nach hinten verschieben», «Ans Ende verschieben».
- **Notiz:** Hat die Übung eine Notiz, steht sie als Karte (höchstens 3 Zeilen, darunter die Bilder als Vorschau) unter der Zielzeile; ein Tap auf den Text öffnet ein Sheet mit Textfeld, Bildern («Bilder auswählen», auf Handys auch «Foto aufnehmen») und «Fertig». Der Text wird beim Schliessen gespeichert, eine geleerte Notiz wird gelöscht ([0019](decisions/0019-exercise-notes.md)). Bilder werden sofort gespeichert; ein Tap auf ein Bild öffnet den Bildbetrachter (Vollbild, wischen), aus dem Sheet heraus auch mit «Bild löschen» ([0021](decisions/0021-note-images.md)).
- **Satz-Zeile** (80 px): Nummer, Vorwert, Stepper für kg und Wdh., Haken. Werte lassen sich auch durch waagrechtes Ziehen über den Stepper ändern: ein Lineal über den ganzen Bildschirm zeigt jeden Schritt, am Bildschirmrand scrollt es weiter ([0018](decisions/0018-value-scrubber.md)). Zustände: offen, erledigt, Rekord, Menü offen. Kein «aktiv»-Zustand.
- **Satz-Kontextmenü:** Long-Press (ca. 500 ms, mit Haptik), Rechtsklick (Web) oder Tippen auf die Satznummer, öffnet unter der Zeile; «Satz duplizieren», «Satz löschen». Kein Swipe-to-Delete.
- **«+ Satz»** unter den Sätzen; Extra-Sätze mit Label «Extra».
- **Ausdauer im Plan** ([0025](decisions/0025-cardio-and-calories.md)): Badge «Ausdauer», Zielzeile «1 Eintrag · Ziel 10 Min.», Cardio-Zeilen (Nummer, Dauer m:ss, Distanz, Haken; darunter Stufe, kcal, Puls je nach Aktivität), «+ Eintrag». Kein Gewichtsschritt im Menü, kein Timer-Autostart.
- **Ausdauer ohne Plan** ([0025](decisions/0025-cardio-and-calories.md)): Kopf mit Aktivität, Pause und Trainingsuhr; darunter eine grosse Uhr, das Tempo (min/km, km/h, /500 m, /100 m) und die Felder Distanz, Stufe, kcal, Puls. Keine Pill, keine Segmente, kein Timer. Pausiert bleiben die Felder bearbeitbar, «Zu den Plänen» erscheint. Primary immer «Training abschliessen».
- **Timer:** neutraler Timer als feste Leiste über dem Weiter-Button (kein Sheet). Bereit: Standarddauer + Chevron + Play. Läuft: Restzeit, Fortschrittslinie, −15 / +15, Stopp. Letzte 10 s in `warning`. Tippen auf die Zeit öffnet ein Popover mit 0:30, 1:00, 1:30, 2:00, 3:00 (wird auch im Plan gespeichert, [0026](decisions/0026-rest-per-exercise.md)). Startet automatisch nach dem Abhaken eines Satzes (abschaltbar). Speichert die Endzeit, nicht einen Zähler. Bei Ablauf: Haptik und eine lokale Benachrichtigung mit Standardton (auch im Hintergrund, [0014](decisions/0014-native-polish.md)).
- **Weiter-Button:** «Weiter zu {Übungsname}», einzeilig mit Ellipsis; bei der letzten Übung «Training abschliessen».
- **Pausieren** ([0023](decisions/0023-pause-workout.md)): runder Pause-Button links neben der Trainingsuhr. Pausiert stehen Uhr und Timer still, Sätze und Timer sind nicht bedienbar, ein Overlay zeigt «Training pausiert» mit der Zeit und «Zu den Plänen»; der Button unten wird zu «Weiter trainieren». Android-Zurück führt pausiert zu den Plänen.
- **Beenden:** Trainingsuhr rechts im Kopf, gleich wie die Übersicht-Pill: Trainingsdauer ohne Pausen (aus `startedAt` und den Pausen, h:mm:ss ab einer Stunde) mit Stopp-Symbol. Tippen öffnet den Dialog «Training beenden?» mit «Beenden und speichern», «Training verwerfen» (destructive), «Weiter trainieren». Android-Zurück öffnet denselben Dialog ([0011](decisions/0011-workout-flow.md)).
- **Belohnungen** ([0015](decisions/0015-celebrations.md)): Satz abhaken = Haken federt auf mit Funken; Rekord = Sterne und «PR»-Badge; Übung fertig = Badge mit Lob und Konfetti, das ins Fortschrittssegment fliegt (einmal pro Übung); alle Übungen erledigt = «Training abschliessen» pulsiert. Nie blockierend, ohne Ton.
- **Abschliessen** (auch «Beenden und speichern») führt zum Feier-Screen `/workout/done/:id` (Pokal, Konfetti, Kennzahlen zählen hoch: Dauer, Volumen und Sätze, Distanz und Ø Tempo, Kalorien, Rekorde; ohne Körpergewicht ein Hinweis statt Kalorien, [0025](decisions/0025-cardio-and-calories.md)) und mit «Weiter» zum Verlaufs-Detail `/history/:id`.
- «Training starten» bei laufendem Training fragt «Laufendes Training fortsetzen?» und führt zu `/workout`.
- Bildschirm bleibt an, solange `/workout` offen ist und das Training läuft (`@capacitor-community/keep-awake`).

### Verlauf (`/history`, `/history/:sessionId`, `/history/plans/:planId`)
- Drei Ansichten über ein Segmented Control: **Liste** (Standard, wie unten), **Kalender** (Monat mit Trainingstagen, Monatszahlen, Serie) und **Statistik** (Woche/Monat/Jahr mit Kennzahlen und Diagramm, Kraft, Muskelgruppen als Ring, Konstanz, Pläne). Details in [0016](decisions/0016-history-statistics.md). Kennzahlen auch für Kalorien und, sobald es Distanzen gibt, Distanz; Ausdauer ohne Plan erscheint unter «Pläne» pro Aktivität ([0025](decisions/0025-cardio-and-calories.md)).
- Wochenübersicht der laufenden Woche (Montag bis Sonntag) als einfarbiges Balkendiagramm (`chart-1`): Höhe = Trainingsdauer des Tages relativ zum längsten Tag, Tage ohne Training als niedrige graue Balken. Kopf mit Anzahl Trainings, Gesamtdauer und Differenz zur Vorwoche (positiv in `success`).
- Liste vergangener Trainings, gruppiert nach Woche («Diese Woche», «Vorwoche», danach Datumsbereich): Planname, Tag, Dauer, Anzahl Übungen; Ausdauer ohne Plan mit Aktivität, Icon und Distanz. Nur abgeschlossene, nicht gelöschte Trainings; verworfene erscheinen nie.
- Leerer Verlauf: Diagramm mit «0 Trainings» und Empty State «Noch keine Trainings».
- **Detail:** Planname, Tag und Startzeit; Kennzahlen Dauer, Kalorien, Volumen (Σ kg × Wdh. abgehakter Sätze, Körpergewicht zählt 0), Sätze, Distanz und Rekorde (je nach Training), jeweils mit Differenz zum letzten Training desselben Plans bzw. derselben Aktivität; ohne Körpergewicht ein Hinweis mit Link zu den Einstellungen; Cardio-Einträge als «25:00 · 5,2 km · 4:48 /km · Stufe 8 · 142 bpm · ≈ 310 kcal» ([0025](decisions/0025-cardio-and-calories.md)); Link «Alle Trainings mit {Plan}»; pro Übung Zeit (Summe der Intervalle), Volumen mit Differenz zum letzten Mal und die abgehakten Sätze mit Badges «Rekord» (`success`) und «Extra». Rekorde zählen gegen früher begonnene Trainings.
- **Planverlauf:** alle Trainings eines Plans mit Durchschnitten, Diagramm der letzten 12 Trainings und geschätztem 1RM pro Übung als Sparkline; erreichbar aus Detail, Statistik und Plan-Detail.
- **Übungsverlauf** (`/history/exercises/:exerciseId`, [0028](decisions/0028-prefill-per-plan-and-exercise-history.md)): eine Kraftübung über alle Pläne oder einen Plan (Chips «Alle Pläne · Push · …», nur ab zwei Plänen; Wahl im Query-Parameter `plan`). Bestes 1RM, Höchstgewicht und Trainings, Diagramm der letzten 12 Trainings (1RM, Gewicht, Volumen; ohne Gewicht Wdh. und Sätze), bei allen Plänen die Karte «Nach Plan» mit dem letzten Training pro Plan, dann alle Trainings mit ihren Sätzen. Erreichbar über die Übung im Detail, die Kraft-Listen in Statistik und Planverlauf, das Plan-Detail und das Übungsmenü im Training. «Zurück» aus einem Training, das hier oder im Planverlauf geöffnet wurde, führt dorthin zurück.
- **Löschen** über das Drei-Punkte-Menü im Detail mit Bestätigung (Soft Delete); gelöschte Trainings zählen nicht mehr für Vorbefüllung und Rekorde ([0012](decisions/0012-history.md)).

### Einstellungen (`/settings`)
- Letzter Tab der Bottom-Navigation (Zahnrad).
- Theme (Automatisch/Hell/Dunkel), Einheiten (Gewicht kg/lb, Distanz km/mi), Sprache (Deutsch/English, bis zur Wahl die Gerätesprache), Körpergewicht (optional, für die Kalorien, [0025](decisions/0025-cardio-and-calories.md)), Timer-Autostart, JSON-Export/Import als Backup (inkl. Notiz-Bilder als Base64, [0021](decisions/0021-note-images.md)), «Neuigkeiten», Version.
- Gespeichert mit `@capacitor/preferences`, wirksam sofort ([0013](decisions/0013-settings-units-swipe-backup.md)).
- **Import** nach Prüfung der Datei und einer Vorschau (Datum, Anzahl Pläne, Trainings, Notizen, Fotos): **zusammenführen** (Standard, die neuere Änderung pro Zeile gewinnt) oder **alles ersetzen**; danach 10 s «Rückgängig» ([0027](decisions/0027-plan-sharing-and-backup-merge.md)). Nur ein vollständiges Backup kann ersetzen.
- **Exportieren** mit Auswahl (Einstellungen und Teilen-Icon im Plan-Detail): alle oder einzelne Pläne, dazu Trainings, Notizen, Fotos, Gewichtsschritte; als Code zum Kopieren oder als Datei (Browser: Download, App: System-Menü). Ohne Verlauf ist es eine Vorlage, die beim Import als Kopie dazukommt, ohne etwas zu überschreiben; mit Verlauf ein Backup zum Zusammenführen ([0027](decisions/0027-plan-sharing-and-backup-merge.md)).

### Neuigkeiten (Popup und `/settings/whats-new`)
- Nach einem Update erscheint einmal ein Popup «Neu in Grynd {{version}}» mit den Neuerungen seit der zuletzt gesehenen Version (auch übersprungene), nur auf den Tab-Screens, nie im Training. Neuinstallationen sehen es nicht ([0020](decisions/0020-whats-new.md)).
- Die Texte schreibt man von Hand, für alle verständlich, in Deutsch und Englisch; nur was Nutzer merken. In den Einstellungen listet «Neuigkeiten» alle Versionen.

## 9. UI-Regeln

- Maximal ein Primary-Button pro Screen, fixiert unten über die volle Breite, oberhalb von Safe Area bzw. Navigation. Ausnahme: Pläne-Screen ohne Button unten.
- Safe Areas: `viewport-fit=cover` und `env(safe-area-inset-*)`.
- Badges ohne Icons.

## 10. Umsetzungsreihenfolge

Jeder Meilenstein wird in kleinen Schritten umgesetzt, jeweils mit Plan Mode, eigenem Branch und Tests.

1. **Setup:** Angular (ohne SSR), Tailwind v4, Spartan UI, Capacitor mit `appId`, ESLint/Prettier, Vitest, Transloco, `ThemeService`, Tokens aus Figma als `tokens.css`, Safe Areas, GitHub Actions (Lint, Test, Build).
2. **Datenschicht:** SQLite inkl. `jeep-sqlite` für den Browser, Migrationen, Repositories, UUIDv7, Import-Skript für den Übungskatalog (free-exercise-db → gebündeltes JSON mit `muscleGroup`-Ableitung und deutschen Namen).
3. **Basis-Komponenten:** Spartan-Komponenten ins Projekt holen, eigene Komponenten nach Figma (Set Row, Progress Ring, Timer Bar, Bottom Navigation, Plan-Karte).
4. **Pläne:** Liste mit «Heute», Detail/Bearbeiten/Erstellen, Übungen hinzufügen, Unsaved Changes Guard.
5. **Training:** Session-Erstellung, Pager, Satz-Zeilen, Vorbefüllung, Extra-Sätze, Kontextmenü, Übersicht mit Umsortieren, Timer, Abschliessen, Fortsetzen nach Neustart, Zeitintervalle.
6. **Verlauf:** Liste, Detail, Wochenübersicht.
7. **Einstellungen:** Theme, Einheiten, Sprache, Timer-Autostart, Export/Import.
8. **Native Feinschliff:** Haptik, Benachrichtigungen, Keep-Awake, Statusleiste, Splash, App-Icons, Cloud-Builds für iOS, TestFlight und interner Test bei Google Play.

## 11. Offene Punkte

- Finale Schrift (Inter als Platzhalter).
- Name «Grynd»: Verfügbarkeit in den Stores, Domain und Marke prüfen.
- Apple Developer Program und Google Play Console anlegen; danach Signatur, TestFlight und interner Test (Roadmap 8.5b, [release.md](release.md)).
- Datenschutzerklärung unter einer öffentlichen URL bereitstellen (beide Stores verlangen eine); Entwurf in [store/privacy.md](store/privacy.md).

Entschieden und daher hier gestrichen: Rekord-Definition (Epley-1RM, [0011](decisions/0011-workout-flow.md), [0012](decisions/0012-history.md)).
