import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { tools, renderToolPage } from "./tool-pages.mjs";

const template = await readFile("index.html", "utf8");
const sitemap = await readFile("sitemap.xml", "utf8");
const routes = JSON.parse(await readFile("vercel.json", "utf8"));
assert(!routes.rewrites.some(route => route.source === "/(.*)"), "Unknown routes must not return the homepage");
for (const tool of tools) {
  const html = renderToolPage(template, tool);
  assert.equal(html, await readFile("dist/" + tool.slug + ".html", "utf8"), "Build output differs");
  assert(html.includes('data-entry-mode="' + tool.mode + '"'));
  assert(html.includes('class="mode-panel active" id="' + tool.mode + 'Mode"'));
  assert(html.includes('rel="canonical" href="https://orbitguard.space/' + tool.slug + '"'));
  assert(html.includes("<h1>" + tool.title.replaceAll("&", "&amp;") + "</h1>"));
  for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    assert(JSON.parse(match[1])["@context"]);
  }
  assert(sitemap.includes("/" + tool.slug + "</loc>"));
}
const sitemapEntries = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)];
assert.equal(sitemapEntries.length, 15, "All public pages must remain in the sitemap");
for (const match of sitemapEntries) {
  const url = new URL(match[1]);
  assert.equal(url.origin, "https://orbitguard.space", "Sitemap must use the custom domain");
  const path = url.pathname;
  const file = path === "/" ? "index.html" : path.endsWith("/") ? path.slice(1) + "index.html" : path.slice(1).includes(".") ? path.slice(1) : path.slice(1) + ".html";
  const html = await readFile("dist/" + file, "utf8");
  assert(html.includes('rel="canonical" href="https://orbitguard.space' + path + '"'), file);
  assert(html.includes("<h1>"), file);
  for (const block of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(block[1]);
}
assert((await readFile("dist/404.html", "utf8")).includes('content="noindex"'));
assert.equal(await readFile("dist/google22da4808f8861b99.html", "utf8"), await readFile("google22da4808f8861b99.html", "utf8"));
console.log("Static routes, metadata, schema, sitemap, 404 and Google verification passed.");
