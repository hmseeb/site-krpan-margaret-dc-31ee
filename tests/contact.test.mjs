// Guards the contact path: no form that collects data without delivering it (OPS-67),
// and every call-to-action dials the practice line instead of promising a call back.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const start = html.indexOf('<section class="section" id="contact">');
const end = html.indexOf("</section>", start) + "</section>".length;
const contact = html.slice(start, end);

const TEL = 'href="tel:+18183880769"';

test("contact section exists", () => {
  assert.ok(start > 0 && end > start);
});

test("the page collects no visitor data anywhere", () => {
  assert.doesNotMatch(html, /<(form|input|textarea|select)\b/i);
  assert.doesNotMatch(html, /\baction=/i);
});

test("contact section makes no delivery or callback promise", () => {
  assert.doesNotMatch(contact, /reach the practice inbox|Leave your number|Request a call back using the form|Send Request/i);
});

test("contact section invites a call and links the verified practice line", () => {
  assert.match(contact, /Call us to book your visit\./);
  assert.match(contact, new RegExp(TEL.replace(/[+]/g, "\\+")));
  assert.match(contact, /\(818\) 388-0769/);
});

test("no call-to-action promises a call back or online booking", () => {
  assert.doesNotMatch(html, /call ?-?back|request a call|book online|online booking|send your details/i);
});

test("every call-to-action button and the floating button dial the practice", () => {
  const ctas = [...html.matchAll(/<a[^>]*class="(?:btn[^"]*|call-fab)"[^>]*>/g)].map((m) => m[0]);
  assert.ok(ctas.length >= 8, `expected the site's CTAs, found ${ctas.length}`);
  for (const cta of ctas) {
    // Ghost buttons are in-page navigation to other sections, not calls to action.
    if (/href="#(services|visit)"/.test(cta)) continue;
    assert.ok(cta.includes(TEL), `CTA does not dial the practice: ${cta}`);
  }
  assert.match(html, /<a class="call-fab" href="tel:\+18183880769" aria-label="Call \(818\) 388-0769">/);
});

test("no form submit script remains", () => {
  const js = readFileSync(new URL("../script.js", import.meta.url), "utf8");
  assert.doesNotMatch(js, /addEventListener\(\s*'submit'|getElementById\('contactForm'\)/);
});
