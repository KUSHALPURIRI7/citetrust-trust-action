import test from "node:test";
import assert from "node:assert/strict";
import { badgeMarkdown, badgeHtml, badgeColor, verifyUrl } from "../src/badge.js";

test("static badge markdown reads CiteTrust Trust Score X/12 and links to verification", () => {
  const md = badgeMarkdown("stripe.com", 10, 12, "static");
  assert.equal(md, "[![CiteTrust Trust Score 10/12](https://img.shields.io/badge/CiteTrust%20Trust%20Score-10%2F12-brightgreen)](https://kushalpuriri7.github.io/citetrust-badge/verify.html?domain=stripe.com)");
});

test("endpoint badge uses the badge site JSON", () => {
  assert.match(badgeMarkdown("github.com", 9, 12, "endpoint"), /img\.shields\.io\/endpoint\?url=https%3A%2F%2Fkushalpuriri7\.github\.io%2Fcitetrust-badge%2Fdata%2Fgithub\.com\.json/);
});

test("html badge has alt text", () => {
  assert.match(badgeHtml("example.com", 4, 12, "static"), /alt="CiteTrust Trust Score 4\/12"/);
});

test("colors", () => {
  assert.equal(badgeColor(11), "brightgreen");
  assert.equal(badgeColor(7), "yellow");
  assert.equal(badgeColor(2), "red");
});

test("verify url encodes domain", () => {
  assert.equal(verifyUrl("example.com"), "https://kushalpuriri7.github.io/citetrust-badge/verify.html?domain=example.com");
});
