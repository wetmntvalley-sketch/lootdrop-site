import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (path) => readFileSync(path, "utf8");
const pages = [
  "course/index.html",
  "course/lesson-1/index.html",
  "course/privacy/index.html",
  "course/data-retention/index.html",
];

test("course preview pages are light, untracked, and use the site's course styles", () => {
  for (const path of pages) {
    const html = read(path);
    assert.match(html, /<body class="jr course/, path);
    assert.match(html, /href="\/assets\/course\.css"/, path);
    assert.match(html, /<meta name="robots" content="noindex, nofollow">/, path);
    assert.equal(html.includes("measure.js"), false, path + " should not load the visit counter");
    assert.match(html, /href="\/course\/privacy\/">Course privacy notice</, path);
  }
});

test("course landing page shows the locked prices with coming-soon buttons only", () => {
  const html = read("course/index.html");
  for (const price of ["$12", "$9", "$75", "$139"]) assert.ok(html.includes(price), price);
  assert.match(html, /first month is free/);
  assert.equal((html.match(/<button class="btn" type="button" disabled>Coming soon<\/button>/g) || []).length, 4);
  const payhip = html.match(/payhip\.com[^"']*/g) || [];
  for (const link of payhip) assert.ok(["payhip.com/b/6KDfn", "payhip.com/b/yoQFe"].includes(link), "unexpected Payhip link: " + link);
  assert.match(html, /https:\/\/payhip\.com\/b\/6KDfn/);
  assert.match(html, /https:\/\/www\.amazon\.com\/dp\/B0HQDMJ24G/);
  assert.match(html, /href="\/course\/lesson-1\/"/);
  assert.match(html, /href="\/course\/data-retention\/"/);
});

test("course privacy notice names the operator and lists the support phone number", () => {
  const html = read("course/privacy/index.html");
  assert.match(html, /Tomeware LLC, doing business as Level Up Makers/);
  assert.match(html, /125 W Main #293, Midway, UT 84049-8001/);
  assert.match(html, /hello@levelupmakers\.com/);
  assert.match(html, /<a href="tel:\+14357098189">\(435\) 709-8189<\/a>/);
  assert.match(html, /href="\/course\/data-retention\/"/);
  assert.equal(html.includes("QUESTION"), false);
  assert.equal(/certif/i.test(html), false);
  const retention = read("course/data-retention/index.html");
  assert.match(retention, /<strong>30 days<\/strong> after the subscription ends/);
  assert.equal(retention.includes("QUESTION"), false);
  assert.equal(retention.includes("Build note"), false);
});

test("sample lesson embeds MakeCode in controller mode with a new-tab fallback", () => {
  const html = read("course/lesson-1/index.html");
  const js = read("assets/course-lesson.js");
  assert.match(html, /id="editor"/);
  assert.match(js, /\?controller=1/);
  assert.match(js, /ev\.origin !== ORIGIN/);
  assert.match(html, /Open in MakeCode \(new tab\)/);
  assert.match(html, /don't save back to this lesson/);
  assert.match(html, /sign-in doesn't work inside the editor/);
  assert.equal(/allow="[^"]*(camera|microphone)/.test(html), false);
});

test("course pages follow the wording rules", () => {
  for (const path of pages) {
    const text = read(path).replace(/btn-ghost/g, "");
    assert.equal(/\bkids?\b/i.test(text), false, path);
    assert.equal(/ghost|spooky|magic|wand|\bfox/i.test(text), false, path);
    assert.equal(/grandson/i.test(text), false, path);
  }
});
