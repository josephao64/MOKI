import { readFile, access, readdir } from "node:fs/promises";
import { execFileSync } from "node:child_process";
const html = await readFile("index.html", "utf8");
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
const repeated = ids.filter((id, index) => ids.indexOf(id) !== index);
if (repeated.length) throw new Error("IDs repetidos: " + repeated.join(", "));
for (const [, reference] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  if (reference.startsWith("#")) {
    if (!ids.includes(reference.slice(1)))
      throw new Error("Ancla inexistente: " + reference);
  } else if (!reference.startsWith("https://")) await access(reference);
}
for (const file of await readdir("assets/js"))
  execFileSync(process.execPath, ["--check", "assets/js/" + file]);
console.log(
  `HTML: ${ids.length} IDs únicos; anclas, archivos y sintaxis JavaScript correctos.`,
);
