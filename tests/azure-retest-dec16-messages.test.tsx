import { GlobalRegistrator } from "@happy-dom/global-registrator";
if (typeof document === "undefined") GlobalRegistrator.register({ url: "https://example.invalid/" });
import { afterEach, expect, test } from "bun:test";
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { SubmissionFeedback } from "../src/components/leadmagnet/submission-feedback";
import { DesignSpace } from "../src/components/leadmagnet/design-space";
import { createDossier } from "../src/lib/leadmagnet/dossier";
import { INITIAL_NDA } from "../src/lib/leadmagnet/nda";
import { INITIAL_PRIVACY, grantConsent } from "../src/lib/leadmagnet/privacy";
import { checkSubmission, submit, submissionBinding, type SubmissionInput } from "../src/lib/leadmagnet/submission";
import { consentNoticeFor } from "../src/lib/leadmagnet/submission-cycle";
import { levelDossier } from "../src/lib/level/dossier";
import { INITIAL_CONTEXT } from "../src/lib/level/configuration";
import { seedConfiguration } from "../src/lib/level/intake";
import { LANGUAGES, setLocale, t } from "../src/lib/i18n/core";

afterEach(() => { cleanup(); setLocale("fr"); });

test("the actual unavailable-backend outcome is fully localized and follows later language changes", async () => {
  const dossier = createDossier();
  dossier.business = { ...dossier.business, industry: "Industrial Applications",
    contactEmail: "recette@example.invalid", siteCountry: "FR", siteCity: "Paris",
    undefinedFields: ["annualVolume", "projectPhase", "seriesStartDate", "seriesDurationYears"] };
  const input: SubmissionInput = { dossier, nda: INITIAL_NDA, consents: [], reviewAcknowledged: false, additionalConstraints: "" };
  input.consents = grantConsent(INITIAL_PRIVACY, {
    kind: "supabase_dossier", contentSummary: "test", recipients: ["Standex"], binding: await submissionBinding(input),
  }).consents;
  expect(await checkSubmission(input)).toEqual({ ok: true });
  const outcome = await submit(input, { available: false });
  expect(outcome.status).toBe("not_submitted");
  if (outcome.status !== "not_submitted") throw new Error("Submission must remain blocked");
  const view = render(<SubmissionFeedback tone="danger" message={outcome.reason} />);
  const body = () => view.getByRole("alert").querySelector("p")!.textContent;
  expect(body()).toBe(outcome.reason);
  for (const { id } of LANGUAGES.filter(l => l.id !== "fr")) {
    act(() => setLocale(id));
    expect(body()).toBe(t(outcome.reason, id));
    expect(body()).not.toContain("La liaison");
    expect(body()).not.toContain("Il reste intact");
  }
  act(() => setLocale("en"));
  expect(body()).toBe("The connection with the Standex team is not yet active: your project has not been sent. It remains intact in this tab and you can export it.");
  act(() => setLocale("fr"));
  expect(body()).toBe(outcome.reason);
});

test.each(["fr", "en"] as const)("an existing consent notice follows language changes after editing in %s", async (locale) => {
  setLocale(locale);
  const dossier = levelDossier(createDossier(), INITIAL_CONTEXT, seedConfiguration(INITIAL_CONTEXT),
    { lengthChoice: "undecided", lengthMm: null, connectorChoice: "undecided", termination: { kind: "bare_leads" } }, "TEST");
  const view = render(<DesignSpace chrome="embedded" visible
    reviewOnly={{ dossier, onEditProject: () => {}, onEditConfiguration: () => {} }} />);
  const consent = view.getByRole("checkbox", { name: t("J'autorise l'envoi de ce projet aux ingénieurs Standex.", locale) });
  await waitFor(() => expect(consent.hasAttribute("disabled")).toBe(false));
  await act(async () => fireEvent.click(consent));
  expect(consent.getAttribute("aria-checked")).toBe("true");
  const field = view.getByRole("textbox", { name: t("Contraintes supplémentaires", locale) }) as HTMLTextAreaElement;
  const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")!.set!;
  const propsKey = Object.keys(field).find(k => k.startsWith("__reactProps$"))!;
  await act(async () => {
    setter.call(field, "TEST - updated constraints");
    (field as any)[propsKey].onChange({ target: field });
  });
  const source = consentNoticeFor(false);
  // The stored notice stays canonical even when it is produced in English.
  expect(source).toContain("Le contenu");
  await waitFor(() => expect(view.getByText(t(source, locale))).toBeTruthy());
  expect(consent.getAttribute("aria-checked")).toBe("false");
  const other = locale === "fr" ? "en" : "fr";
  act(() => setLocale(other));
  expect(view.getByText(t(source, other))).toBeTruthy();
  expect(view.queryByText(t(source, locale))).toBeNull();
});
