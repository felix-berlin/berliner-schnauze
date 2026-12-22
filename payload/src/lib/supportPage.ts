/**
 * The texts of /unterstuetzen as SPEC „Unterstützen v1“ words them (docs/design/unterstuetzen-v1). Default of the global's
 * fields and fallback of the site for an empty field. Pure module: the site imports it as `payload-app/support-page`.
 */
export const SUPPORT_TEXTS = {
  seoTitle: "Berliner Schnauze unterstützen",
  seoDescription:
    "Berliner Schnauze ist kostenlos. Wenn dir das Wörterbuch gefällt, kannst du es mit PayPal, GitHub Sponsors, Ko-fi, Buy me a coffee oder Krypto unterstützen.",
  title: "Haste ma ’nen Euro?",
  intro:
    "Berliner Schnauze ist kostenlos und bleibt es, ohne Paywall und ohne Anmeldung. Ich baue das Wörterbuch allein, nach Feierabend. Wenn es dir gefällt, kannst du hier etwas zurückgeben.",
  amountsLegend: "Was darf’s sein?",
  otherAmountLabel: "Anderer Betrag",
  platformsIntro: "Oder über eine dieser Plattformen",
  cryptoLinkLead: "Lieber mit Krypto?",
  cryptoLinkText: "Zu den Adressen",
  imageCaption: "Ohne Musikanten, aber mit Hut.",
  imageAlt:
    "Gezeichneter Leierkasten auf Kopfsteinpflaster, davor ein umgedrehter Hut mit ein paar Münzen",
  backgroundHeading: "Was dahintersteckt",
  backgroundSubline:
    "Meine Zeit schenke ich dem Projekt gern. Die laufenden Kosten zahle ich bisher aus eigener Tasche.",
  hoursLabel: "Zeit am Code",
  // {seit}: „ seit Oktober 2022“, or nothing without a start date.
  hoursNote: "Gemessen mit Wakapi{seit}, live. Die Recherche zu den Wörtern ist nicht mitgezählt.",
  // {start}: the project start with day, month and year; {monate}: the started months since then.
  costsLabel: "Kosten seit dem Start am {start}",
  costsNote: "Hochgerechnet: {monate} Monate mal die heutigen Kosten.",
  bonThanks: "Danke, kiek ma wieder rin!",
  cryptoHeading: "Mit Krypto",
  cryptoSubline:
    "Adresse kopieren und im eigenen Wallet einfügen. Die Leerzeichen sind nur zum Lesen, kopiert wird ohne.",
  cryptoWarning:
    "Nimm bitte das Netz, das bei der Adresse steht. Sonst kommt dein Geld womöglich nicht an.",
  helpHeading: "Ohne Geld helfen",
  helpSubline: "Ein Wort oder ein Link hilft genauso.",
  suggestTitle: "Wort vorschlagen",
  suggestText: "Fehlt ein Wort? Jeder Vorschlag macht das Wörterbuch besser.",
  reportTitle: "Fehler melden",
  reportText: "Direkt auf der Wortseite oder auf GitHub.",
  shareTitle: "Seite weitersagen",
  shareText: "Schick einen Link an Leute, die Berlin mögen.",
  starTitle: "Stern auf GitHub geben",
  starText: "Damit mehr Leute das Projekt finden.",
  faqHeading: "Gut zu wissen",
  closing: "Danke fürs Vorbeischauen, ob mit Euro oder ohne.",
} as const;

export type SupportTextKey = keyof typeof SUPPORT_TEXTS;

export const SUPPORT_AMOUNTS = [
  { name: "’ne Schrippe", amount: 1, preselected: false },
  { name: "’ne Molle", amount: 4, preselected: true },
  { name: "’n Monat Server", amount: 20, preselected: false },
];

// TODO(spenden): The four answers are proposals and not yet verified, especially the donation receipt and "Was erfährst du über mich?" (DECISIONS 4).
export const SUPPORT_FAQS = [
  {
    question: "Wofür nutzt du das Geld?",
    answer:
      "Zuerst für die laufenden Kosten. Was übrig bleibt, fließt ins Wörterbuch, zum Beispiel in neue Funktionen.",
  },
  {
    question: "Bekomme ich eine Spendenquittung?",
    answer:
      "Nein. Berliner Schnauze ist ein privates Projekt und kein gemeinnütziger Verein. Deshalb kann ich keine Spendenbescheinigung ausstellen.",
  },
  {
    question: "Wie beende ich eine monatliche Unterstützung?",
    answer:
      "Direkt auf der Plattform, über die du unterstützt, zum Beispiel in deinem GitHub- oder Ko-fi-Konto. Ich selbst kann das nicht für dich beenden.",
  },
  {
    question: "Was erfährst du über mich?",
    answer:
      "Nur das, was die jeweilige Plattform an mich weitergibt. Bei Krypto sehe ich nur die Adresse, von der die Zahlung kommt.",
  },
];

/** The date of the first commit: default of `projectStart`, and what the site uses while the field is empty. */
export const PROJECT_START = "2022-01-22";
