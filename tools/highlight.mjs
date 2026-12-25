// Colours the code blocks of the pages in place; the site itself needs no build.
// Run after editing any code block (safe to run again):
//   pnpm dlx --package shiki node tools/highlight.mjs
// or point SHIKI at an installed copy of shiki.
import { readFileSync, writeFileSync } from "node:fs";
import { delimiter, dirname, join } from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

// `pnpm dlx` puts <temp>/node_modules/.bin on PATH: look for shiki next to it.
function findShiki() {
  if (process.env.SHIKI) return join(process.env.SHIKI, "dist/index.mjs");
  for (const dir of process.env.PATH.split(delimiter)) {
    if (!dir.endsWith(join("node_modules", ".bin"))) continue;
    try { return createRequire(join(dirname(dir), "_.js")).resolve("shiki"); } catch { /* next one */ }
  }
  throw new Error("shiki not found, see the top of this file");
}
const { codeToTokens, createCssVariablesTheme } = await import(pathToFileURL(findShiki()));

const theme = createCssVariablesTheme({ name: "vars", variablePrefix: "--" });
// Token kind -> CSS class (assets/style.css). Other kinds keep the text colour.
const CLASSES = {
  "token-comment": "c",
  "token-keyword": "k",
  "token-string": "s",
  "token-string-expression": "s",
  "token-function": "f",
  "token-constant": "n",
};

const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const unescape = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");

function language(code) {
  if (code.startsWith("<")) return "html";
  return /^(pnpm|claude|curl|cd) /.test(code) ? "bash" : "ts";
}

async function highlight(code) {
  // A block may start with a shell command and go on with TypeScript after a blank line.
  const parts = code.split("\n\n");
  const chunks = [];
  for (const part of parts) {
    const lang = language(part);
    const last = chunks.at(-1);
    if (last?.lang === lang) last.code += "\n\n" + part;
    else chunks.push({ lang, code: part });
  }
  const html = [];
  for (const chunk of chunks) {
    const { tokens } = await codeToTokens(chunk.code, { lang: chunk.lang, theme });
    html.push(tokens.map((line) => line.map(({ content, color }) => {
      const name = CLASSES[color?.match(/--([\w-]+)/)?.[1]];
      const [, space, text] = content.match(/^(\s*)([\s\S]*)$/);
      return name && text ? `${space}<span class="${name}">${escape(text)}</span>` : escape(content);
    }).join("")).join("\n"));
  }
  return html.join("\n\n");
}

for (const file of ["index.html", "ru/index.html"]) {
  const path = new URL("../" + file, import.meta.url);
  const page = readFileSync(path, "utf8");
  const pieces = page.split(/(<pre><code>[\s\S]*?<\/code><\/pre>)/);
  for (let i = 1; i < pieces.length; i += 2) {
    const code = unescape(pieces[i].replace(/<[^>]+>/g, ""));
    pieces[i] = `<pre><code>${await highlight(code)}</code></pre>`;
  }
  writeFileSync(path, pieces.join(""));
}
