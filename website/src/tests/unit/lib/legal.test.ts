import { describe, expect, it } from "vitest";

import { legalLayout, linkMails, prepareLegal } from "@/lib/legal";

const HTML =
  '<h1 id="x">Impressum</h1><p>Vorweg</p>' +
  '<h2 id="1-verantwortlicher">1. Verantwortlicher</h2><p>A</p>' +
  '<h2 id="ohne"><strong>Ohne</strong> Nummer</h2><p>B</p><p>Stand: 6. November 2026</p><p><br /></p>';

describe("prepareLegal", () => {
  it("drops a leading h1, cuts at every h2, splits off the number and moves the Stand line", () => {
    const { introHtml, sections, stand } = prepareLegal(HTML);
    expect(introHtml).toBe("<p>Vorweg</p>");
    expect(stand).toBe("Stand: 6. November 2026");
    expect(sections).toEqual([
      { html: "<p>A</p>", id: "1-verantwortlicher", number: "1", titleHtml: "Verantwortlicher" },
      {
        html: "<p>B</p>",
        id: "ohne",
        number: undefined,
        titleHtml: "<strong>Ohne</strong> Nummer",
      },
    ]);
  });

  it("treats a text that opens with an h2 as a section, not as the intro", () => {
    const { introHtml, sections } = prepareLegal('<h2 id="a">1. A</h2><p>x</p>');
    expect(introHtml).toBe("");
    expect(sections.map(({ number }) => number)).toEqual(["1"]);
  });

  it("keeps everything when there is no h2 and no closing Stand line", () => {
    const html = "<p>Stand: 1. Januar</p><p>Danach</p>";
    expect(prepareLegal(html)).toEqual({ introHtml: html, sections: [], stand: undefined });
  });
});

describe("linkMails", () => {
  it("links a bare address and leaves an existing link and attributes alone", () => {
    expect(linkMails("<p>Mail: a.b@example.org.</p>")).toBe(
      '<p>Mail: <a href="mailto:a.b@example.org">a.b@example.org</a>.</p>',
    );
    const linked = '<a href="mailto:a@example.org">a@example.org</a><img alt="a@example.org">';
    expect(linkMails(linked)).toBe(linked);
  });
});

describe("legalLayout", () => {
  const h2 = (id: string, title: string) => `<h2 id="${id}">${title}</h2><p>x</p>`;
  const html = [
    h2("1-a", "1. A"),
    h2("2-das-wichtigste-in-kuerze", "2. Das Wichtigste in Kürze"),
    h2("3-matomo", "3. Matomo"),
    h2("4-deine-rechte", "4. Deine Rechte"),
  ].join("");

  it("finds the card, the Matomo and rights sections and draws contents from four h2 on", () => {
    const { matomo, rights, short, toc } = legalLayout(true, html);
    expect([short?.number, matomo?.number, rights?.number, toc]).toEqual(["2", "3", "4", true]);
  });

  it("has none of it on the imprint, and no card for another point 2 or contents for three h2", () => {
    expect(legalLayout(false, html)).toMatchObject({ short: undefined, toc: false });
    const other = legalLayout(true, h2("1-a", "1. A") + h2("2-b", "2. B") + h2("3-c", "3. C"));
    // Without a Matomo section the page puts the switch at its end.
    expect(other).toMatchObject({ matomo: undefined, short: undefined, toc: false });
  });

  it("leaves a Stand paragraph with a break or a link where it is", () => {
    const tail = "<p>Stand: 1. Januar<br />Verantwortlich: X</p>";
    expect(prepareLegal(tail)).toMatchObject({ introHtml: tail, stand: undefined });
  });
});
