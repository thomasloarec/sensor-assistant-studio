import { afterEach, expect, test } from "bun:test";
import { GlobalRegistrator } from "@happy-dom/global-registrator";
import { cleanup, fireEvent, render, within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { Children, useState } from "react";
import { ContactFormField } from "@/components/standex/workshop/contact-form-field";
import { ContactOptions } from "@/components/standex/workshop/contact-options";
import { PairFacts } from "@/components/leadmagnet/pair-facts";
import { pairCardFor } from "@/lib/leadmagnet/pair-cards";
import ContactCircuit from "@/components/standex/workshop/contact-circuit";
import { ClientPedagogicalControls } from "@/components/standex/workshop/client-pedagogical-controls";
import { SensorPlan } from "@/components/standex/workshop/sensor-plan";
import { SensorCable } from "@/components/standex/workshop/scene";
import SensorCard from "@/components/standex/workshop/sensor-card";
import {
  DEFAULT_WORKSHOP,
  applySensorSelection,
  type WorkshopConfig,
} from "@/lib/standex/magnetic-workshop";
import { sensorById, smdTabs } from "@/lib/standex/sensor-catalog";
import {
  contactLabel,
  illustratedForm,
  productForms,
  type ContactForm,
} from "@/lib/standex/contact-forms";
import { LANGUAGES, setLocale, t } from "@/lib/i18n/core";

if (typeof document === "undefined") GlobalRegistrator.register({ url: "http://localhost/" });
afterEach(() => {
  cleanup();
  setLocale("fr");
});

function Controls({ id }: { id: string }) {
  const [config, setConfig] = useState<WorkshopConfig>(() =>
    applySensorSelection(DEFAULT_WORKSHOP, id),
  );
  return (
    <>
      <ClientPedagogicalControls
        config={config}
        update={(patch) => setConfig((c) => ({ ...c, ...patch }))}
        onCatalog={() => {}}
        onCable={() => {}}
      />
      <output data-testid="choice">
        {[config.sensorId, config.contactForm, config.sensitivity, illustratedForm(config)].join(
          "/",
        )}
      </output>
    </>
  );
}

test("single-form MK01, multi-form suggestions and MK06 size restrictions are legible", () => {
  setLocale("fr");
  const field = render(
    <ContactFormField config={applySensorSelection(DEFAULT_WORKSHOP, "MK01")} update={() => {}} />,
  );
  expect(field.queryAllByRole("radio")).toHaveLength(0);
  expect(field.getByTestId("contact-form-field").textContent).toContain("Inverseur SPDT · forme C");
  field.unmount();
  for (const id of ["MK01", "MK04", "MK06-7", "MK06-8", "MK07", "MK15", "MK24-B-J", "MK38"]) {
    const card = render(<PairFacts card={pairCardFor(sensorById(id))} />);
    const options = card.getByTestId("contact-options");
    expect(
      Array.from(options.querySelectorAll("[data-form]"), (x) => x.getAttribute("data-form")),
    ).toEqual([...productForms(id)]);
    for (const f of productForms(id)) expect(options.textContent).toContain(contactLabel(f));
    if (id.startsWith("MK06-"))
      expect(card.container.textContent).toContain("Taille " + id.split("-")[1]);
    card.unmount();
  }
  const family = render(<ContactOptions sensorId="MK06-4" grouped />);
  expect(family.container.textContent).toContain("Taille 8 uniquement");
});

test("customer can confirm NO then choose NC and SPDT without overwriting magnetic class B", () => {
  setLocale("fr");
  const view = render(<Controls id="MK04" />),
    field = within(view.getByTestId("contact-form-field"));
  expect(field.getByText("Aperçu NO · à préciser")).toBeTruthy();
  expect(field.queryAllByRole("radio", { checked: true })).toHaveLength(0);
  for (const f of ["A", "B", "C"] as const) {
    const option = field.getByRole("radio", { name: contactLabel(f) });
    fireEvent.click(option);
    expect((option as HTMLInputElement).checked).toBe(true);
    expect(field.queryAllByRole("radio", { checked: true })).toHaveLength(1);
    expect(view.getByTestId("choice").textContent).toBe(["MK04", f, "B", f].join("/"));
  }
});

test("an explicit MK38 switch cannot disagree with the selected form", () => {
  setLocale("fr");
  const view = render(<Controls id="MK38" />);
  const model = view.getByRole("combobox", { name: "Modèle du contact" }) as HTMLSelectElement;
  expect([...model.options].map((o) => o.value)).toEqual(["1A66B", "1A85C"]);
  fireEvent.change(model, { target: { value: "1A85C" } });
  expect(view.getByTestId("choice").textContent).toBe("MK38/A/1A85C/A");
  fireEvent.click(view.getByRole("radio", { name: /SPDT/ }));
  expect(view.getByTestId("choice").textContent).toBe("MK38/C/1C90C/C");
  expect(view.queryAllByRole("combobox", { name: "Modèle du contact" })).toHaveLength(0);
  fireEvent.click(view.getByRole("radio", { name: /Normalement fermé/ }));
  expect(view.getByTestId("choice").textContent).toBe("MK38/B/1B90C/B");
});

test("the product sheet switches the actual MK24 housing and never copies Form A electrical data to B", () => {
  setLocale("fr");
  const chosen: string[] = [];
  const view = render(
    <SensorCard sensorId="MK24-A-J" onClose={() => {}} onSelect={(id) => chosen.push(id)} />,
  );
  const housing = view.getByRole("combobox", { name: /Boîtier illustré/ });
  fireEvent.change(housing, { target: { value: "B" } });
  fireEvent.click(view.getByRole("button", { name: "Électrique" }));
  expect(view.container.textContent).toContain("sans préciser ses limites électriques");
  expect(view.queryAllByRole("combobox", { name: /Option électrique/ })).toHaveLength(0);
  fireEvent.click(view.getByRole("button", { name: "Utiliser ce capteur" }));
  expect(chosen).toEqual(["MK24-B-J"]);
});

test("the SVG, three-wire lead and illuminated branches follow the same contact", () => {
  setLocale("fr");
  expect(smdTabs(sensorById("MK01")).map((tab) => tab.side)).toEqual([-1, -1, 1]);
  for (const f of ["A", "B", "C"] as ContactForm[]) {
    const cable = SensorCable({ model: sensorById("MK04"), form: f })!;
    expect(Children.count(cable.props.children[1])).toBe(f === "C" ? 3 : 2);
  }
  for (const id of ["MK04", "MK01", "CUSTOM"]) {
    const svg = (contact: "open" | "closed") =>
      renderToStaticMarkup(
        <svg>
          <SensorPlan model={sensorById(id)} xray form="C" contact={contact} />
        </svg>,
      );
    expect(svg("closed")).not.toBe(svg("open"));
    expect(svg("open")).toMatch(/d="M[^"]+ L[^"]+ M[^"]+ L[^"]+ M[^"]+ L/);
  }
  const off = render(<ContactCircuit contact="closed" unavailable />);
  expect(
    off.container.querySelectorAll(".mw-mini-rays,.mw-mini-current,.mw-mini-switch"),
  ).toHaveLength(0);
  expect(off.getByRole("img").getAttribute("data-contact")).toBe("unavailable");
});

test("the industry terms and form letters are present in every language", () => {
  for (const { id } of LANGUAGES)
    for (const f of ["A", "B", "C"] as const) {
      const name = contactLabel(f, (s) => t(s, id));
      expect(name).toContain(f);
      expect(name).toContain({ A: "NO", B: "NC", C: "SPDT" }[f]);
      if (id !== "fr") expect(name).not.toBe(contactLabel(f));
    }
});
