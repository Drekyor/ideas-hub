import { readFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { test } from "node:test";
import assert from "node:assert/strict";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");

test("gli script JavaScript incorporati hanno sintassi valida", () => {
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter((match) => !/\bsrc\s*=/.test(match[1]) && match[2].trim());

  assert.ok(scripts.length > 0, "Nessuno script incorporato trovato");
  scripts.forEach((match, index) => {
    assert.doesNotThrow(
      () => new vm.Script(match[2], { filename: `index.html:inline-script-${index + 1}` }),
      `Errore di sintassi nello script incorporato ${index + 1}`,
    );
  });
});

test("gli ID HTML sono univoci e i collegamenti interni hanno una destinazione", () => {
  const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map((match) => match[1]);
  const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
  assert.deepEqual([...new Set(duplicates)], [], "Sono presenti ID duplicati");

  const anchors = [...html.matchAll(/href=["']#([^"']+)["']/g)].map((match) => match[1]);
  const missing = anchors.filter((id) => !ids.includes(id));
  assert.deepEqual(missing, [], "Sono presenti collegamenti interni senza destinazione");
});

test("i controlli di input hanno un'etichetta accessibile", () => {
  const labels = [...html.matchAll(/<label\b[^>]*\bfor=["']([^"']+)["']/gi)]
    .map((match) => match[1]);
  const controls = [...html.matchAll(/<(input|select|textarea)\b[^>]*>/gi)]
    .map((match) => match[0]);
  const missing = controls.filter((tag) => {
    const id = tag.match(/\bid=["']([^"']+)["']/i)?.[1];
    if (!id) return !/\baria-label=["'][^"']+["']/i.test(tag);
    return !labels.includes(id) && !/\baria-label=["'][^"']+["']/i.test(tag);
  });
  assert.deepEqual(missing, [], "Uno o più controlli non hanno un'etichetta accessibile");
});

test("la pagina include metadati essenziali e un link per saltare al contenuto", () => {
  assert.match(html, /<meta\s+name=["']description["']/i);
  assert.match(html, /class=["']skip-link["']/i);
  assert.match(html, /:focus-visible/);
});

test("le pagine informative collegate dal footer esistono e sono chiaramente bozze", async () => {
  const privacy = await readFile(new URL("../privacy.html", import.meta.url), "utf8");
  const community = await readFile(new URL("../community.html", import.meta.url), "utf8");
  const readme = await readFile(new URL("../README.md", import.meta.url), "utf8");

  assert.match(readme, /Funzionalità presenti nel ramo di sviluppo/);
  assert.match(readme, /npm install --prefix tests/);
  assert.match(readme, /L'esportazione JSON copre le idee attribuite all'account/);
  assert.match(html, /href=["']privacy\.html["']/);
  assert.match(html, /href=["']community\.html["']/);
  assert.match(privacy, /Bozza — non pubblicare senza revisione/);
  assert.match(community, /Bozza — richiede approvazione/);
  assert.match(privacy, /\[nome e cognome o organizzazione\]/);
  assert.match(privacy, /\[email dedicata\]|\[indirizzo email dedicato\]/);
});

test("l'esportazione dati è visibile nel profilo e dichiara il proprio ambito", () => {
  assert.match(html, /id=["']exportDataButton["']/);
  assert.match(html, /async function exportMyData\(\)/);
  assert.match(html, /format: "ideas-hub-export"/);
  assert.match(html, /where\("authorUid", "==", userAtStart\.uid\)/);
  assert.match(html, /collection\("projects"\)\.get\(\)/);
  assert.match(html, /Esportazione completata/);
});

test("il profilo mostra solo i dati dell'account autenticato e offre l'uscita", () => {
  assert.match(html, /id=["']profile["']/);
  assert.match(html, /id=["']profileName["']/);
  assert.match(html, /id=["']profileEmail["']/);
  assert.match(html, /id=["']profileProvider["']/);
  assert.match(html, /id=["']profileAuthButton["']/);
  assert.match(html, /id=["']exportDataButton["']/);
  assert.match(html, /async function exportMyData\(\)/);
  assert.match(html, /ideas-hub-export/);
  assert.match(html, /serializeFirestoreValue/);
  assert.match(html, /function updateProfilePanel\(user\)/);
  assert.match(html, /name\.textContent = user\.displayName/);
  assert.match(html, /email\.textContent = user\.email/);
  assert.match(html, /action\.onclick = logout/);
});

test("la coda moderazione è nascosta e richiede un claim esplicito", () => {
  assert.match(html, /id=["']moderationSection["'][^>]*hidden/);
  assert.match(html, /id=["']myIdeasList["']/);
  assert.match(html, /async function editMyIdea\(/);
  assert.match(html, /editButton\.textContent = "Modifica"/);
  assert.match(html, /where\("authorUid", "==", user\.uid\)/);
  assert.match(html, /authorUid: currentUser\.uid/);
  assert.match(html, /function watchModerationQueue\(user\)/);
  assert.match(html, /token\.claims\.moderator !== true/);
  assert.match(html, /function updateReportStatus\(reportId, status\)/);
  assert.match(html, /async function loadModerationTarget\(report, element\)/);
  assert.match(html, /contentPreview\.textContent/);
  assert.match(html, /reviewedBy: currentUser\.uid/);
});

test("la navigazione resta disponibile sui piccoli schermi", () => {
  assert.match(html, /@media\s*\(max-width:\s*760px\)[\s\S]*?\.nav-links\s*\{\s*display:\s*flex/i);
  assert.doesNotMatch(html, /@media\s*\(max-width:\s*760px\)[\s\S]*?\.nav-links\s*\{\s*display:\s*none/i);
});

test("i contenuti utente non vengono inseriti con innerHTML", () => {
  assert.doesNotMatch(html, /\.innerHTML\s*=/);
  assert.doesNotMatch(html, /\beval\s*\(/);
});


test("la build Cloudflare pubblica solo le pagine statiche previste", async () => {
  const root = fileURLToPath(new URL("../", import.meta.url));
  const script = fileURLToPath(new URL("../scripts/build-static.mjs", import.meta.url));
  const result = spawnSync(process.execPath, [script], { cwd: root, encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr || "Build statico non riuscito");

  const expected = ["index.html", "privacy.html", "community.html", "_headers"];
  for (const file of expected) {
    await readFile(new URL(`../dist/${file}`, import.meta.url), "utf8");
  }

  await assert.rejects(
    readFile(new URL("../dist/firestore.rules", import.meta.url), "utf8"),
  );
  await assert.rejects(
    readFile(new URL("../dist/DOMAIN_AND_DEPLOYMENT.md", import.meta.url), "utf8"),
  );
});

test("la configurazione Cloudflare usa build e directory di output isolata", async () => {
  const packageJson = JSON.parse(
    await readFile(new URL("../package.json", import.meta.url), "utf8"),
  );
  const headers = await readFile(new URL("../_headers", import.meta.url), "utf8");

  assert.equal(packageJson.scripts.build, "node scripts/build-static.mjs");
  assert.match(headers, /X-Content-Type-Options:\\s*nosniff/);
  assert.match(headers, /Referrer-Policy:\\s*strict-origin-when-cross-origin/);
  assert.match(headers, /X-Frame-Options:\\s*DENY/);
});
