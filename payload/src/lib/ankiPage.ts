/**
 * The texts of /anki as SPEC „Anki v1“ words them (docs/design/anki-v1). Default of the global's fields and fallback of
 * the site for an empty field. Pure module: the site imports it as `payload-app/anki-page`.
 * Placeholders: {liteWords}, {totalWords}, {missingWords}, {price}. [Words in brackets] become a link, the target is
 * fixed in the page. A text with {price} has a `…NoPrice` twin for the time Polar gives no price.
 */
export const ANKI_TEXTS = {
  seoTitle: "Berlinerisch lernen mit Anki-Karteikarten | Berliner Schnauze",
  seoDescription:
    "Berliner Dialekt lernen mit Anki: Lite mit {liteWords} Wörtern kostenlos laden oder alle {totalWords} Wörter für einmalig {price}. Mit Übersetzung und Beispielen.",
  seoDescriptionNoPrice:
    "Berliner Dialekt lernen mit Anki: Lite mit {liteWords} Wörtern kostenlos laden oder alle {totalWords} Wörter kaufen. Mit Übersetzung und Beispielen.",
  title: "Berlinerisch lernen, Karte für Karte",
  intro:
    "Berliner Dialekt als Karteikarten für [Anki], mit Übersetzung und oft mit Beispielsatz. Jeden Tag ’n paar Minuten, und bald quatschst du wie ’n Ur-Berliner.",
  heroNote: "Die Lite hat {liteWords} Wörter, die Full alle {totalWords} für einmalig {price}.",
  heroNoteNoPrice: "Die Lite hat {liteWords} Wörter, die Full alle {totalWords}.",
  plansHeading: "Erst mal reinschnuppern oder gleich dit volle Programm?",
  liteNote: "ohne Anmeldung",
  fullNote: "einmal zahlen, kein Abo",
  fullFineprint: "Du zahlst sicher über Polar und lädst das Deck danach dort herunter.",
  upgradeLead: "Die Lite steckt in der Full schon drin.",
  upgradeText:
    "Du kannst also klein anfangen. Importierst du später die Full, behält Anki deinen Lernstand und ergänzt die {missingWords} Wörter, die noch fehlen.",
  supportNote:
    "Dein Kauf hilft, den Server und neue Wörter zu bezahlen. Was das Projekt kostet, steht auf der [Unterstützen-Seite].",
  dialectHeading: "Berliner Dialekt lernen, ooch inner U-Bahn",
  dialectText:
    "Vorne steht das Berliner Wort, hinten die Bedeutung auf Hochdeutsch. Wo es passt, stehen auch der Artikel, bis zu zwei Beispielsätze und andere Wörter für dieselbe Sache dabei.",
  sourceText:
    "Die Karten kommen aus dem [Berliner Wörterbuch]. Jede hat einen Link zur Wortseite, dort findest du oft mehr zu Herkunft und Aussprache.",
  audienceHeading: "Für wen ist das was?",
  browseText:
    "Erst mal nur stöbern? Dann schau in die [Themen] oder spiel eine Runde [Berliner oder nich?]",
  imageCaption: "Früher Kasten, heute App.",
  imageAlt:
    "Gezeichneter Karteikasten auf einer Bahnbank, eine orange Karte schaut heraus, daneben eine Stulle und eine Thermoskanne",
  ankiHeading: "Wat is’n eigentlich Anki?",
  ankiText:
    "Anki ist eine Karteikarten-App. Sie merkt sich, was du schon kannst, und zeigt dir jede Karte kurz bevor du sie vergessen würdest.",
  repetitionText:
    "Was sitzt, siehst du immer seltener. Was nicht sitzt, kommt bald wieder. Das Prinzip heißt verteilte Wiederholung, auf Englisch Spaced Repetition.",
  paceText:
    "Zehn neue Wörter am Tag sind ein guter Anfang. Damit hast du die Lite nach rund zwei Monaten einmal durch.",
  startHeading: "So legste los",
  getAnkiTitle: "Anki holen",
  loadDeckTitle: "Deck laden",
  loadDeckText: "Am besten zuerst die Lite. Du bekommst eine Datei mit der Endung .apkg.",
  openFileTitle: "Datei öffnen",
  openFileText:
    "Am Rechner doppelklicken, am Handy mit der Anki-App öffnen. Danach steht „Berliner Schnauze“ in deiner Deckliste. Falls nicht: in Anki „Datei“ und dann „Importieren“ wählen.",
  syncNote:
    "Lernst du auf mehreren Geräten? Mit einem AnkiWeb-Konto bleibt dein Lernstand überall gleich.",
  faqHeading: "Noch Fragen, wa?",
  calloutText:
    "{totalWords} Wörter Berliner Schnauze für {price}. Weniger als ’ne Currywurst mit Pommes, und neue Wörter kriegste ohne Aufpreis nachjeliefert.",
  calloutTextNoPrice:
    "{totalWords} Wörter Berliner Schnauze. Weniger als ’ne Currywurst mit Pommes, und neue Wörter kriegste ohne Aufpreis nachjeliefert.",
} as const;

export type AnkiTextKey = keyof typeof ANKI_TEXTS;

export const ANKI_AUDIENCES = [
  {
    who: "Neu in Berlin",
    text: "Du verstehst, was sie beim Bäcker, auf dem Amt und in der Kneipe sagen.",
  },
  {
    who: "Mit Berliner Verwandtschaft",
    text: "Du frischst die Wörter auf, die du von Oma und Opa kennst.",
  },
  {
    who: "Deutsch als Fremdsprache",
    text: "Du kannst schon gut Deutsch und willst auch den Dialekt verstehen.",
  },
];

export const ANKI_LITE_FEATURES = [
  { text: "{liteWords} Wörter, quer durch alle Buchstaben" },
  { text: "Genug, um zu merken, ob dir das Lernen liegt" },
];

export const ANKI_FULL_FEATURES = [
  { text: "Alle {totalWords} Wörter aus dem Wörterbuch" },
  { text: "Neue Wörter kommen gratis dazu" },
  { text: "Nur für dich, weitergeben ist nicht erlaubt" },
];

export const ANKI_FAQS = [
  {
    question: "Brauch ich Anki dafür?",
    answer:
      "Ja. Anki ist die App, in der du das Deck lernst. Für Windows, macOS, Linux und Android ist sie kostenlos, für iPhone und iPad gibt’s AnkiMobile als Kauf-App. Im Browser kannst du mit AnkiWeb weiterlernen.",
  },
  {
    question: "Verliere ich meinen Fortschritt, wenn ich von Lite auf Full wechsle?",
    answer:
      "Nee. Du importierst die Full einfach dazu und musst nichts löschen. Karten, die du schon hast, behalten ihren Lernstand. Es kommen nur die fehlenden dazu.",
  },
  {
    question: "Wie lange brauche ich für alle Wörter?",
    answer:
      "Das hängt davon ab, wie viele neue Karten du dir am Tag vornimmst. Mit zehn am Tag bist du mit der Lite nach rund zwei Monaten einmal durch. Für die Full brauchst du mit zwanzig am Tag etwa zehn Monate. Dazu kommen die Wiederholungen.",
  },
  {
    question: "Welche Wörter sind in der Lite?",
    answer:
      "Rund 10 % des Wortschatzes, gleichmäßig über alle Buchstaben verteilt. So kriegst du einen ehrlichen Eindruck vom ganzen Deck.",
  },
  {
    question: "Wie bezahle ich die Full?",
    answer:
      "Der Kauf läuft über Polar. Nach dem Klick auf „Full-Deck kaufen“ wirst du dorthin weitergeleitet und bekommst das Deck nach der Zahlung zum Download.",
  },
  {
    question: "Kriege ich neue Wörter, wenn das Wörterbuch wächst?",
    answer:
      "Na klar, die Updates sind im Kauf mit drin. Ruf den Download-Link aus deiner Kauf-Mail nochmal auf, lade die aktuelle Datei und importier sie in Anki. Dein Lernstand bleibt.",
  },
  {
    question: "Darf ich die Full an Freunde weitergeben?",
    answer: "Leider nein, die Full ist nur für dich. Die Lite darfste dagegen gerne teilen.",
  },
];
