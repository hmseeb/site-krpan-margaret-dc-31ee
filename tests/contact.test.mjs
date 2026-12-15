// Guards the contact section: no form that collects data without delivering it (OPS-67).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const start = html.indexOf('<section class="section" id="contact">');
const end = html.indexOf("</section>", start) + "</section>".length;
const contact = html.slice(start, end);

test("contact section exists", () => {
  assert.ok(start > 0 && end > start);
});

test("contact section collects no visitor data", () => {
  assert.doesNotMatch(contact, /<(form|input|textarea|select)\b/i);
});

test("contact section makes no delivery or callback promise", () => {
  assert.doesNotMatch(contact, /reach the practice inbox|Leave your number|Request a call back using the form|Send Request/i);
});

test("contact section says online requests are unavailable and links the verified practice line", () => {
  assert.match(contact, /Online callback requests are unavailable\. Please contact the practice directly\./);
  assert.match(contact, /href="tel:\+18183880769"/);
  assert.match(contact, /\(818\) 388-0769/);
});

test("everything outside the contact section is unchanged", () => {
  const rest = createHash("sha256").update(html.slice(0, start) + html.slice(end)).digest("hex");
  assert.equal(rest, "5877b85a23108b1348964e337d325994c1d6617e7702480d368c679ee3c7c0d6");
});

test("form script stays inert when the form is absent", () => {
  const js = readFileSync(new URL("../script.js", import.meta.url), "utf8");
  assert.match(js, /if \(!form\) return;/);
});
