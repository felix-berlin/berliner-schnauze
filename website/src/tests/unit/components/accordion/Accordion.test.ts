import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  BaseAccordion,
} from "@components/accordion";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";

const components = { AccordionContent, AccordionItem, AccordionTrigger, BaseAccordion };

function mountAccordion(template: string) {
  return mount({ components, template });
}

describe("Accordion (native <details>)", () => {
  it("renders details/summary with content", () => {
    const wrapper = mountAccordion(`
      <BaseAccordion>
        <AccordionItem>
          <AccordionTrigger>Frage</AccordionTrigger>
          <AccordionContent>Antwort</AccordionContent>
        </AccordionItem>
      </BaseAccordion>
    `);
    expect(wrapper.classes()).toContain("c-accordion");
    const details = wrapper.find("details");
    expect(details.find("summary").text()).toBe("Frage");
    // Slotted content sits in a data-slot wrapper (outside the accordion's style scope).
    expect(details.find("summary + [data-slot]").text()).toBe("Antwort");
    expect(details.attributes("open")).toBeUndefined();
  });

  it("passes name (exclusive group) and open through to <details>", () => {
    const wrapper = mountAccordion(`
      <BaseAccordion>
        <AccordionItem name="faq" open><AccordionTrigger>a</AccordionTrigger></AccordionItem>
        <AccordionItem name="faq"><AccordionTrigger>b</AccordionTrigger></AccordionItem>
      </BaseAccordion>
    `);
    const [first, second] = wrapper.findAll("details");
    expect(first?.attributes("name")).toBe("faq");
    expect(second?.attributes("name")).toBe("faq");
    expect(first?.element.open).toBe(true);
    expect(second?.element.open).toBe(false);
  });

  it("wraps the label in a heading when level is set", () => {
    const wrapper = mount(AccordionTrigger, { props: { level: 3 }, slots: { default: "Frage" } });
    expect(wrapper.find("h3").text()).toBe("Frage");
  });

  it("uses a span label and the default chevron without level", () => {
    const wrapper = mount(AccordionTrigger, { slots: { default: "Frage" } });
    expect(wrapper.find("summary > span > [data-slot]").text()).toBe("Frage");
    expect(wrapper.find("[aria-hidden='true'][data-slot]").exists()).toBe(true);
  });

  it("replaces the icon via the icon slot", () => {
    const wrapper = mount(AccordionTrigger, {
      slots: { default: "Frage", icon: '<i data-test="icon" />' },
    });
    expect(wrapper.find("[data-test='icon']").exists()).toBe(true);
  });

  it("renders the extra slot after the label only when given", () => {
    const plain = mount(AccordionTrigger, { slots: { default: "Quellen" } });
    expect(plain.findAll("summary > span:first-child > [data-slot]")).toHaveLength(1);
    const withExtra = mount(AccordionTrigger, {
      slots: { default: "Quellen", extra: "Buch oder Webseite" },
    });
    const parts = withExtra.findAll("summary > span:first-child > [data-slot]");
    expect(parts.map((p) => p.text())).toEqual(["Quellen", "Buch oder Webseite"]);
  });
});
