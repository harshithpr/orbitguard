import { cp, mkdir, copyFile, rm } from "node:fs/promises";

await rm("dist", { recursive: true, force: true });
await mkdir("dist", { recursive: true });

await copyFile("index.html", "dist/index.html");
await copyFile("styles.css", "dist/styles.css");
// Keep Google's ownership verification available across deployments.
await copyFile("google22da4808f8861b99.html", "dist/google22da4808f8861b99.html");

await cp("src", "dist/src", { recursive: true });
await cp("data", "dist/data", { recursive: true });
await cp("public", "dist/public", { recursive: true });
await cp("docs", "dist/docs", { recursive: true });
await cp("guides", "dist/guides", { recursive: true });
await rm("dist/src/.DS_Store", { force: true });

try {
  await copyFile("logo.png", "dist/logo.png");
} catch {}

try {
  await copyFile("README.md", "dist/README.md");
} catch {}

try {
  await copyFile("robots.txt", "dist/robots.txt");
} catch {}

try {
  await copyFile("sitemap.xml", "dist/sitemap.xml");
} catch {}

console.log("Static site copied to dist/");
