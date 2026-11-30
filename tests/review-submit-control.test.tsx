import { afterEach, describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ReviewSubmitControl } from "../src/components/leadmagnet/review-submit-control";
import { setLocale } from "../src/lib/i18n/core";
import { GlobalRegistrator } from "@happy-dom/global-registrator";

if (typeof document === "undefined") GlobalRegistrator.register({ url: "http://localhost/" });

afterEach(() => setLocale("fr"));

const noop = () => undefined;
const render = (patch: Partial<React.ComponentProps<typeof ReviewSubmitControl>> = {}) =>
  renderToStaticMarkup(
    <ReviewSubmitControl
      busy={false}
      operation={null}
      ndaGuidance={null}
      canRefreshNda={false}
      authenticated={false}
      message={null}
      messageTone="info"
      status="draft"
      lastSent={null}
      onSubmit={noop}
      onOpenNda={noop}
      onRefreshNda={noop}
      {...patch}
    />,
  );

describe("contrôle rendu de transmission", () => {
  test("NDA requis non vérifié : CTA cliquable, explication et action accessibles", () => {
    const html = render({ ndaGuidance: "Le NDA est demandé, mais la preuve manque." });
    expect(html).not.toContain(" disabled=\"\"");
    const description = html.match(/aria-describedby="([^"]+)"/)?.[1];
    expect(description).toBeTruthy();
    expect(html).toContain(`id="${description}"`);
    expect(html).toContain("Confidentialité et NDA");
    expect(html).toContain("Ouvrir Confidentialité et NDA");
  });

  test("NDA vérifié ou non requis : aucun faux blocage", () => {
    const html = render({ ndaGuidance: null });
    expect(html).not.toContain(" disabled=\"\"");
    expect(html).not.toContain("review-submit-guidance");
  });

  test("une vraie opération seule désactive et porte son libellé", () => {
    const html = render({ busy: true, operation: "upload" });
    expect(html).toContain("disabled");
    expect(html).toContain("Dépôt et vérification du fichier 3D en cours");
    expect(html).not.toContain("Envoi en cours");
  });

  test("un échec n'utilise jamais le style succès", () => {
    const html = render({ message: "Envoi refusé", messageTone: "danger" });
    expect(html).toContain("notice-danger");
    expect(html).not.toContain("notice-success");
    expect(html).toContain('role="alert"');
  });

  test("les validations restent une liste traduite, même après fermeture du dialogue", () => {
    setLocale("en");
    const html = render({ message: ["Choisissez une industrie.", "Deux phrases. Une valeur 7.5 cm reste entière.", "Choisissez une industrie."], messageTone: "danger" });
    expect(html.match(/<li\b/g)).toHaveLength(2);
    expect(html).toContain("Information to complete before sending");
    expect(html).toContain("Choose an industry.");
    expect(html).toContain("Deux phrases. Une valeur 7.5 cm reste entière.</li>");
  });

  test("le bouton décrit à la fois le NDA et les champs manquants", () => {
    const html = render({ ndaGuidance: "NDA en attente", message: ["Choisissez une industrie."], messageTone: "danger" });
    const descriptions = html.match(/aria-describedby="([^"]+)"/)?.[1].split(" ");
    expect(descriptions).toHaveLength(2);
    for (const id of descriptions ?? []) expect(html).toContain(`id="${id}"`);
  });
});
