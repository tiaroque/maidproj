// Fails when the translation files drift apart:
// - a locale in src/assets/i18n is missing a key from en.json, has an extra one, or has an empty text
// - a translation drops or renames a {{param}} of the English text
// - src/locale/compiled-messages.ts or a messages.<lang>.xlf file is out of date with the JSON files
//   (production builds read those, not the JSON, so a stale file ships English or old copy)
//
//   npm run check-i18n
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..");
const i18nDir = join(root, "src/assets/i18n");
const localeDir = join(root, "src/locale");
const COMPILE_COMMAND = "npm run i18n:compile";

const readJson = (file) =>
  JSON.parse(readFileSync(join(i18nDir, file), "utf8"));

const flatten = (obj, prefix = "") =>
  Object.entries(obj).flatMap(([key, value]) =>
    typeof value === "object" && value !== null
      ? flatten(value, `${prefix}${key}.`)
      : [[`${prefix}${key}`, String(value)]],
  );

const params = (text) =>
  [...text.matchAll(/\{\{\s*([\w.]+)\s*\}\}/g)]
    .map(([, name]) => name)
    .sort()
    .join(",");

const problems = [];
const en = new Map(flatten(readJson("en.json")));
const locales = readdirSync(i18nDir)
  .filter((file) => file.endsWith(".json") && file !== "en.json")
  .map((file) => file.replace(".json", ""));

for (const lang of locales) {
  const messages = new Map(flatten(readJson(`${lang}.json`)));
  for (const [key, text] of en) {
    const translated = messages.get(key);
    if (translated === undefined) {
      problems.push(`${lang}.json: missing "${key}" (English: ${text})`);
    } else if (!translated.trim()) {
      problems.push(`${lang}.json: empty "${key}"`);
    } else if (params(translated) !== params(text)) {
      problems.push(
        `${lang}.json: "${key}" uses {{${params(translated)}}}, English uses {{${params(text)}}}`,
      );
    }
  }
  for (const key of messages.keys()) {
    if (!en.has(key)) {
      problems.push(`${lang}.json: "${key}" is not in en.json`);
    }
  }
}

const unescapeTemplate = (text) => text.replace(/\\(\\|`|\$\{)/g, "$1");
const compiled = new Map(
  [
    ...readFileSync(join(localeDir, "compiled-messages.ts"), "utf8").matchAll(
      /\$localize`:@@([^:]+):((?:[^`\\]|\\.)*)`/g,
    ),
  ].map(([, id, text]) => [id, unescapeTemplate(text)]),
);
const staleCompiled =
  [...en].filter(([key, text]) => compiled.get(key) !== text).length +
  [...compiled.keys()].filter((key) => !en.has(key)).length;
if (staleCompiled) {
  problems.push(
    `src/locale/compiled-messages.ts: ${staleCompiled} message(s) differ from en.json, run "${COMPILE_COMMAND}"`,
  );
}

for (const lang of locales) {
  const file = `messages.${lang}.xlf`;
  const ids = new Set(
    [
      ...readFileSync(join(localeDir, file), "utf8").matchAll(
        /<trans-unit id="([^"]+)"/g,
      ),
    ].map(([, id]) => id),
  );
  const missing = [...en.keys()].filter((key) => !ids.has(key)).length;
  if (missing) {
    problems.push(
      `src/locale/${file}: ${missing} message(s) missing, run "${COMPILE_COMMAND}"`,
    );
  }
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(
  `i18n: ${en.size} messages in ${locales.length + 1} languages, compiled files up to date`,
);
