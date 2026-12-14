/**
 * Reproducible inventory of UI strings that are not routed through the dictionary.
 *
 * Two failures are reported:
 *  - untranslated: a human-readable literal rendered by the UI without t()/msg().
 *  - missing: a literal that goes through t()/msg() but has no dictionary entry.
 *
 * Run: bun scripts/i18n-inventory.ts [--json]
 */
import ts from "typescript";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOTS = ["src/routes", "src/components", "src/lib"];
const SKIP_FILES = [
  "src/lib/standex/studio-exports.ts", // Bilingual FR/EN workbook and OOXML protocol, independent of UI locale
  "src/lib/standex/studio-pdf.ts", // Canonical review artifact and PDF protocol, not UI
  "src/lib/standex/pdf-text-layer.ts", // PDF font/CMap protocol only; text comes from the translated report
  "src/lib/i18n/core.ts",
  "src/lib/i18n/react.tsx",
  "src/routeTree.gen.ts",
  // Contenus qui ne sont PAS de l'interface et qui doivent rester dans leur
  // langue d'origine :
  "src/lib/leadmagnet/nda-docx.ts", // NDA original immuable (juridique)
  "src/lib/standex/response-contract.ts", // contrat/prompt serveur
  "src/lib/standex/experimental.server.ts", // prompt serveur
  "src/lib/leadmagnet/english-report.server.ts", // prompt serveur de traduction
  "src/lib/leadmagnet/project-identity.server.ts", // Server prompt and HTTP protocol, never UI
  "src/lib/standex/workshop-help.server.ts", // Server prompt and HTTP protocol, never UI
  "src/lib/standex/workshop-help-knowledge.server.ts", // Reviewed model context, never rendered directly
  "src/lib/leadmagnet/industries.ts", // Exact Quickbase reference labels, stable across locales
  "src/lib/leadmagnet/english-translation.ts", // corps du rapport, en anglais par construction
  "src/lib/standex/migration-status.ts", // SQL et noms de colonnes
  "src/lib/error-page.ts", // page de secours statique hors React
  "src/lib/detection-lab/pass2.ts", // expérience de calibration interne : libellés de rapport FR, hors interface
  "src/lib/detection-lab/pass2-cuts.ts", // figures de revue internes, hors interface
  "src/lib/detection-lab/pass2-report.ts", // exports SVG/CSV de revue, hors interface
  "src/lib/standex/example-credits.ts", // Exact third-party titles, authors and licence names
  "src/lib/detection-lab/pass3.ts", // expérience de calibration interne : libellés de rapport FR, hors interface
];
const SKIP_DIRS = ["src/components/ui", "src/lib/i18n"];

/** Littéraux volontairement non traduits (marque, attributs techniques, valeurs de comparaison). */
const EXEMPT_TEXTS = new Set([
  "width=device-width, initial-scale=1",
  "Standex Electronics",
  "Sensor Studio", // nom de l'outil, jamais traduit
  "Standex DETECT Electronics",
  "(SHA-256",
  "Tous",
  "noindex, nofollow",
  "mw-pole north",
  "mw-pole south",
  "mw-kind education",
  "studio-missing critical",
  // Listes de classes utilitaires posées par une expression conditionnelle :
  // ce sont des classes CSS, jamais du texte lu par une personne.
  "grid gap-6",
  "mx-auto grid max-w-6xl gap-6 p-4 lg:grid-cols-[320px_1fr]",
  "grid gap-6 lg:grid-cols-[320px_1fr]",
]);

/** Attributes whose string value reaches a human. */
const TEXT_ATTRS = new Set([
  "aria-label",
  "aria-description",
  "aria-roledescription",
  "aria-placeholder",
  "aria-valuetext",
  "alt",
  "title",
  "placeholder",
  "label",
  "backLabel",
  "summary",
  "downloadName",
]);
/** Attributes that never reach a human. */
const CODE_ATTRS = new Set([
  "transform",
  "className",
  "class",
  "id",
  "key",
  "htmlFor",
  "type",
  "role",
  "name",
  "href",
  "to",
  "src",
  "rel",
  "target",
  "lang",
  "value",
  "accept",
  "autoComplete",
  "inputMode",
  "pattern",
  "form",
  "slot",
  "style",
  "attach",
  "color",
  "wrap",
  "encType",
  "method",
  "d",
  "viewBox",
  "fill",
  "stroke",
  "xmlns",
  "aria-labelledby",
  "aria-describedby",
  "aria-controls",
  "aria-hidden",
  "aria-live",
  "aria-current",
  "aria-expanded",
  "aria-modal",
  "aria-haspopup",
  "aria-selected",
  "aria-atomic",
]);

const listFiles = (dir: string): string[] => {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    // Classification below uses repository paths on both Windows and POSIX.
    const path = join(dir, entry).replaceAll("\\", "/");
    if (SKIP_DIRS.some((d) => path.startsWith(d))) continue;
    if (statSync(path).isDirectory()) out.push(...listFiles(path));
    else if (/\.tsx?$/.test(path) && !SKIP_FILES.includes(path)) out.push(path);
  }
  return out;
};

/** Human prose heuristic: at least one word of 3+ letters, or French punctuation/diacritics. */
const HUMAN = /[A-Za-zÀ-ÿ]{3,}/;
const FRENCH_HINT =
  /[àâäçéèêëîïôöùûüœÀÂÄÇÉÈÊËÎÏÔÖÙÛÜŒ]|\b(le|la|les|un|une|des|du|de|et|ou|pour|avec|dans|sur|par|sans|vous|votre|vos|est|sont|ce|cette|aucun|aucune|pas|plus|non|oui|mon|ma|mes|au|aux|qui|que|quel|quelle|se|sa|son|ses|tout|toute|toutes|tous|encore|déjà|jamais|toujours|fichier|projet|capteur|langue|dossier|revue|câble|montage|besoin|choisir|ajouter|ouvrir|fermer|enregistrer|exporter|importer|reprendre|annuler|valider)\b/i;

const isProse = (raw: string, loose = false) => {
  const value = raw.trim();
  if (isTechnicalString(value)) return false;
  if (value.length < 3) return false;
  if (!HUMAN.test(value)) return false;
  if (/^[a-z0-9_.$/@-]+$/.test(value)) return false; // identifiers, paths, ids
  if (/^[A-Z0-9_]+$/.test(value)) return false; // constants
  if (/^#[0-9a-fA-F]{3,8}$/.test(value)) return false;
  if (/^https?:\/\//.test(value)) return false;
  if (/^[\w.-]+\.(xlsx|png|jpg|jpeg|svg|glb|json|md|pdf|docx|css|ts|tsx)$/i.test(value))
    return false;
  if (!loose && !/\s/.test(value) && !FRENCH_HINT.test(value)) return false;
  return loose || FRENCH_HINT.test(value) || /\s/.test(value);
};

type Finding = {
  file: string;
  line: number;
  text: string;
  kind: "untranslated" | "missing" | "code-translated" | "frozen";
};

/** Valeur technique : classe CSS, media query, spécificateur de module, sélecteur.
 * Ces chaînes ne doivent JAMAIS passer par t(). */
const CODE_CALLS = new Set([
  "matchMedia",
  "querySelector",
  "querySelectorAll",
  "getElementById",
  "setAttribute",
  "getAttribute",
  "require",
]);
export function isTechnicalString(value: string) {
  const v = value.trim();
  if (!v) return true;
  if (/^(?:translate|rotate|scale|matrix)\([-+\d.,\s]+\)$/.test(v)) return true;
  if (/^\(\s*(prefers|min-width|max-width|hover|pointer)/.test(v)) return true;
  if (/^(\.|@\/|node:)/.test(v)) return true;
  const tokens = v.split(/\s+/);
  const classish = (tok: string) =>
    /^(?:[a-z0-9-]+:)*[a-z-]+(?:[-/[][^\s]*)+$/.test(tok) ||
    tok.startsWith("mw-") ||
    tok.startsWith("var(--");
  return tokens.every(classish) && tokens.some((tok) => tok.includes("-") || tok.includes(":"));
}

/** Domain modules keep canonical French; they are translated by t() at the display site. */
const isDomainModule = (file: string) => file.startsWith("src/lib/");

const dictionary: Record<string, readonly string[]> = JSON.parse(
  readFileSync("src/lib/i18n/messages.json", "utf8"),
);
const normalize = (v: string) => v.replace(/\s+/g, " ").trim();
const dictKeys = new Set(Object.keys(dictionary).map(normalize));
const templates = Object.keys(dictionary)
  .filter((k) => /\{\d+\}/.test(k))
  // Une clé sans texte fixe (« {0} {1} ») accepterait N'IMPORTE quelle phrase et
  // rendrait l'inventaire aveugle : elle n'est pas utilisable comme gabarit.
  .filter((k) => /\p{L}{3,}/u.test(k.replace(/\{\d+\}/g, " ")))
  .map(
    (k) =>
      new RegExp(
        "^" +
          k
            .split(/\{\d+\}/)
            .map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
            .join("(.*?)") +
          "$",
      ),
  );

const known = (text: string) => {
  const key = normalize(text);
  return dictKeys.has(key) || templates.some((r) => r.test(key));
};

export function inventory(): Finding[] {
  const findings: Finding[] = [];
  const files = ROOTS.flatMap(listFiles);
  for (const file of files) {
    const source = ts.createSourceFile(
      file,
      readFileSync(file, "utf8"),
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    );
    const at = (node: ts.Node) =>
      source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
    const text0 = readFileSync(file, "utf8");
    /** Dictionnaire canonique traduit au rendu : marqué explicitement. */
    const canonicalLines = new Set<number>();
    text0.split("\n").forEach((l, i) => {
      if (l.includes("i18n-canonical")) {
        for (let n = i + 1; n <= i + 60; n += 1) canonicalLines.add(n + 1);
      }
    });
    const report = (node: ts.Node, text: string, kind: Finding["kind"]) => {
      const value = normalize(text);
      if (EXEMPT_TEXTS.has(value)) return;
      // Magnet grades and dimension symbols are technical identifiers, not prose.
      if (/^(?:SmCo5|NdFeB(?: N\d+H?| 250\/175H)?|AlNiCo(?:500)?) · [Ø\d][\d., ×Ømm]*$/.test(value))
        return;
      const line = at(node);
      if (kind === "untranslated" && canonicalLines.has(line)) return;
      findings.push({ file, line, text: value, kind });
    };

    /** True when the node sits inside a t()/msg() call argument. */
    const inTranslator = (node: ts.Node): boolean => {
      let current: ts.Node | undefined = node.parent;
      while (current) {
        if (ts.isCallExpression(current)) {
          const name = current.expression.getText(source);
          if (name === "t" || name === "msg" || name === "uiError" || name.endsWith(".t"))
            return true;
          // A nested non-translation call (for example join(" ")) belongs to
          // that call, not to an outer msg() argument.
          return false;
        }
        current = current.parent;
      }
      return false;
    };

    /** Un littéral comparé (`mode === "cable"`) est une valeur logique, pas un texte. */
    const inComparison = (node: ts.Node): boolean => {
      let current: ts.Node | undefined = node.parent;
      while (current && !ts.isCallExpression(current)) {
        if (
          ts.isBinaryExpression(current) &&
          (current.operatorToken.kind === ts.SyntaxKind.EqualsEqualsEqualsToken ||
            current.operatorToken.kind === ts.SyntaxKind.ExclamationEqualsEqualsToken ||
            current.operatorToken.kind === ts.SyntaxKind.EqualsEqualsToken ||
            current.operatorToken.kind === ts.SyntaxKind.ExclamationEqualsToken)
        )
          return true;
        current = current.parent;
      }
      return false;
    };

    /** Le littéral alimente un emplacement de code : attribut technique,
     * appel DOM/import, ou concaténation de classes. */
    const inCodeSlot = (node: ts.Node): boolean => {
      let current: ts.Node | undefined = node.parent;
      while (current) {
        // On ne remonte jamais au-delà de l'élément JSX courant : le className
        // du parent ne rend pas technique le texte de son enfant.
        if (
          ts.isJsxElement(current) ||
          ts.isJsxSelfClosingElement(current) ||
          ts.isJsxFragment(current)
        )
          return false;
        if (ts.isJsxAttribute(current) && CODE_ATTRS.has(current.name.getText(source))) return true;
        if (
          ts.isCallExpression(current) &&
          CODE_CALLS.has(current.expression.getText(source).split(".").pop() ?? "")
        )
          return true;
        if (ts.isCallExpression(current) && current.expression.kind === ts.SyntaxKind.ImportKeyword)
          return true;
        current = current.parent;
      }
      return false;
    };

    /** Is this expression directly destined for rendered UI or a UI-state
     * setter? Template expressions used for paths, hashes and source data stay
     * outside the translation inventory. */
    const isUiExpression = (node: ts.Node): boolean => {
      let current: ts.Node | undefined = node.parent;
      while (current) {
        if (ts.isJsxExpression(current)) return true;
        if (ts.isCallExpression(current)) {
          const name = current.expression.getText(source).split(".").pop() ?? "";
          return /^set[A-Z].*(?:Message|Error)$/.test(name) || /^(?:confirm|alert)$/.test(name);
        }
        if (ts.isStatement(current)) return false;
        current = current.parent;
      }
      return false;
    };

    /** t()/msg() évalué une seule fois au chargement du module : le texte
     * resterait français après un changement de langue. */
    const atModuleLevel = (node: ts.Node): boolean => {
      let current: ts.Node | undefined = node.parent;
      while (current) {
        if (
          ts.isFunctionDeclaration(current) ||
          ts.isFunctionExpression(current) ||
          ts.isArrowFunction(current) ||
          ts.isMethodDeclaration(current) ||
          ts.isGetAccessor(current) ||
          ts.isClassDeclaration(current)
        )
          return false;
        current = current.parent;
      }
      return true;
    };

    const visit = (node: ts.Node) => {
      if (
        ts.isCallExpression(node) &&
        ["t", "msg"].includes(node.expression.getText(source)) &&
        atModuleLevel(node)
      )
        report(node, node.getText(source).slice(0, 80), "frozen");
      if (
        ts.isTemplateExpression(node) &&
        !inTranslator(node) &&
        !inCodeSlot(node) &&
        isUiExpression(node)
      ) {
        const text = [
          node.head.text,
          ...node.templateSpans.flatMap((span, index) => [`{${index}}`, span.literal.text]),
        ].join("");
        if (isProse(text)) report(node, text, known(text) ? "untranslated" : "missing");
      }
      if (ts.isJsxText(node)) {
        const text = node.getText(source);
        if (isProse(text, true))
          report(node, text, isDomainModule(file) ? "missing" : "untranslated");
      } else if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
        const text = node.text;
        // Un mot isolé passé à t() doit AUSSI avoir sa traduction : « Renommer »
        // n'a ni espace ni accent et échappait au filtre de prose.
        if (inTranslator(node) && (isTechnicalString(text) || inCodeSlot(node))) {
          report(node, text, "code-translated");
        } else if (
          /\p{L}{3,}/u.test(text) &&
          inTranslator(node) &&
          !inComparison(node) &&
          !ts.isImportDeclaration(node.parent) &&
          !known(text)
        ) {
          report(node, text, "missing");
        } else if (isProse(text)) {
          const parent = node.parent;
          // Module specifiers and object property keys never reach a human.
          if (ts.isImportDeclaration(parent) || ts.isExportDeclaration(parent) ||
              (ts.isPropertyAssignment(parent) && parent.name === node)) {
            /* skip */
          } else if (inTranslator(node)) {
            if (!known(text)) report(node, text, "missing");
          } else {
            let attr: string | null = null;
            if (ts.isJsxAttribute(parent)) attr = parent.name.getText(source);
            else if (
              ts.isJsxExpression(parent) &&
              parent.parent &&
              ts.isJsxAttribute(parent.parent)
            )
              attr = parent.parent.name.getText(source);
            if (attr && CODE_ATTRS.has(attr)) {
              /* skip */
            } else if (attr && !TEXT_ATTRS.has(attr) && !FRENCH_HINT.test(text)) {
              /* unknown attribute with non-French value: not owned UI prose */
            } else if (isDomainModule(file)) {
              if (!known(text)) report(node, text, "missing");
            } else {
              report(node, text, "untranslated");
            }
          }
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  return findings;
}

if (import.meta.main) {
  const findings = inventory();
  if (process.argv.includes("--json")) {
    console.log(JSON.stringify(findings, null, 2));
  } else {
    const byFile = new Map<string, Finding[]>();
    for (const f of findings) byFile.set(f.file, [...(byFile.get(f.file) ?? []), f]);
    for (const [file, list] of [...byFile].sort((a, b) => b[1].length - a[1].length)) {
      console.log(`\n${file} (${list.length})`);
      for (const f of list.slice(0, 400))
        console.log(`  ${f.line}\t${f.kind}\t${f.text.slice(0, 110)}`);
    }
    console.log(
      `\nTOTAL ${findings.length} — untranslated ${findings.filter((f) => f.kind === "untranslated").length}, missing ${findings.filter((f) => f.kind === "missing").length}, code-translated ${findings.filter((f) => f.kind === "code-translated").length}, frozen ${findings.filter((f) => f.kind === "frozen").length}`,
    );
  }
}
