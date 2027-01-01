// CiteTrust Trust Score GitHub Action entry point.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { scan, normalizeDomain } from "../scanner/src/scanner.js";
import { formatMarkdown, formatTerminal, grade } from "../scanner/src/report.js";
import { badgeMarkdown, badgeHtml, verifyUrl } from "./badge.js";

const here = path.dirname(fileURLToPath(import.meta.url));
void here;

function setOutput(name, value) {
  if (!process.env.GITHUB_OUTPUT) { console.log("output " + name + "=" + value); return; }
  const delim = "citetrust_" + Math.random().toString(36).slice(2);
  fs.appendFileSync(process.env.GITHUB_OUTPUT, name + "<<" + delim + "\n" + value + "\n" + delim + "\n");
}

function fail(msg, code = 2) {
  console.error("::error::" + msg);
  process.exit(code);
}

const rawDomain = (process.env.CITETRUST_DOMAIN || "").trim();
const failRaw = (process.env.CITETRUST_FAIL_UNDER || "0").trim() || "0";
const style = ((process.env.CITETRUST_BADGE_STYLE || "static").trim() || "static").toLowerCase();

if (!rawDomain) fail("Input 'domain' is required, for example stripe.com.");
const failUnder = Number(failRaw);
if (!Number.isInteger(failUnder) || failUnder < 0 || failUnder > 12) fail("Input 'fail-under' must be an integer from 0 to 12, got '" + failRaw + "'.");
if (style !== "endpoint" && style !== "static") fail("Input 'badge-style' must be 'endpoint' or 'static', got '" + style + "'.");

let domain;
try { domain = normalizeDomain(rawDomain).host.replace(/^www\./, ""); }
catch (e) { fail(e.message); }

let result;
try { result = await scan(domain); }
catch (e) { fail("Scan failed: " + e.message); }

process.stdout.write(formatTerminal(result, { color: false }));

const score = result.reachable ? result.score : 0;
const max = result.maxScore || 12;
const md = result.reachable ? badgeMarkdown(result.domain, score, max, style) : "";
const html = result.reachable ? badgeHtml(result.domain, score, max, style) : "";

let summary = formatMarkdown(result, { badge: false });
if (result.reachable) {
  const lines = summary.split("\n");
  // Insert the linked CiteTrust badge right under the heading.
  lines.splice(2, 0, md, "");
  summary = lines.join("\n");
  summary += "\n**Badge for your README**\n\n```markdown\n" + md + "\n```\n\n";
  summary += "Verify this score: <" + verifyUrl(result.domain) + ">\n\n";
  if (failUnder > 0) summary += "Threshold: fail-under " + failUnder + " (" + (score < failUnder ? "failed" : "passed") + ")\n\n";
}
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary + "\n");

setOutput("score", String(score));
setOutput("max", String(max));
setOutput("badge-markdown", md);
setOutput("badge-html", html);
setOutput("result-json", JSON.stringify(result));
setOutput("trust-center-json", String(Boolean(result.trustCenterFile && result.trustCenterFile.found)));

if (result.reachable) console.log("CiteTrust Trust Score for " + result.domain + ": " + score + "/" + max + " (" + grade(score) + ")");

if (!result.reachable) {
  fail(result.error || ("Could not reach " + domain), failUnder > 0 ? 1 : 3);
}
if (failUnder > 0 && score < failUnder) {
  fail("CiteTrust Trust Score " + score + "/" + max + " is below fail-under " + failUnder + ".", 1);
}
