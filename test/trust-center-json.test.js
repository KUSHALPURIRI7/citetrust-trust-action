import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

function run(found) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cta-"));
  try {
    const mock = path.join(dir, "mock.mjs");
    fs.writeFileSync(mock, [
      "const realTimeout = globalThis.setTimeout;",
      "globalThis.setTimeout = (fn, ms, ...args) => realTimeout(fn, 0, ...args);",
      "globalThis.fetch = async (input) => {",
      "  const p = new URL(String(input)).pathname;",
      "  if (p === '/') return new Response('<html><head><title>Example</title></head><body>Welcome to Example.</body></html>', { status: 200, headers: { 'content-type': 'text/html' } });",
      "  if (p === '/.well-known/trust-center.json' && process.env.MOCK_FOUND === '1') return new Response(JSON.stringify({ trust_center_version: '0.1', organization: { name: 'Example Corp' }, last_updated: '2027-01-01', certifications: [] }), { status: 200, headers: { 'content-type': 'application/json' } });",
      "  return new Response('<html><body>Not found</body></html>', { status: 404, headers: { 'content-type': 'text/html' } });",
      "};"
    ].join("\n"));
    const summary = path.join(dir, "summary.md");
    const output = path.join(dir, "output.txt");
    fs.writeFileSync(summary, ""); fs.writeFileSync(output, "");
    const r = spawnSync(process.execPath, ["--import", pathToFileURL(mock).href, path.join(root, "src", "run.js")], {
      encoding: "utf8", timeout: 20000,
      env: { ...process.env, MOCK_FOUND: found ? "1" : "0", CITETRUST_DOMAIN: "example.com", CITETRUST_FAIL_UNDER: "0", CITETRUST_BADGE_STYLE: "static", GITHUB_STEP_SUMMARY: summary, GITHUB_OUTPUT: output },
    });
    assert.equal(r.status, 0, r.stderr + r.stdout);
    return { summary: fs.readFileSync(summary, "utf8"), output: fs.readFileSync(output, "utf8") };
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

test("summary shows when /.well-known/trust-center.json exists", () => {
  const r = run(true);
  assert.match(r.summary, /trust-center\.json: Found at https:\/\/example\.com\/\.well-known\/trust-center\.json/);
  assert.match(r.output, /trust-center-json<<[^\n]+\ntrue\n/);
});

test("summary shows when /.well-known/trust-center.json is missing", () => {
  const r = run(false);
  assert.match(r.summary, /trust-center\.json: Not found/);
  assert.match(r.output, /trust-center-json<<[^\n]+\nfalse\n/);
});
