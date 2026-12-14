import { expect, test } from "bun:test";
import { pdfTextLayer } from "../src/lib/standex/pdf-text-layer";
import { imagePagesPdf } from "../src/lib/standex/studio-pdf";
import { COFFEE_ASSEMBLY, parseMachine } from "../src/lib/standex/machine-assembly";

test("PDF Unicode: plusieurs polices, caractères hors BMP, texte invisible et références valides", () => {
  const text =
    "Détecter 中文 日本語 🔧 " +
    Array.from({ length: 270 }, (_, i) => String.fromCodePoint(0x4e00 + i)).join("");
  const pages = [[{ text, x: 42, y: 140, size: 12, width: 480 }]];
  const layer = pdfTextLayer(pages);
  expect(layer.fonts.length).toBe(2);
  expect(layer.fonts.map((font) => font.cmap).join("")).toContain("D83DDD27");
  expect(layer.commands(pages[0])).toContain("3 Tr");
  expect(layer.commands(pages[0])).toContain("/F1 12 Tf");
  const bytes = imagePagesPdf(
    [new Uint8Array([0xff, 0xd8, 0xff, 0xd9])],
    1,
    1,
    new TextEncoder().encode("{}"),
    pages,
  );
  const pdf = new TextDecoder().decode(bytes);
  expect(pdf).toContain("/EmbeddedFiles");
  expect(pdf.match(/\/ToUnicode/g)?.length).toBe(2);
  const xref = Number(pdf.match(/startxref\n(\d+)/)![1]);
  expect(new TextDecoder().decode(bytes.slice(xref, xref + 4))).toBe("xref");
  const entries = pdf.slice(pdf.indexOf("xref\n")).split("\n").slice(3);
  for (const [index, entry] of entries.entries()) {
    if (!/^\d{10} 00000 n/.test(entry)) break;
    const offset = Number(entry.slice(0, 10));
    expect(
      new TextDecoder().decode(bytes.slice(offset, offset + 30)).startsWith(`${index + 1} 0 obj\n`),
    ).toBe(true);
  }
});

test("les types de montage survivent à la sauvegarde et les valeurs invalides sont refusées", () => {
  const machine = {
    ...structuredClone(COFFEE_ASSEMBLY),
    mountingKinds: { sensor: "through", magnet: "surface" },
  };
  expect(parseMachine(JSON.parse(JSON.stringify(machine)))?.mountingKinds).toEqual(
    machine.mountingKinds,
  );
  expect(
    parseMachine({ ...machine, mountingKinds: { sensor: "unknown", magnet: "surface" } }),
  ).toBeNull();
  expect(parseMachine(structuredClone(COFFEE_ASSEMBLY))).not.toBeNull();
});
