import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const siteUrl = new URL(process.env.SITE_URL || "https://dsmar.com");

if (siteUrl.protocol !== "https:" || siteUrl.username || siteUrl.password) {
  throw new Error("SITE_URL must be a public HTTPS origin.");
}

const publicFiles = await readdir(path.join(projectRoot, "public"));
const keyFiles = publicFiles.filter((file) => /^[a-f0-9]{32}\.txt$/.test(file));

if (keyFiles.length !== 1) {
  throw new Error(`Expected one public IndexNow key file, found ${keyFiles.length}.`);
}

const key = keyFiles[0].slice(0, -4);
const publishedKey = (await readFile(path.join(projectRoot, "public", keyFiles[0]), "utf8")).trim();

if (publishedKey !== key) {
  throw new Error("The public IndexNow key file must contain the key in its filename.");
}

const sitemapUrl = new URL("/sitemap.xml", siteUrl.origin);
const sitemapResponse = await fetch(sitemapUrl);

if (!sitemapResponse.ok) {
  throw new Error(`Could not fetch sitemap (${sitemapResponse.status} ${sitemapResponse.statusText}).`);
}

const sitemap = await sitemapResponse.text();
const urls = [...new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) =>
  match[1].replaceAll("&amp;", "&").trim(),
))];

if (urls.length === 0) {
  throw new Error("The sitemap did not contain any URLs.");
}

for (const value of urls) {
  const url = new URL(value);
  if (url.origin !== siteUrl.origin) {
    throw new Error(`The sitemap contains a URL outside ${siteUrl.origin}.`);
  }
}

const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify({
    host: siteUrl.host,
    key,
    keyLocation: new URL(`/${key}.txt`, siteUrl.origin).toString(),
    urlList: urls,
  }),
});

if (response.status !== 200 && response.status !== 202) {
  const details = (await response.text()).slice(0, 500);
  throw new Error(`IndexNow returned ${response.status} ${response.statusText}: ${details}`);
}

console.log(`IndexNow accepted ${urls.length} URLs from ${sitemapUrl} (HTTP ${response.status}).`);
