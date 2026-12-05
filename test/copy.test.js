import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";

const read = (path) => readFileSync(path, "utf8");

test("public pages no longer claim the site has no analytics", () => {
  const home = read("index.html");
  const privacy = read("privacy/index.html");
  const llms = read("llms.txt");
  assert.equal(home.includes("no analytics"), false);
  assert.equal(privacy.includes("no analytics"), false);
  assert.match(privacy, /Analytics Engine/);
  assert.match(privacy, /no cookies/i);
  assert.match(llms, /Analytics Engine/);
  assert.equal(llms.includes("no forms, analytics, or trackers"), false);
});

test("free Level 1 PDF is the chapter file, not the Payhip manual", () => {
  const pages = ["index.html", "level-1/index.html", "book/index.html", "printables/index.html"];
  for (const path of pages) {
    const html = read(path);
    assert.match(html, /href="\/level-1\/level-1-spark\.pdf"/, path);
    assert.match(html, /data-measure-event="level1_pdf_click"/, path);
  }
  const lesson = read("level-1/index.html");
  assert.match(lesson, /data-measure-visit="level1_visit"/);
  assert.match(lesson, /not the 178-page manual/);
  assert.match(lesson, /href="https:\/\/payhip\.com\/b\/tlxyB"/);
  assert.match(lesson, /get it by email from our shop/);
  assert.equal(lesson.includes('href="https://payhip.com/b/6KDfn" download'), false);
  for (const path of [
    "real-code-quest/real-code-quest-level-1.pdf",
    "pocket-games/pocket-games-level-1.pdf",
    "level-1/level-1-spark.pdf",
  ]) {
    const bytes = readFileSync(path);
    assert.equal(bytes.subarray(0, 5).toString(), "%PDF-", path);
    assert.ok(bytes.length > 1000, path);
  }
});

test("funding page is cautious and listed for parents", () => {
  const page = read("funding/index.html");
  const sitemap = read("sitemap.xml");
  const llms = read("llms.txt");
  const book = read("book/index.html");
  const home = read("index.html");
  assert.match(page, /FAQPage/);
  assert.match(page, /can't guarantee eligibility/);
  assert.match(page, /178 pages/);
  assert.match(page, /10 levels/);
  assert.match(page, /ages 9–13/);
  assert.match(page, /https:\/\/www\.amazon\.com\/dp\/B0HQDMJ24G/);
  assert.match(page, /https:\/\/payhip\.com\/b\/6KDfn/);
  assert.match(page, /https:\/\/payhip\.com\/b\/NsL1H/);
  assert.match(page, /https:\/\/levelupmakers\.com\/level-1\//);
  assert.equal(page.includes("grandmother"), false);
  assert.equal(page.includes("grandson"), false);
  assert.match(sitemap, /https:\/\/levelupmakers\.com\/funding\//);
  assert.match(llms, /https:\/\/levelupmakers\.com\/funding\//);
  assert.match(book, /href="\/funding\/"/);
  assert.match(home, /href="\/funding\/"/);
  for (const path of ["index.html", "book/index.html", "contact/index.html", "404.html"]) {
    assert.match(read(path), /href="\/funding\/">ESA or charter funds</, path);
  }
});

test("star catcher practice file is a free download with import steps", () => {
  const page = read("star-catcher/index.html");
  const body = page.split("<footer>")[0];
  const sitemap = read("sitemap.xml");
  const home = read("index.html");
  const png = readFileSync("downloads/star-catcher-practice.png");
  assert.match(page, /href="\/downloads\/star-catcher-practice\.png" download="star-catcher-practice\.png"/);
  assert.match(page, /Import File/);
  assert.match(page, /arcade\.makecode\.com/);
  assert.match(page, /Level Up 2: Real Code Quest/);
  assert.match(page, /drag the PNG onto the MakeCode editor/);
  assert.equal(body.includes("$"), false);
  assert.equal(body.includes("grandmother"), false);
  assert.equal(body.includes("grandson"), false);
  assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert.match(sitemap, /https:\/\/levelupmakers\.com\/star-catcher\//);
  assert.match(sitemap, /https:\/\/levelupmakers\.com\/downloads\/star-catcher-practice\.png/);
  assert.match(home, /href="\/star-catcher\/"/);
  for (const path of ["index.html", "level-1/index.html", "book/index.html", "404.html", "real-code-quest/index.html", "pocket-games/index.html"]) {
    assert.match(read(path), /href="\/star-catcher\/">Star Catcher</, path);
  }
});

test("coming soon books are listed and link the Star Catcher practice file", () => {
  const quest = read("real-code-quest/index.html");
  const pocket = read("pocket-games/index.html");
  const home = read("index.html");
  const book = read("book/index.html");
  const sitemap = read("sitemap.xml");
  const llms = read("llms.txt");
  for (const html of [quest, pocket]) {
    assert.match(html, /href="\/level-1\/"/);
    assert.match(html, /href="\/level-1\/level-1-spark\.pdf"/);
    assert.match(html, /data-measure-event="level1_pdf_click"/);
    assert.match(html, /hello@levelupmakers\.com/);
    assert.match(html, /href="\/contact\/"/);
    assert.match(html, /href="\/star-catcher\/"/);
    assert.equal(html.includes("<form"), false);
    assert.equal(html.includes("<video"), false);
    assert.equal(html.includes("grandmother"), false);
    assert.equal(html.includes("grandson"), false);
    assert.equal(html.includes("level-up-promo"), false);
  }
  assert.match(quest, /Available now/);
  assert.match(quest, /\$19/);
  assert.match(quest, /\$35\.99/);
  assert.match(quest, /https:\/\/www\.amazon\.com\/dp\/B0HT7JZTCH/);
  assert.match(quest, /https:\/\/payhip\.com\/b\/yoQFe/);
  assert.match(quest, /https:\/\/schema\.org\/InStock/);
  assert.match(quest, /rel="noopener"/);
  assert.match(quest, /Godot 4/);
  assert.match(quest, /GDScript/);
  assert.match(quest, /Chromebook/);
  assert.match(quest, /JavaScript/);
  assert.match(quest, /Python/);
  assert.match(quest, /Star Catcher/);
  assert.match(quest, /266 pages/);
  assert.equal(quest.includes("Coming soon"), false);
  assert.equal(quest.includes("not for sale yet"), false);
  assert.equal(quest.includes("Planned"), false);
  assert.equal(quest.includes("PreOrder"), false);
  assert.equal(quest.includes('data-measure-event="notify_click"'), false);
  assert.match(pocket, /GB Studio/);
  assert.match(pocket, /Price coming soon/);
  assert.match(pocket, /Windows, Mac, or Linux/);
  assert.match(pocket, /ten levels/i);
  assert.match(home, /href="\/real-code-quest\/"/);
  assert.match(home, /href="\/pocket-games\/"/);
  assert.match(home, /href="\/star-catcher\/"/);
  assert.match(book, /href="\/real-code-quest\/"/);
  assert.match(book, /href="\/pocket-games\/"/);
  assert.match(sitemap, /https:\/\/levelupmakers\.com\/real-code-quest\//);
  assert.match(sitemap, /https:\/\/levelupmakers\.com\/pocket-games\//);
  assert.match(llms, /https:\/\/levelupmakers\.com\/real-code-quest\//);
  assert.match(llms, /https:\/\/levelupmakers\.com\/pocket-games\//);
  assert.match(llms, /https:\/\/levelupmakers\.com\/star-catcher\//);
  assert.equal(llms.includes("That file is not on this site yet"), false);
  assert.equal(read("terms/index.html").includes("Level Up 2 and Level Up 3 are coming soon, and they do not have prices yet."), false);
  assert.equal(read("refunds/index.html").includes("Level Up 2 and Level Up 3 do not have prices yet."), false);
  const terms = read("terms/index.html");
  const refunds = read("refunds/index.html");
  assert.match(terms, /Last updated: December 5, 2026/);
  assert.match(terms, /https:\/\/www\.amazon\.com\/dp\/B0HT7JZTCH/);
  assert.match(terms, /https:\/\/payhip\.com\/b\/yoQFe/);
  assert.match(terms, /\$35\.99/);
  assert.match(refunds, /Last updated: December 5, 2026/);
  assert.match(refunds, /https:\/\/www\.amazon\.com\/dp\/B0HT7JZTCH/);
  assert.match(refunds, /https:\/\/payhip\.com\/b\/yoQFe/);
  assert.match(refunds, /\$35\.99/);
  const step2 = home.split("Step 2")[1].split("Step 3")[0];
  assert.match(step2, /Available now/);
  assert.match(step2, /\$35\.99/);
  assert.match(step2, /B0HT7JZTCH/);
  assert.match(step2, /yoQFe/);
  assert.match(step2, /Blorp/);
  assert.match(step2, /Version 1\.0/);
  assert.match(step2, /optional bonus second world/);
  assert.equal(step2.includes("3-level"), false);
  assert.equal(step2.includes("grappling"), false);
  assert.equal(step2.includes("new move"), false);
  assert.equal(/not for sale/i.test(step2), false);
  assert.equal(/[Pp]lanned/.test(step2), false);
  assert.match(quest, /Blorp/);
  assert.match(quest, /Version 1\.0/);
  assert.match(quest, /optional bonus second world/);
  assert.equal(quest.includes("3-level platformer"), false);
  assert.equal(quest.includes("grappling vine"), false);
  assert.equal(quest.includes("new move"), false);
  assert.match(llms, /Blorp/);
  assert.match(llms, /Version 1\.0/);
  assert.equal(llms.includes("grappling vine"), false);
  assert.match(home, /3-level original platformer in MakeCode Arcade/);
  assert.match(llms, /B0HT7JZTCH/);
  assert.match(llms, /yoQFe/);
  assert.equal(llms.includes("Planned paperback $34.99"), false);
});

test("Books is the nav label and the book page lists all three manuals", () => {
  const pages = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = `${dir}/${entry.name}`;
      if (entry.isDirectory()) {
        if (entry.name === "archive" || entry.name.startsWith(".")) continue;
        walk(path);
      } else if (entry.name.endsWith(".html")) {
        pages.push(path);
      }
    }
  };
  walk(".");
  let checked = 0;
  for (const path of pages) {
    const html = read(path);
    if (!html.includes('<nav aria-label="Primary">')) continue;
    const header = html.split("<main")[0];
    const footer = html.split("<footer>")[1] || "";
    assert.match(header, /<nav aria-label="Primary">[\s\S]*href="\/book\/"(?: aria-current="page")?>Books<\/a>/, path);
    assert.equal(header.includes(">The book<"), false, path);
    assert.match(footer, /href="\/book\/"(?: aria-current="page")?>Books<\/a>/, path);
    checked += 1;
  }
  assert.ok(checked >= 15);
  const book = read("book/index.html");
  const listing = book.split('id="books"')[1].split('id="buy"')[0];
  assert.match(listing, /Available now/);
  assert.match(listing, /Level Up: Make Your First Game with AI/);
  assert.match(listing, /\$34\.99/);
  assert.match(listing, /\$15/);
  assert.match(listing, /\$29/);
  assert.match(listing, /Coming soon/);
  assert.match(listing, /href="\/real-code-quest\/"/);
  assert.match(listing, /Level Up 2: Real Code Quest/);
  assert.match(listing, /\$19/);
  assert.match(listing, /\$35\.99/);
  assert.match(listing, /Paperback and PDF/);
  const questCard = listing.split('<article class="card epic">')[1].split("</article>")[0];
  assert.match(questCard, /Available now/);
  assert.match(questCard, /Level Up 2: Real Code Quest/);
  assert.equal(/not for sale/i.test(questCard), false);
  assert.equal(/[Cc]oming soon/.test(questCard), false);
  assert.equal(/[Pp]lanned/.test(questCard), false);
  assert.match(listing, /href="\/pocket-games\/"/);
  assert.match(listing, /Level Up Makers: Pocket Games/);
  assert.match(listing, /Price coming soon/);
  assert.match(listing, /not for sale yet/i);
  assert.equal(listing.includes("Loot Drop"), false);
  assert.equal(listing.includes("grandmother"), false);
});

test("home page lists every free download and keeps the click counters", () => {
  const home = read("index.html");
  const section = home.split('id="downloads"')[1].split('id="about"')[0];
  assert.match(section, /Free downloads/);
  assert.match(section, /href="\/level-1\/"/);
  assert.match(section, /href="\/level-1\/level-1-spark\.pdf" download="Level-Up-Level-1-Spark\.pdf" data-measure-event="level1_pdf_click"/);
  assert.match(section, /Coming soon/);
  assert.match(section, /Level Up 2: Real Code Quest<\/a> is available now/);
  assert.match(section, /\$35\.99/);
  assert.match(section, /\$19/);
  assert.equal(section.includes("not for sale yet"), false);
  assert.match(section, /href="\/real-code-quest\/"/);
  assert.match(section, /href="\/real-code-quest\/real-code-quest-level-1\.pdf" download="Real-Code-Quest-Level-1\.pdf" data-measure-event="real_code_quest_level1_pdf_click"/);
  assert.match(section, /href="\/pocket-games\/"/);
  assert.match(section, /Price coming soon/);
  assert.match(section, /href="\/pocket-games\/pocket-games-level-1\.pdf" download="Pocket-Games-Level-1\.pdf" data-measure-event="pocket_games_level1_pdf_click"/);
  assert.match(section, /href="\/star-catcher\/"/);
  assert.match(section, /href="\/downloads\/star-catcher-practice\.png" download="star-catcher-practice\.png"/);
  assert.match(section, /href="\/real-code-quest\/#practice"/);
  assert.match(read("real-code-quest/index.html"), /<h2 id="practice">Practice files<\/h2>/);
  const names = [
    "hero.png",
    "level-05-starter.zip",
    "level-05-finished.zip",
    "level-06-starter.zip",
    "level-06-finished.zip",
    "level-07-starter.zip",
    "level-07-finished.zip",
    "level-08-starter.zip",
    "level-08-finished.zip",
    "level-09-starter.zip",
    "level-09-finished.zip",
    "level-10-starter.zip",
    "level-10-finished.zip",
  ];
  for (const name of names) {
    const href = `/downloads/real-code-quest/${name}`.replaceAll(".", "\\.");
    const file = name.replaceAll(".", "\\.");
    assert.match(section, new RegExp(`href="${href}" download="${file}"`), name);
  }
  assert.equal(section.includes("Loot Drop"), false);
  assert.equal(section.includes("grandmother"), false);
  const measure = read("assets/measure.js");
  assert.match(measure, /new URLSearchParams\(location\.search\)\.get\("from"\)/);
  assert.match(measure, /url\.searchParams\.delete\("from"\)/);
  assert.match(home, /src="\/assets\/measure\.js"/);
});

test("classified link is a path to the free chapter and is not in the sitemap", () => {
  const ad = read("from/homeschool-classifieds/index.html");
  const sitemap = read("sitemap.xml");
  const robots = read("robots.txt");
  assert.match(ad, /\/level-1\/#homeschool-classifieds/);
  assert.match(ad, /noindex/);
  assert.equal(sitemap.includes("/from/homeschool-classifieds"), false);
  assert.match(sitemap, /level-1-spark\.pdf/);
  assert.match(robots, /Disallow: \/from\//);
  assert.match(robots, /Disallow: \/api\//);
});

test("real code quest practice files are free downloads", () => {
  const page = read("real-code-quest/index.html");
  const body = page.split("<footer>")[0];
  const sitemap = read("sitemap.xml");
  const llms = read("llms.txt");
  const names = [
    "hero.png",
    "level-05-starter.zip",
    "level-05-finished.zip",
    "level-06-starter.zip",
    "level-06-finished.zip",
    "level-07-starter.zip",
    "level-07-finished.zip",
    "level-08-starter.zip",
    "level-08-finished.zip",
    "level-09-starter.zip",
    "level-09-finished.zip",
    "level-10-starter.zip",
    "level-10-finished.zip",
  ];
  for (const name of names) {
    const href = `/downloads/real-code-quest/${name}`;
    const escapedHref = href.replaceAll(".", "\\.");
    const escapedName = name.replaceAll(".", "\\.");
    assert.match(page, new RegExp(`href="${escapedHref}" download="${escapedName}"`), name);
    assert.match(sitemap, new RegExp(`https://levelupmakers\\.com${escapedHref}`), name);
    const bytes = readFileSync(`downloads/real-code-quest/${name}`);
    if (name.endsWith(".png")) {
      assert.equal(bytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", name);
    } else {
      assert.equal(bytes.subarray(0, 2).toString(), "PK", name);
    }
    assert.ok(bytes.length > 100, name);
  }
  assert.match(page, /Practice files/);
  assert.match(page, /href="\/star-catcher\/"/);
  assert.match(llms, /downloads\/real-code-quest/);
  assert.equal(body.includes("grandmother"), false);
  assert.equal(body.includes("grandson"), false);
});

test("facebook and level 1 share cards are set, and public text does not name Loot Drop", () => {
  const share = "https://levelupmakers.com/assets/share.png";
  const facebook = read("from/facebook/index.html");
  const level1 = read("level-1/index.html");
  for (const [path, html] of [["from/facebook/index.html", facebook], ["level-1/index.html", level1]]) {
    assert.match(html, /property="og:title"/, path);
    assert.match(html, /property="og:description"/, path);
    assert.match(html, /property="og:image" content="https:\/\/levelupmakers\.com\/assets\/share\.png"/, path);
    assert.match(html, /property="og:url"/, path);
    assert.match(html, /property="og:type" content="website"/, path);
    assert.match(html, /name="twitter:card" content="summary_large_image"/, path);
  }
  assert.match(facebook, /rel="canonical" href="https:\/\/levelupmakers\.com\/"/);
  assert.match(facebook, /property="og:url" content="https:\/\/levelupmakers\.com\/"/);
  assert.match(facebook, /http-equiv="refresh" content="0; url=\/\?from=facebook"/);
  assert.match(facebook, /location\.replace\("\/\?from=facebook"\)/);
  assert.match(level1, /property="og:url" content="https:\/\/levelupmakers\.com\/level-1\/"/);
  const png = readFileSync("assets/share.png");
  assert.equal(png.subarray(1, 4).toString(), "PNG");
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);

  const skipDir = new Set([".git", "node_modules", "test", "worker", "functions", "scripts"]);
  const skipFile = new Set(["README.md", "MEASUREMENT.md"]);
  const textExt = new Set([".html", ".txt", ".xml", ".css", ".js", ".svg", ".md", ".json"]);
  const brand = /loot[\s-]?drop/i;
  const htmlPages = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (skipDir.has(entry.name)) continue;
      const path = dir === "." ? entry.name : `${dir}/${entry.name}`;
      if (entry.isDirectory()) {
        walk(path);
        continue;
      }
      if (skipFile.has(entry.name)) continue;
      const ext = entry.name.slice(entry.name.lastIndexOf("."));
      if (!textExt.has(ext)) continue;
      const text = read(path);
      assert.equal(brand.test(text), false, path);
      if (ext === ".html") htmlPages.push(path);
    }
  };
  walk(".");
  assert.ok(htmlPages.includes("from/facebook/index.html"));
  assert.ok(htmlPages.includes("level-1/index.html"));
  for (const path of htmlPages) {
    assert.match(read(path), /property="og:image" content="https:\/\/levelupmakers\.com\//, path);
  }
  assert.equal(share.startsWith("https://levelupmakers.com/"), true);
});

function webpSize(buf) {
  assert.equal(buf.subarray(0, 4).toString(), "RIFF");
  assert.equal(buf.subarray(8, 12).toString(), "WEBP");
  const chunk = buf.subarray(12, 16).toString();
  if (chunk === "VP8X") {
    return [1 + buf.readUIntLE(24, 3), 1 + buf.readUIntLE(27, 3)];
  }
  if (chunk === "VP8 ") {
    const start = buf.indexOf(Buffer.from([0x9d, 0x01, 0x2a]));
    assert.ok(start >= 0);
    return [buf.readUInt16LE(start + 3) & 0x3fff, buf.readUInt16LE(start + 5) & 0x3fff];
  }
  if (chunk === "VP8L") {
    const bits = buf.readUInt32LE(21);
    return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
  }
  assert.fail(`unexpected webp chunk ${chunk}`);
}

test("site footer lists current prices for both books", () => {
  const pages = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = dir === "." ? entry.name : `${dir}/${entry.name}`;
      if (entry.isDirectory()) {
        if (entry.name === "archive" || entry.name.startsWith(".")) continue;
        walk(path);
      } else if (entry.name.endsWith(".html")) {
        pages.push(path);
      }
    }
  };
  walk(".");
  let footers = 0;
  for (const path of pages) {
    const html = read(path);
    if (!html.includes("<footer>")) continue;
    const footer = html.split("<footer>")[1];
    footers += 1;
    assert.match(footer, /<em>Level Up: Make Your First Game with AI<\/em>/, path);
    assert.match(footer, /href="https:\/\/www\.amazon\.com\/dp\/B0HQDMJ24G" rel="noopener">paperback is \$34\.99 on Amazon<\/a>/, path);
    assert.match(footer, /href="https:\/\/payhip\.com\/b\/6KDfn" rel="noopener">PDF is \$15 for immediate download<\/a>/, path);
    assert.match(footer, /<a href="\/real-code-quest\/"><em>Level Up 2: Real Code Quest<\/em><\/a>/, path);
    assert.match(footer, /href="https:\/\/www\.amazon\.com\/dp\/B0HT7JZTCH" rel="noopener">paperback is \$35\.99 on Amazon<\/a>/, path);
    assert.match(footer, /href="https:\/\/payhip\.com\/b\/yoQFe" rel="noopener">PDF is \$19 for immediate download<\/a>/, path);
    assert.match(footer, /Contact: <a href="\/contact\/">hello@levelupmakers\.com<\/a>/, path);
  }
  assert.ok(footers >= 20);
  const books = read("books/index.html");
  assert.match(books, /noindex, nofollow/);
  assert.match(books, /rel="canonical" href="https:\/\/levelupmakers\.com\/book\/"/);
  assert.match(books, /http-equiv="refresh" content="0; url=\/book\/"/);
  assert.match(books, /location\.replace\("\/book\/"\)/);
  assert.match(books, /<a href="\/book\/">Continue<\/a>/);
  assert.equal(read("sitemap.xml").includes("/books/"), false);
});

test("grok build lesson figures print on white paper without stretching dark shots", () => {
  const css = read("assets/style.css");
  assert.match(css, /\.shot--dark img\{width:auto;max-width:min\(420px,100%\)\}/);
  assert.equal(css.includes("max-width:3in"), false);
  const screenDark = css.match(/\.shot--dark img\{width:auto;[^}]*\}/);
  assert.ok(screenDark);
  assert.equal(screenDark[0].includes("invert"), false);
  assert.match(css, /body\.jr \.shot,body\.jr \.shot-wide,body\.jr \.shot a\{overflow:visible!important;background:#fff!important\}/);
  const shotPrint = css.match(/@media print\{[\s\S]*?body\.jr \.shot img,body\.jr \.shot-wide img\{[^}]*\}/);
  assert.ok(shotPrint, "print rule for lesson figures");
  assert.match(shotPrint[0], /width:auto!important/);
  assert.match(shotPrint[0], /background:#fff!important/);
  assert.match(shotPrint[0], /border-radius:0!important/);
  assert.match(shotPrint[0], /border-color:#fff!important/);
  assert.match(shotPrint[0], /max-width:100%!important/);
  assert.equal(/(^|[^-\w])width:100%!important/.test(shotPrint[0]), false);
  assert.match(css, /body\.jr \.shot--dark a\{[^}]*width:100%!important/);
  assert.match(css, /body\.jr \.shot-wide\.shot--dark a\{width:6\.5in!important\}/);
  assert.match(css, /body\.jr \.shot--dark a\{[^}]*border:1px solid #d6d3d1!important/);
  assert.match(css, /body\.jr \.shot--dark img\{[^}]*filter:invert\(1\) hue-rotate\(180deg\)!important/);
  assert.match(css, /body\.jr code\{[^}]*background:#fff!important/);
  assert.match(css, /body\.jr code\{[^}]*border:1px solid #d6d3d1!important/);

  const setup = read("grok-build/setup/index.html");
  const dark = [
    "01-download-page-banner-annotated.webp",
    "03-signup-form-empty-annotated.webp",
    "04-signup-form-filled-annotated.webp",
    "05-cloudflare-verify-human-annotated.webp",
    "06-password-step-annotated.webp",
  ];
  assert.equal(setup.match(/shot--dark/g).length, dark.length);
  for (const name of dark) {
    const escaped = name.replaceAll(".", "\\.");
    assert.match(
      setup,
      new RegExp(`<figure class="shot(?: shot-wide)? shot--dark">\\s*<a href="[^"]*${escaped}"`),
      name,
    );
  }
  assert.equal(read("grok-build/lesson-1/index.html").includes("shot--dark"), false);
  assert.equal(read("grok-build/lesson-2/index.html").includes("shot--dark"), false);

  const crops = [
    ["grok-build/setup/index.html", "grok-build/images/lesson00/07-web-before-you-start-building-default-ON-annotated.webp", 672, 472, "The Before you Start Building screen, with the “Help improve Cursor for everyone” toggle still on, which is the default."],
    ["grok-build/setup/index.html", "grok-build/images/lesson00/08-web-before-you-start-building-toggled-OFF-annotated.webp", 672, 472, "The same screen after the grown-up turns the toggle off, with Continue marked."],
    ["grok-build/setup/index.html", "grok-build/images/lesson00/09-web-all-set-annotated.webp", 616, 701, "The You’re all set screen, with Return to Cursor marked."],
    ["grok-build/lesson-2/index.html", "grok-build/images/lesson02-print/10-game-running-annotated.webp", 1680, 1069, "Picnic Catch running in a web browser, with the score, tries, and the hint text overlapping the blanket marked."],
    ["grok-build/lesson-2/index.html", "grok-build/images/lesson02-print/10-game-over-annotated.webp", 1680, 1069, "The Game Over card, with “You caught 1 apple.” and the red Play again button marked."],
    ["grok-build/setup/index.html", "grok-build/images/lesson00-print/01-download-page-banner-annotated.webp", 521, 91, "The “Cursor is now Grok Build” banner at the top of cursor.com/download, marked in red."],
  ];
  for (const [page, src, width, height, alt] of crops) {
    const html = read(page);
    assert.match(html, new RegExp(`src="/${src}" width="${width}" height="${height}" alt="${alt.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`), src);
    assert.deepEqual(webpSize(readFileSync(src)), [width, height], src);
  }
});
