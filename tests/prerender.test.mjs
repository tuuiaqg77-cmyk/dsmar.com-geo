import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const dist = path.resolve("dist");
const manifest = JSON.parse(await readFile(path.join(dist, "prerender-manifest.json"), "utf8"));
const routeByPath = new Map(manifest.routes.map((route) => [route.path, route]));
const sitemap = await readFile(path.join(dist, "sitemap.xml"), "utf8");
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
const sitemapUrlSet = new Set(sitemapUrls);
const rss = await readFile(path.join(dist, "rss.xml"), "utf8");

function htmlPath(route) {
  return route.path === "/"
    ? path.join(dist, "index.html")
    : path.join(dist, route.path.replace(/^\//, ""), "index.html");
}

function attribute(tag, name) {
  return tag.match(new RegExp(`${name}="([^"]*)"`, "i"))?.[1] ?? "";
}

test("prerenders every declared route with unique SEO metadata and real page content", async () => {
  assert.ok(manifest.routes.length > 30, "expected core, case, article, category, and product routes");
  assert.equal(routeByPath.size, manifest.routes.length, "manifest routes must be unique");

  const titles = new Set();
  for (const route of manifest.routes) {
    const html = await readFile(htmlPath(route), "utf8");
    const title = html.match(/<title>([^<]+)<\/title>/i)?.[1] ?? "";
    const descriptionTag = html.match(/<meta\s+name="description"[^>]*>/i)?.[0] ?? "";
    const canonicalTag = html.match(/<link\s+rel="canonical"[^>]*>/i)?.[0] ?? "";
    const h1Count = [...html.matchAll(/<h1(?:\s|>)/gi)].length;
    const rootStart = html.indexOf('<div id="root">');
    const bodyEnd = html.indexOf("</body>");
    const rootEnd = html.lastIndexOf("</div>", bodyEnd);
    const rootContent = rootStart >= 0 && rootEnd > rootStart
      ? html.slice(rootStart + '<div id="root">'.length, rootEnd)
      : "";

    assert.ok(title, `${route.path} must have a title`);
    assert.ok(!titles.has(title), `${route.path} title must be unique`);
    titles.add(title);
    assert.ok(attribute(descriptionTag, "content"), `${route.path} must have a description`);
    assert.equal(attribute(canonicalTag, "href"), `https://dsmar.com${route.path === "/" ? "/" : `${route.path}/`}`, `${route.path} canonical`);
    assert.equal(h1Count, 1, `${route.path} must have exactly one H1`);
    assert.ok(rootContent.replace(/<[^>]+>/g, " ").trim().length > 60, `${route.path} must contain server-rendered page copy`);
  }
});

test("every prerendered route has one main landmark and a keyboard skip link", async () => {
  for (const route of manifest.routes) {
    const html = await readFile(htmlPath(route), "utf8");
    const mainCount = [...html.matchAll(/<main(?:\s|>)/gi)].length;

    assert.equal(mainCount, 1, `${route.path} must expose exactly one main landmark`);
    assert.match(html, /<a\b[^>]*href="#main-content"[^>]*>\s*(?:Skip to main content|跳转到主要内容)/i, `${route.path} must offer a skip link`);
    assert.match(html, /<main\b[^>]*id="main-content"[^>]*>/i, `${route.path} main landmark must be the skip link target`);
  }
});

test("sitemap contains exactly the indexable prerendered routes and no unverified collections", () => {
  const expectedUrls = manifest.routes
    .filter((route) => route.indexable)
    .map((route) => `https://dsmar.com${route.path === "/" ? "/" : `${route.path}/`}`)
    .sort();

  assert.deepEqual([...sitemapUrls].sort(), expectedUrls);
  assert.ok(expectedUrls.some((url) => url.includes("/catalog/") && !url.match(/\/catalog\/[^/]+$/)));
  assert.ok(expectedUrls.some((url) => url.includes("/blog/") && url !== "https://dsmar.com/blog"));
  assert.ok(!sitemap.includes("/collections"), "GANI-sourced collection routes must stay out of Dongsheng sitemap");
  assert.ok(!sitemap.includes("/search"), "search must stay out of sitemap");
});

test("Chinese pages are independently crawlable with reciprocal language alternates", async () => {
  const chineseHome = await readFile(htmlPath(routeByPath.get("/zh")), "utf8");
  const chineseAbout = await readFile(htmlPath(routeByPath.get("/zh/about")), "utf8");
  const englishHome = await readFile(htmlPath(routeByPath.get("/")), "utf8");
  const alternateTag = (html, language) => html.match(new RegExp(`<link rel="alternate" hreflang="${language}" href="([^"]+)"\\s*/>`))?.[1];

  assert.match(chineseHome, /<html lang="zh-CN">/);
  assert.match(chineseHome, /<h1[^>]*>.*东升|<h1[^>]*>.*天然大理石/s);
  assert.equal(attribute(chineseHome.match(/<link\s+rel="canonical"[^>]*>/i)?.[0] ?? "", "href"), "https://dsmar.com/zh/");
  assert.equal(alternateTag(chineseHome, "en"), "https://dsmar.com/");
  assert.equal(alternateTag(chineseHome, "zh-CN"), "https://dsmar.com/zh/");
  assert.equal(alternateTag(englishHome, "zh-CN"), "https://dsmar.com/zh/");
  assert.match(chineseAbout, /<h1[^>]*>.*东升|<h1[^>]*>.*企业/s);
  assert.ok(sitemap.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'));
  assert.match(sitemap, /<xhtml:link rel="alternate" hreflang="zh-CN" href="https:\/\/dsmar\.com\/zh\/about\/"\s*\/>/);
  assert.ok(routeByPath.has("/zh/search"), "the localized search route should exist for navigation");
  assert.equal(routeByPath.get("/zh/search").indexable, false, "localized search results must remain noindex");
});

test("RSS feed is generated from published article data and discoverable from the homepage", async () => {
  const blogRoutes = manifest.routes.filter((route) => /^\/blog\/[^/]+$/.test(route.path));
  const homepage = await readFile(htmlPath({ path: "/" }), "utf8");

  assert.match(homepage, /<link rel="alternate" type="application\/rss\+xml"[^>]*href="https:\/\/dsmar\.com\/rss\.xml"\s*\/>/);
  assert.equal([...rss.matchAll(/<item>/g)].length, blogRoutes.length, "feed entry count must match published article routes");
  for (const route of blogRoutes) {
    const url = `https://dsmar.com${route.path}/`;
    assert.ok(rss.includes(`<guid isPermaLink="true">${url}</guid>`), `${route.path} must appear as a canonical feed item`);
  }
});

test("blog articles are ordered by publication date and publish their references to readers and crawlers", async () => {
  const blogList = await readFile(htmlPath(routeByPath.get("/blog")), "utf8");
  const listedSlugs = [...new Set([...blogList.matchAll(/<a\b[^>]*href="\/blog\/([^"]+)"/g)].map((match) => match[1]))];

  assert.deepEqual(listedSlugs, [
    "natural-marble-care-guide",
    "dongsheng-luxury-stone-transformation",
    "dongsheng-baishi-cloud-warehouse",
    "korea-stone-delegation",
    "dongsheng-chairman-visit-zhengzhou",
    "dongsheng-hanbaiyu-cooperation",
  ]);

  const warehouseHtml = await readFile(htmlPath(routeByPath.get("/blog/dongsheng-baishi-cloud-warehouse")), "utf8");
  const warehouseSchemas = [...warehouseHtml.matchAll(/<script[^>]*application\/ld\+json[^>]*>(.*?)<\/script>/gs)]
    .map((match) => JSON.parse(match[1]));
  const warehouseArticle = warehouseSchemas.find((schema) => schema["@type"] === "Article");

  assert.match(warehouseHtml, /Sources/);
  assert.match(warehouseHtml, /href="https:\/\/www\.dhge\.cn\/artice426\.html"/);
  assert.deepEqual(warehouseArticle?.citation, [{
    "@type": "CreativeWork",
    name: "Donghua Global: Dongsheng Chairman Wang Shangyun Visits to Launch the Cloud Warehouse Partnership",
    url: "https://www.dhge.cn/artice426.html",
  }]);
  assert.match(await readFile(path.join(dist, "zh", "llms-full.txt"), "utf8"), /外部参考: 东华环球：东升股份董事长王尚云到访，共启百市云仓战略合作 \(https:\/\/www\.dhge\.cn\/artice426\.html\)/);

  const fullTextZh = await readFile(path.join(dist, "zh", "llms-full.txt"), "utf8");
  const luxuryHtml = await readFile(htmlPath(routeByPath.get("/zh/blog/dongsheng-luxury-stone-transformation")), "utf8");
  assert.match(luxuryHtml, /href="https:\/\/dsmar\.com\/about\/"/);
  assert.match(luxuryHtml, /href="https:\/\/dsmar\.com\/catalog\/"/);
  assert.doesNotMatch(luxuryHtml + fullTextZh, /独家包矿|单品售价可达18万元|已启用9台|专程到访南安水头/);

  const shangyueHtml = await readFile(htmlPath(routeByPath.get("/zh/blog/dongsheng-hanbaiyu-cooperation")), "utf8");
  const shangyueSchemas = [...shangyueHtml.matchAll(/<script[^>]*application\/ld\+json[^>]*>(.*?)<\/script>/gs)]
    .map((match) => JSON.parse(match[1]));
  const shangyueArticle = shangyueSchemas.find((schema) => schema["@type"] === "Article");
  assert.equal(shangyueArticle?.datePublished, "2026-02-07");
  assert.match(shangyueHtml, /href="https:\/\/www\.shangyuemarble\.com\/xinwenzhongxin\/1451\.html"/);
  assert.deepEqual(shangyueArticle?.citation, [{
    "@type": "CreativeWork",
    name: "尚玥矿业：尚玥2026年经销商大会圆满举行",
    url: "https://www.shangyuemarble.com/xinwenzhongxin/1451.html",
  }]);
  assert.match(fullTextZh, /授权区域、期限、产品范围及当前合作条件/);

  const xiamenHtml = await readFile(htmlPath(routeByPath.get("/zh/blog/korea-stone-delegation")), "utf8");
  const xiamenSchemas = [...xiamenHtml.matchAll(/<script[^>]*application\/ld\+json[^>]*>(.*?)<\/script>/gs)]
    .map((match) => JSON.parse(match[1]));
  const xiamenArticle = xiamenSchemas.find((schema) => schema["@type"] === "Article");
  assert.equal(xiamenArticle?.datePublished, "2026-03-31");
  assert.match(xiamenHtml, /href="https:\/\/www\.xmce\.org\/upload\/file9908\.pdf"/);
  assert.deepEqual(xiamenArticle?.citation, [{
    "@type": "CreativeWork",
    name: "厦门市会议展览业协会：2026年第4期会展业简报",
    url: "https://www.xmce.org/upload/file9908.pdf",
  }]);
  assert.match(xiamenHtml, /15\.4万人次/);
  assert.match(xiamenHtml, /同比增长10\.2%/);
  assert.doesNotMatch(xiamenHtml, /考察团|专程到访东升/);

  const zhengzhouHtml = await readFile(htmlPath(routeByPath.get("/zh/blog/dongsheng-chairman-visit-zhengzhou")), "utf8");
  assert.match(zhengzhouHtml, /据东升集团发布的公司动态/);

  const careHtml = await readFile(htmlPath(routeByPath.get("/zh/blog/natural-marble-care-guide")), "utf8");
  assert.match(careHtml, /资料来源/);
  assert.match(careHtml, /href="https:\/\/www\.naturalstoneinstitute\.org\/consumers\/care\/"/);
  assert.match(careHtml, /href="https:\/\/www\.naturalstoneinstitute\.org\/consumers\/sealing-stone\/"/);
});

test("homepage identity and site search structured data match visible site behavior", async () => {
  const html = await readFile(htmlPath({ path: "/" }), "utf8");
  const schemas = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>(.*?)<\/script>/gs)]
    .map((match) => JSON.parse(match[1]));
  const websiteSchema = schemas.find((schema) => schema["@type"] === "WebSite");

  assert.match(html, /<title>DONGSHENG MARBLE \| Natural Marble Catalog &amp; Stone Collections<\/title>/);
  assert.match(html, /<h1[^>]*>DONGSHENG MARBLE<\/h1>/);
  assert.equal(websiteSchema?.potentialAction?.["@type"], "SearchAction");
  assert.equal(websiteSchema?.potentialAction?.target?.urlTemplate, "https://dsmar.com/search?q={search_term_string}");
});

test("unknown routes use a noindex custom 404 page without a SPA catch-all rewrite", async () => {
  const html = await readFile(path.join(dist, "404.html"), "utf8");
  const config = JSON.parse(await readFile(path.resolve("vercel.json"), "utf8"));

  assert.match(html, /<title>Page Not Found \| Dongsheng Marble<\/title>/);
  assert.match(html, /<meta name="robots" content="noindex, follow"\s*\/>/);
  assert.match(html, /<h1[^>]*>Page not found<\/h1>/);
  assert.doesNotMatch(html, /<link rel="canonical"/i, "a 404 response must not canonicalize to a nonexistent URL");
  assert.equal(config.rewrites, undefined, "static prerendered routes should be served directly so Vercel can return real 404 responses");
});

test("LLM index is served as plain text and links only to published canonical pages", async () => {
  const llms = await readFile(path.join(dist, "llms.txt"), "utf8");
  const links = [...llms.matchAll(/\[[^\]]+\]\((https:\/\/dsmar\.com\/[^)]+)\)/g)].map((match) => match[1]);

  assert.match(llms, /^# Dongsheng Marble/m);
  assert.doesNotMatch(llms, /<\/?(?:html|body|div)\b/i, "llms.txt must not fall through to the SPA HTML shell");
  assert.ok(links.length > 5, "LLM index must link to useful site pages");
  for (const link of links) {
    if (link === "https://dsmar.com/sitemap.xml") continue;
    assert.ok(sitemapUrlSet.has(link), `${link} must exist in the canonical sitemap`);
  }
  assert.match(llms, /Verify those details on the specific product page/i, "product-specific details must be verified against source pages");
  assert.match(llms, /availability, dimensions, origin, finish, pricing/i, "the index must identify details that require item-level verification");
});

test("AI discovery files and full LLM text are generated from the published site data", async () => {
  const aiText = await readFile(path.join(dist, ".well-known", "ai.txt"), "utf8");
  const summary = JSON.parse(await readFile(path.join(dist, "ai", "summary.json"), "utf8"));
  const faq = JSON.parse(await readFile(path.join(dist, "ai", "faq.json"), "utf8"));
  const faqZh = JSON.parse(await readFile(path.join(dist, "ai", "faq.zh-CN.json"), "utf8"));
  const service = JSON.parse(await readFile(path.join(dist, "ai", "service.json"), "utf8"));
  const fullText = await readFile(path.join(dist, "llms-full.txt"), "utf8");
  const fullTextZh = await readFile(path.join(dist, "zh", "llms-full.txt"), "utf8");

  assert.match(aiText, /Machine-readable summary: https:\/\/dsmar\.com\/ai\/summary\.json\n/);
  assert.match(aiText, /Machine-readable FAQs: https:\/\/dsmar\.com\/ai\/faq\.json\n/);
  assert.match(aiText, /Machine-readable catalog and article text: https:\/\/dsmar\.com\/llms-full\.txt\n/);
  assert.match(aiText, /中文机器可读 FAQ: https:\/\/dsmar\.com\/ai\/faq\.zh-CN\.json\n/);
  assert.match(aiText, /中文目录与文章全文: https:\/\/dsmar\.com\/zh\/llms-full\.txt\n/);
  assert.match(aiText, /Sitemap: https:\/\/dsmar\.com\/sitemap\.xml\n/);
  assert.doesNotMatch(aiText, /(?:summary|faq)\.json\/|llms-full\.txt\/|sitemap\.xml\//);
  assert.match(aiText, /Do not infer geological classification, origin, dimensions, finish, price, stock, or supply/);
  assert.equal(summary.name, "Dongsheng Marble");
  assert.equal(summary.legalName, "福建省东升石业股份有限公司");
  assert.equal(summary.foundingDate, "2000");
  assert.equal(summary.product_record_count, manifest.routes.filter((route) => /^\/catalog\/[^/]+\/[^/]+$/.test(route.path)).length);
  assert.equal(faq.faqs.length, 6);
  assert.ok(faq.faqs.every((item) => item.source_url === "https://dsmar.com/"));
  assert.ok(faq.faqs.every((item) => item.question.length >= 10 && item.answer.length >= 20));
  assert.equal(faq.inLanguage, "en");
  assert.equal(faqZh.inLanguage, "zh-CN");
  assert.equal(faqZh.faqs.length, 6);
  assert.ok(faqZh.faqs.every((item) => item.source_url === "https://dsmar.com/zh/"));
  assert.ok(faqZh.faqs.every((item) => item.question.length >= 10 && item.answer.length >= 20));
  assert.deepEqual(
    faqZh.faqs.find((item) => item.question === "产品名称能准确说明石材的地质分类吗？")?.citation_urls,
    ["https://www.naturalstoneinstitute.org/stoneprofessionals/varieties/definition/"],
  );
  assert.deepEqual(
    faq.faqs.find((item) => item.question === "Do product names always identify a stone's geological classification?")?.citation_urls,
    ["https://www.naturalstoneinstitute.org/stoneprofessionals/varieties/definition/"],
  );
  assert.deepEqual(
    faq.faqs.find((item) => item.question === "How can I confirm care instructions for natural stone?")?.citation_urls,
    ["https://www.naturalstoneinstitute.org/consumers/care/"],
  );
  assert.ok(service.capabilities.length > 0);
  assert.match(fullText, /- Bena White \(ds-baina\):/);
  assert.match(fullText, /Daily Natural Marble Care Guide/);
  assert.match(fullText, /naturalstoneinstitute\.org\/consumers\/care\//);
  assert.match(fullText, /External references: https:\/\/www\.naturalstoneinstitute\.org\/consumers\/care\//);
  assert.match(fullText, /does not publish item-level dimensions, finish, stock, origin, or price/);
  assert.doesNotMatch(fullText, /<\/?(?:p|h[1-6]|a|div)\b/i, "full LLM text must not contain HTML markup");
  assert.match(fullTextZh, /^# 东升大理石 — 官网公开信息/m);
  assert.match(fullTextZh, /- 贝纳白 \(ds-baina\):/);
  assert.match(fullTextZh, /天然大理石日常养护指南：让石材历久弥新/);
  assert.match(fullTextZh, /https:\/\/dsmar\.com\/zh\/catalog\/white-series\/ds-baina\//);
  assert.match(fullTextZh, /外部参考: https:\/\/www\.naturalstoneinstitute\.org\/consumers\/care\//);
  assert.doesNotMatch(fullTextZh, /Daily Natural Marble Care Guide|Frequently asked questions/);
  assert.doesNotMatch(fullTextZh, /<\/?(?:p|h[1-6]|a|div)\b/i, "Chinese full text must not contain HTML markup");
  const localizedLinks = [...fullTextZh.matchAll(/https:\/\/dsmar\.com\/[^\s)]+/g)].map(([url]) => url.replace(/[.,;]$/, ""));
  assert.ok(localizedLinks.length > 20, "Chinese full text must link back to published canonical pages");
  for (const link of localizedLinks) {
    assert.ok(sitemapUrlSet.has(link), `${link} must exist in the canonical sitemap`);
  }
});

test("homepage and inquiry pages do not promise an unverified response deadline", async () => {
  for (const pathname of ["/", "/contact"]) {
    const html = await readFile(htmlPath(routeByPath.get(pathname)), "utf8");
    assert.doesNotMatch(html, /24\s*hours?|24小时|one business day|一个工作日/i, `${pathname} must not promise an unverified reply time`);
  }
});

test("homepage prerender includes real catalog links and matching inquiry guidance", async () => {
  const html = await readFile(htmlPath(routeByPath.get("/")), "utf8");
  const schemas = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>(.*?)<\/script>/gs)]
    .map((match) => JSON.parse(match[1]));
  const homeSchema = schemas
    .find((schema) => schema["@type"] === "FAQPage");
  const webPageSchema = schemas.find((schema) => schema["@type"] === "WebPage");

  assert.ok(homeSchema, "homepage must include its visible FAQPage guidance");
  assert.equal(webPageSchema?.name, "DONGSHENG MARBLE | Natural Marble Catalog & Stone Collections");
  assert.equal(webPageSchema?.dateModified, "2026-11-25");
  assert.match(html, /Information checked <time dateTime="2026-11-25">25 November 2026<\/time>/);
  assert.equal(homeSchema.mainEntity.length, 6);
  for (const collection of ["white-series", "beige-series", "grey-series", "dark-series", "color-series", "pattern-series"]) {
    assert.match(html, new RegExp(`href="/catalog/${collection}"`), `${collection} must be linked in initial HTML`);
  }
  assert.match(html, /How can I request a quote for a catalog product\?/);
  assert.match(html, /Do product images confirm dimensions, finish, and stock\?/);
  assert.match(html, /Can I inquire if I am not sure about the material or dimensions\?/);
  assert.match(html, /How many products are listed in Dongsheng(?:&#39;|')s online catalog\?/);
  assert.ok(homeSchema.mainEntity.some((item) => item.name === "Do product names always identify a stone's geological classification?"));
  assert.ok(homeSchema.mainEntity.some((item) => item.name === "How can I confirm care instructions for natural stone?"));
  assert.ok(homeSchema.mainEntity.some((item) =>
    item.name === "How can I confirm care instructions for natural stone?"
      && item.acceptedAnswer.citation?.some((citation) => citation.url === "https://www.naturalstoneinstitute.org/consumers/care/"),
  ));
  assert.match(html, /<h3[^>]*>How can I request a quote for a catalog product\?<\/h3>/);
  assert.match(html, /They do not by themselves confirm a specific lot, dimensions, finish, or current stock\./);
  assert.match(html, /published company profile records 1992 as the beginning of Dongsheng(?:&#x27;|')s stone business and 2000 as the year the company was established/);
  assert.match(html, /We list 40 published product records across 6 collections/);
  assert.match(html, /We count each product record once/);
  assert.match(html, /Source: Dongsheng company profile/);
  assert.match(html, /<blockquote[^>]*>Our core business covers domestic and international marble block sourcing, wholesale, slab production, and processing\./);
  assert.match(html, /<h3[^>]*>Project details you can include in an inquiry<\/h3>/);
  assert.match(html, /These details are optional\. Share what you know/);
  assert.match(html, /<ul[^>]*>[\s\S]*?<li>Project type, application, and stone or material<\/li>[\s\S]*?<\/ul>/);

  const catalogSchema = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>(.*?)<\/script>/gs)]
    .map((match) => JSON.parse(match[1]))
    .find((schema) => schema["@type"] === "ItemList");
  assert.equal(catalogSchema?.itemListElement.length, 6, "homepage ItemList must match its visible catalog collection links");
});

test("homepage hero image links have descriptive accessible names", async () => {
  const html = await readFile(htmlPath(routeByPath.get("/")), "utf8");
  const heroImageTags = [...html.matchAll(/<a\b(?=[^>]*\bhref="\/(?:about|cases|catalog)")[^>]*>\s*<picture[\s\S]*?<img\b[^>]*>/g)]
    .slice(0, 5)
    .map((match) => match[0].match(/<img\b[^>]*>/)?.[0] ?? "");

  assert.equal(heroImageTags.length, 5, "all five homepage hero links must be present in initial HTML");
  for (const [index, imgTag] of heroImageTags.entries()) {
    assert.ok(attribute(imgTag, "alt").trim().length > 10, `hero image ${index + 1} must describe its linked destination`);
  }
});

test("product and article pages include the matching structured data type", async () => {
  const productRoutes = manifest.routes.filter((route) => /^\/catalog\/[^/]+\/[^/]+$/.test(route.path));
  const articleRoutes = manifest.routes.filter((route) => /^\/blog\/[^/]+$/.test(route.path));
  assert.ok(productRoutes.length > 10, "expected real catalog product routes");
  assert.ok(articleRoutes.length > 1, "expected real article routes");

  for (const route of [...productRoutes, ...articleRoutes]) {
    const html = await readFile(htmlPath(route), "utf8");
    const schemaType = route.path.startsWith("/catalog/") ? "Product" : "Article";
    assert.match(html, new RegExp(`"@type":"${schemaType}"`), `${route.path} must include ${schemaType} JSON-LD`);
    if (schemaType === "Product") {
      const productId = route.path.split("/").at(-1);
      assert.match(html, /Product information/, `${route.path} must expose product inquiry context in the initial HTML`);
      assert.match(html, /Catalog ID<\/dt>\s*<dd[^>]*>/, `${route.path} must label its catalog identifier`);
      assert.ok(html.includes(`>${productId}</dd>`), `${route.path} must render its real catalog identifier`);
      for (const unverifiedApplication of ["Hotel Lobbies", "Villa Living Rooms", "Feature Walls", "Flooring", "Commercial Spaces", "Bathrooms"]) {
        assert.ok(!html.includes(unverifiedApplication), `${route.path} must not claim generic applications without product-specific evidence`);
      }
    }
  }
});

test("each catalog collection states its live product count and inquiry boundary", async () => {
  const categoryRoutes = manifest.routes.filter((route) => /^\/catalog\/[^/]+$/.test(route.path));

  for (const route of categoryRoutes) {
    const collection = route.path.split("/").at(-1);
    const productCount = manifest.routes.filter((candidate) => candidate.path.startsWith(`${route.path}/`)).length;
    const html = await readFile(htmlPath(route), "utf8");

    assert.match(html, new RegExp(`currently lists ${productCount} catalog products`, "i"), `${route.path} must use the real catalog count`);
    assert.match(html, /does not publish dimensions, finish, stock, or price/i, `${route.path} must state which details need confirmation`);
    assert.ok(html.includes(`href="${route.path}/`), `${route.path} must link to its product details`);
    assert.ok(collection, "catalog collection routes must have a slug");
  }
});

test("FAQ copy and FAQPage data avoid unverified business commitments", async () => {
  const route = routeByPath.get("/faq");
  assert.ok(route, "FAQ route must be prerendered");
  const html = await readFile(htmlPath(route), "utf8");
  const schemas = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>(.*?)<\/script>/gs)]
    .map((match) => JSON.parse(match[1]));
  const faqSchema = schemas.find((schema) => schema["@type"] === "FAQPage");

  assert.ok(faqSchema, "FAQ page must include FAQPage structured data");
  assert.ok(faqSchema.mainEntity.length > 10, "FAQPage must retain useful customer questions");
  for (const unverifiedClaim of [
    /RMB\s*300/i,
    /RMB\s*180,?000/i,
    /±\s*1\s*mm/i,
    /one to two business days/i,
    /30 countries/i,
    /four steel straps/i,
    /exclusive luxury stones/i,
    /六面渗透型防护处理/,
    /独家奢石/,
    /无最低起订量/,
    /全球30多个国家/,
    /售价可达18万元/,
  ]) {
    assert.doesNotMatch(html, unverifiedClaim, `FAQ must not assert ${unverifiedClaim}`);
  }
});

test("organization structured data uses the published company identity and contact details", async () => {
  const html = await readFile(htmlPath({ path: "/" }), "utf8");
  const organizationScript = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>(.*?)<\/script>/gs)]
    .map((match) => JSON.parse(match[1]))
    .find((schema) => schema["@type"] === "Organization");

  assert.ok(organizationScript, "homepage must include Organization JSON-LD");
  assert.equal(organizationScript.name, "DONGSHENG MARBLE");
  assert.deepEqual(organizationScript.alternateName, ["东升大理石"]);
  assert.equal(organizationScript.legalName, "福建省东升石业股份有限公司");
  assert.equal(organizationScript.foundingDate, "2000");
  assert.equal(organizationScript.sameAs, undefined, "unconfirmed third-party profiles must not be asserted as the same entity");
  assert.equal(organizationScript.telephone, "+86 139 5994 8672");
  assert.equal(organizationScript.email, "dongshengmarble@gmail.com");
  assert.equal(organizationScript.address.addressLocality, "Nan'an");
  assert.equal(organizationScript.contactPoint.email, "dongshengmarble@gmail.com");
  assert.equal(organizationScript.logo, "https://dsmar.com/logo-en.png");
});

test("article pages identify the publishing organization without inventing an individual author", async () => {
  const route = routeByPath.get("/blog/natural-marble-care-guide");
  assert.ok(route, "article route must be prerendered");
  const html = await readFile(htmlPath(route), "utf8");
  const schemas = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>(.*?)<\/script>/gs)]
    .map((match) => JSON.parse(match[1]));
  const article = schemas.find((schema) => schema["@type"] === "Article");

  assert.match(html, /Published by <a[^>]*href="\/about"[^>]*>DONGSHENG MARBLE<\/a>/);
  assert.match(html, /<time dateTime="[0-9]{4}-[0-9]{2}-[0-9]{2}">/);
  assert.equal(article?.author?.["@id"], "https://dsmar.com/#organization");
  assert.equal(article?.publisher?.["@id"], "https://dsmar.com/#organization");
});

test("breadcrumbs use visible category, product, and article names instead of URL slugs", async () => {
  const cases = [
    ["/catalog/white-series/ds-baina", ["Stone Catalog", "WHITE SERIES", "Bena White"]],
    ["/blog/natural-marble-care-guide", ["Articles", "Daily Natural Marble Care Guide"]],
    ["/cases/ziqi-donglai", ["Stone Gallery", "Ziqi Donglai"]],
  ];

  for (const [pathname, expectedLabels] of cases) {
    const route = routeByPath.get(pathname);
    assert.ok(route, `${pathname} must be prerendered`);
    const html = await readFile(htmlPath(route), "utf8");
    const breadcrumb = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>(.*?)<\/script>/gs)]
      .map((match) => JSON.parse(match[1]))
      .find((schema) => schema["@type"] === "BreadcrumbList");

    assert.ok(breadcrumb, `${pathname} must include breadcrumb structured data`);
    assert.deepEqual(breadcrumb.itemListElement.slice(1).map((item) => item.name), expectedLabels);
  }
});

test("marble care article links to authoritative guidance without unsupported company claims or fixed schedules", async () => {
  const route = routeByPath.get("/blog/natural-marble-care-guide");
  assert.ok(route, "marble care article must be prerendered");
  const html = await readFile(htmlPath(route), "utf8");

  assert.match(html, /naturalstoneinstitute\.org\/consumers\/care\//i);
  assert.match(html, /naturalstoneinstitute\.org\/consumers\/sealing-stone\//i);
  assert.match(html, /does not make stone stain-proof/i);
  assert.doesNotMatch(html, /Dongsheng slabs are professionally protected before delivery/i);
  assert.doesNotMatch(html, /every 6 to 12 months|every 3 to 6 months/i);
});

test("project case index is discoverable and uses only real case data", async () => {
  const route = routeByPath.get("/cases");
  assert.ok(route, "case index must be prerendered");
  assert.equal(route.indexable, true, "case index must be included in sitemap");

  const html = await readFile(htmlPath(route), "utf8");
  assert.match(html, /<title>Stone Project Case Gallery \| Dongsheng Marble<\/title>/);
  assert.match(html, /"@type":"CollectionPage"/);
  assert.match(html, /"@type":"ItemList"/);
  const caseRoutes = manifest.routes.filter((item) => /^\/cases\/[^/]+$/.test(item.path));
  assert.ok(caseRoutes.length > 10, "case detail routes must be generated from the existing case data");
  for (const caseRoute of caseRoutes) {
    const slug = caseRoute.path.slice("/cases/".length);
    assert.ok(html.includes(caseRoute.path), `case index must link to ${slug}`);
    assert.ok(html.includes(`/optimized/project-cases/${slug}.webp`), `case index must use the existing cover for ${slug}`);
  }
});

test("legacy collection URLs permanently redirect to current catalog and case pages", async () => {
  const config = JSON.parse(await readFile(path.resolve("vercel.json"), "utf8"));
  const redirects = new Map(config.redirects.map(({ source, destination, permanent }) => [source, { destination, permanent }]));
  const wwwRedirect = config.redirects.find(({ source, destination, has }) =>
    source === "/(.*)"
      && destination === "https://dsmar.com/$1"
      && has?.some(({ type, value }) => type === "host" && value === "www.dsmar.com"));

  assert.ok(wwwRedirect?.permanent, "www host must permanently redirect to the canonical apex host");
  assert.ok(!config.redirects.some(({ source, has }) =>
    source === "/(.*)"
      && has?.some(({ type, value }) => type === "host" && value === "dsmar.com")),
  "canonical apex host must not redirect to another hostname");

  for (const [source, destination] of [
    ["/collections", "/catalog"],
    ["/collections/product/:id", "/catalog"],
    ["/collections/marble", "/cases"],
  ]) {
    assert.deepEqual(redirects.get(source), { destination, permanent: true }, `${source} must redirect permanently`);
    assert.ok(!routeByPath.has(source), `${source} must not ship the legacy third-party gallery`);
    assert.ok(!sitemap.includes(source), `${source} must not be in the sitemap`);
  }
});
