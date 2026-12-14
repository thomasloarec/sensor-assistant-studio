/** Search/copy layer over the exact browser-rendered page. Type3 glyphs are
 * deliberately empty; ToUnicode preserves all scripts without downloading fonts.
 * This is searchable text, not a claim of PDF/UA tagging or screen-reader compliance. */
export interface PdfTextLine {
  text: string;
  x: number;
  y: number;
  size: number;
  width: number;
}
export function pdfTextLayer(pages: readonly (readonly PdfTextLine[])[]) {
  const characters = [...new Set(pages.flatMap((page) => page.flatMap((line) => [...line.text])))];
  const fonts: string[][] = [];
  for (let index = 0; index < characters.length; index += 255)
    fonts.push(characters.slice(index, index + 255));
  const codes = new Map<string, { font: number; code: number }>();
  fonts.forEach((font, index) =>
    font.forEach((char, glyph) => codes.set(char, { font: index, code: glyph + 1 })),
  );
  const hex = (code: number) => code.toString(16).padStart(2, "0").toUpperCase();
  const unicode = (char: string) =>
    char
      .split("")
      .map((unit) => unit.charCodeAt(0).toString(16).padStart(4, "0"))
      .join("")
      .toUpperCase();
  const number = (value: number) => Number(value.toFixed(5)).toString();
  return {
    fonts: fonts.map((font) => {
      let mappings = "";
      for (let start = 0; start < font.length; start += 100) {
        const group = font.slice(start, start + 100);
        mappings +=
          group.length +
          " beginbfchar\n" +
          group
            .map((char, index) => "<" + hex(start + index + 1) + "> <" + unicode(char) + ">")
            .join("\n") +
          "\nendbfchar\n";
      }
      return {
        count: font.length,
        cmap:
          "/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Unicode def\n/CMapType 2 def\n1 begincodespacerange\n<00> <FF>\nendcodespacerange\n" +
          mappings +
          "endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend\n",
      };
    }),
    commands(page: readonly PdfTextLine[]): string {
      return page
        .map((line) => {
          const chars = [...line.text];
          if (
            !chars.length ||
            ![line.x, line.y, line.size, line.width].every(Number.isFinite) ||
            line.size <= 0 ||
            line.width <= 0
          )
            return "";
          let out =
            "BT\n3 Tr\n" +
            number((100 * line.width) / (chars.length * line.size)) +
            " Tz\n1 0 0 1 " +
            number(line.x) +
            " " +
            number(841.89 - line.y) +
            " Tm\n";
          let active = -1,
            run = "";
          for (const char of chars) {
            const glyph = codes.get(char)!;
            if (glyph.font !== active) {
              if (run) out += "<" + run + "> Tj\n";
              out += "/F" + glyph.font + " " + number(line.size) + " Tf\n";
              active = glyph.font;
              run = "";
            }
            run += hex(glyph.code);
          }
          return out + "<" + run + "> Tj\nET\n";
        })
        .join("");
    },
  };
}
