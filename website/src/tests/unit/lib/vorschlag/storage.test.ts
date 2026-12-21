import { emptyForm } from "@lib/vorschlag/form.ts";
import {
  clearDraft,
  decideStart,
  forgetProfile,
  loadDraft,
  loadProfile,
  saveDraft,
  saveProfile,
} from "@lib/vorschlag/storage.ts";
// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";

const draft = { ...emptyForm(), meaning: "Bedeutung", word: "Beispielwort" };

beforeEach(() => {
  sessionStorage.clear();
  localStorage.clear();
});

describe("draft", () => {
  it("saves, loads and clears", () => {
    saveDraft(draft);
    expect(loadDraft()?.word).toBe("Beispielwort");
    clearDraft();
    expect(loadDraft()).toBeNull();
  });

  it("does not keep an empty form", () => {
    saveDraft(draft);
    saveDraft(emptyForm());
    expect(loadDraft()).toBeNull();
  });

  it("never holds name or e-mail, and lives in sessionStorage only", () => {
    saveDraft(draft);
    expect(localStorage.length).toBe(0);
    expect(JSON.stringify(Object.entries(sessionStorage))).not.toMatch(/email|userName|userMail/i);
  });
});

describe("decideStart", () => {
  it("loads the draft without a prefill and for the same word", () => {
    expect(decideStart("", draft).bar).toBe("draft");
    expect(decideStart(" BEISPIELWORT", draft).form).toBe(draft);
  });
  it("starts clean for another word and offers the draft", () => {
    const start = decideStart("Neues", draft);
    expect(start.bar).toBe("other");
    expect(start.form.word).toBe("Neues");
    expect(start.draft).toBe(draft);
  });
  it("starts clean without a draft", () => {
    expect(decideStart("Neues", null)).toMatchObject({ bar: "none", form: { word: "Neues" } });
  });
});

describe("remembered profile", () => {
  it("remembers in localStorage and forgets", () => {
    saveProfile({ email: "a@example.org", name: "Platzhalter" });
    expect(loadProfile()).toEqual({ email: "a@example.org", name: "Platzhalter" });
    expect(sessionStorage.length).toBe(0);
    forgetProfile();
    expect(loadProfile()).toBeNull();
  });
});
