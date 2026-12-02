import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const dist = path.resolve("dist");
const manifest = JSON.parse(await readFile(path.join(dist, "prerender-manifest.json"), "utf8"));
const routeByPath = new Map(manifest.routes.map((route) => [route.path, route]));
const localizedRouteByPath = new Map(manifest.localizedRoutes.map((route) => [route.path, route]));
const sitemap = await readFile(path.join(dist, "sitemap.xml"), "utf8");
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
const llms = await readFile(path.join(dist, "llms.txt"), "utf8");
const faqResource = JSON.parse(await readFile(path.join(dist, "ai", "faq.json"), "utf8"));
const catalogJson = JSON.parse(await readFile(path.join(dist, "ai", "catalog.json"), "utf8"));
const articlesMarkdown = await readFile(path.join(dist, "ai", "articles.md"), "utf8");

function htmlPath(route) {
  return htmlPathForPath(route.path);
}

function htmlPathForPath(pathname) {
  return pathname === "/"
    ? path.join(dist, "index.html")
    : path.join(dist, pathname.replace(/^\//, ""), "index.html");
}

function canonicalForPath(pathname) {
  const normalized = pathname.replace(/\/+$/, "") || "/";
  return `https://dsmar.com${normalized === "/" ? "/" : `${normalized}/`}`;
}

function rootContent(html) {
  const rootStart = html.indexOf('<div id="root">');
  const bodyEnd = html.indexOf("</body>");
  const rootEnd = html.lastIndexOf("</div>", bodyEnd);
  return rootStart >= 0 && rootEnd > rootStart
    ? html.slice(rootStart + '<div id="root">'.length, rootEnd)
    : "";
}

function decodeHtmlText(text) {
  return text
    .replace(/&#x27;/gi, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function headingText(html) {
  const heading = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? "";
  return decodeHtmlText(heading.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
}

function attribute(tag, name) {
  return tag.match(new RegExp(`${name}="([^"]*)"`, "i"))?.[1] ?? "";
}

function schemasIn(html) {
  return [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>(.*?)<\/script>/gs)]
    .map((match) => JSON.parse(match[1]));
}

function uniqueLinkedPaths(html, pattern) {
  const paths = new Set();
  for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
    const pathname = new URL(decodeHtmlText(href), "https://dsmar.com").pathname.replace(/\/+$/, "") || "/";
    if (pattern.test(pathname)) paths.add(pathname);
  }
  return [...paths];
}

test("prerenders every declared route with unique SEO metadata and real page content", async () => {
  assert.ok(manifest.routes.length > 30, "expected core, case, article, category, and product routes");
  assert.equal(manifest.localizedRoutes.length, manifest.routes.length, "Chinese route set must mirror all English routes");
  assert.equal(routeByPath.size, manifest.routes.length, "manifest routes must be unique");

  const titles = new Set();
  const headings = new Set();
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
    const heading = headingText(html);
    assert.ok(heading, `${route.path} must have an H1`);
    assert.ok(!headings.has(heading), `${route.path} H1 must distinguish its page purpose`);
    headings.add(heading);
    assert.ok(attribute(descriptionTag, "content"), `${route.path} must have a description`);
    assert.equal(attribute(canonicalTag, "href"), canonicalForPath(route.path), `${route.path} canonical`);
    assert.equal(attribute(html.match(/<html\b[^>]*>/i)?.[0] ?? "", "lang"), "en", `${route.path} document language`);
    assert.equal(h1Count, 1, `${route.path} must have exactly one H1`);
    assert.ok(rootContent.replace(/<[^>]+>/g, " ").trim().length > 60, `${route.path} must contain server-rendered page copy`);
  }
});

test("Chinese static routes contain Chinese server-rendered copy and locale-specific SEO", async () => {
  assert.equal(localizedRouteByPath.size, manifest.localizedRoutes.length, "localized manifest paths must be unique");
  const headings = new Set();
  const descriptions = new Set();

  for (const route of manifest.localizedRoutes) {
    const html = await readFile(htmlPath(route), "utf8");
    const canonicalTag = html.match(/<link\s+rel="canonical"[^>]*>/i)?.[0] ?? "";
    const renderedContent = rootContent(html);
    const expectedCanonical = canonicalForPath(route.path);

    assert.ok(html.includes("lang=\"zh-CN\""), `${route.path} must declare Chinese document language`);
    assert.equal(attribute(canonicalTag, "href"), expectedCanonical, `${route.path} canonical`);
    assert.match(html, /<link\s+rel="alternate"\s+hreflang="en"[^>]*>/i, `${route.path} must point to English alternate`);
    assert.match(html, /<link\s+rel="alternate"\s+hreflang="zh-CN"[^>]*>/i, `${route.path} must identify its Chinese alternate`);
    assert.match(renderedContent, /[\u3400-\u9fff]/, `${route.path} must contain Chinese server-rendered content`);
    assert.equal([...html.matchAll(/<h1(?:\s|>)/gi)].length, 1, `${route.path} must have one H1`);
    const heading = headingText(html);
    assert.ok(!headings.has(heading), `${route.path} H1 must distinguish its page purpose`);
    headings.add(heading);
    const descriptionTag = html.match(/<meta\s+name="description"[^>]*>/i)?.[0] ?? "";
    const description = attribute(descriptionTag, "content");
    assert.ok(description.length >= 35, `${route.path} Chinese description must explain the page beyond a short label`);
    assert.ok(!descriptions.has(description), `${route.path} must have a page-specific description`);
    descriptions.add(description);
    assert.ok(renderedContent.replace(/<[^>]+>/g, " ").trim().length > 60, `${route.path} must contain server-rendered page copy`);
  }

  const home = await readFile(htmlPathForPath("/zh/"), "utf8");
  assert.match(home, /<title>东升大理石 \| 天然石材供应商<\/title>/);
  const contact = await readFile(htmlPathForPath("/zh/contact"), "utf8");
  assert.match(contact, /<title>联系东升大理石 \| 产品与项目询盘<\/title>/);
  assert.match(contact, /规格尺寸、数量和交期/);
  const catalog = await readFile(htmlPathForPath("/zh/catalog"), "utf8");
  assert.match(catalog, /白色、米黄、灰色、深色、彩色及图案系列/);
  const blog = await readFile(htmlPathForPath("/zh/blog"), "utf8");
  assert.match(blog, /产品目录说明、石材养护建议与行业资讯/);
  const search = await readFile(htmlPathForPath("/zh/search"), "utf8");
  assert.match(search, /产品名称、编号或分类查找/);
});

test("sitemap contains exactly the indexable prerendered routes and no unverified collections", () => {
  const expectedUrls = manifest.routes
    .filter((route) => route.indexable)
    .flatMap((route) => [canonicalForPath(route.path), canonicalForPath(`/zh${route.path === "/" ? "/" : route.path}`)])
    .sort();

  assert.deepEqual([...sitemapUrls].sort(), expectedUrls);
  assert.ok(expectedUrls.some((url) => url.includes("/catalog/") && !url.match(/\/catalog\/[^/]+$/)));
  assert.ok(expectedUrls.some((url) => url.includes("/blog/") && url !== "https://dsmar.com/blog"));
  assert.ok(!sitemap.includes("/collections"), "GANI-sourced collection routes must stay out of Dongsheng sitemap");
  assert.ok(!sitemap.includes("/search"), "search must stay out of sitemap");
  assert.match(sitemap, /xmlns:xhtml="http:\/\/www\.w3\.org\/1999\/xhtml"/);
  assert.match(sitemap, /hreflang="zh-CN"/);
  assert.match(sitemap, /hreflang="x-default"/);
});

test("GEO resources expose official pages and bilingual FAQ data", async () => {
  assert.match(llms, /^# DONGSHENG MARBLE/m);
  assert.match(llms, /Sales and wholesale of imported marble and granite blocks, slab production and processing, and import-export trade\./);
  assert.doesNotMatch(llms, /DIRECT GLOBAL QUARRY SOURCING|mine direct|quarry-to-space|global block sourcing/i);
  assert.match(llms, /The stone business began in 1992; the company was established in 2000/);
  assert.match(llms, /石材业务始于1992年；公司成立于2000年/);
  assert.match(llms, /Official contact: phone \+86 139 5994 8672; email dongshengmarble@gmail\.com/);
  assert.match(llms, /官方联系渠道：电话 \+86 139 5994 8672；邮箱 dongshengmarble@gmail\.com/);
  assert.match(llms, /Dongsheng company history timeline\]\(https:\/\/dsmar\.com\/about\/#company-history\)/);
  assert.match(llms, /Dongsheng company profile\]\(https:\/\/dsmar\.com\/about\/\)/);
  assert.match(llms, /东升官网发展历程\]\(https:\/\/dsmar\.com\/zh\/about\/#company-history\)/);
  assert.match(llms, /东升官网公司简介\]\(https:\/\/dsmar\.com\/zh\/about\/\)/);
  assert.doesNotMatch(llms, /dongshengstone\.com/i, "AI-readable GEO resources must not reference the legacy host");
  assert.match(llms, /Fujian Dongsheng Stone Industry Co\., Ltd\./);
  assert.match(llms, /当前库存及具体项目供货情况请向公司确认。/);
  assert.match(llms, /\[Stone Galleries\]\(https:\/\/dsmar\.com\/cases\/\):/);
  assert.match(llms, /\[石材图集\]\(https:\/\/dsmar\.com\/zh\/cases\/\):/);
  assert.doesNotMatch(llms, /Project cases|工程案例/);
  for (const pathname of ["/about/", "/catalog/", "/cases/", "/faq/", "/blog/", "/contact/", "/ai/faq.json", "/ai/catalog.json", "/ai/articles.md", "/sitemap.xml", "/zh/", "/zh/about/", "/zh/catalog/", "/zh/cases/", "/zh/faq/", "/zh/blog/", "/zh/contact/"]) {
    assert.ok(llms.includes(`https://dsmar.com${pathname}`), `llms.txt must link to ${pathname}`);
  }

  assert.match(llms, /Product catalog \(JSON\)/);
  assert.equal(faqResource["@context"], "https://schema.org");
  assert.equal(faqResource["@graph"].length, 2, "FAQ JSON-LD must keep the two language pages separate");
  const faqByLanguage = new Map(faqResource["@graph"].map((page) => [page.inLanguage, page]));
  assert.equal(faqByLanguage.get("en").url, "https://dsmar.com/faq/");
  assert.equal(faqByLanguage.get("zh-CN").url, "https://dsmar.com/zh/faq/");
  for (const language of ["en", "zh-CN"]) {
    const page = faqByLanguage.get(language);
    assert.equal(page.mainEntity.length, 24, `${language} FAQ must contain all 24 published questions`);
    for (const item of page.mainEntity) {
      assert.ok(item.name.trim(), "FAQ question must be present");
      assert.ok(item.acceptedAnswer.text.trim(), "FAQ answer must be present");
      assert.ok(item.acceptedAnswer.citation?.length, `${language} FAQ must cite a source for ${item.name}`);
    }
  }
  assert.ok(faqByLanguage.get("en").mainEntity.some(({ name }) => name.startsWith("What is the difference")));
  assert.ok(faqByLanguage.get("zh-CN").mainEntity.some(({ name }) => name.startsWith("天然大理石和人造石")));

  const expectedFaqCitations = [
    ["en", "What is luxury stone, and how is it different from ordinary marble?", "https://www.naturalstoneinstitute.org/consumers/varieties/definition/"],
    ["zh-CN", "什么是奢石？和普通大理石有什么区别？", "https://www.naturalstoneinstitute.org/consumers/varieties/definition/"],
    ["en", "Why is luxury stone so expensive?", "https://edu.naturalstoneinstitute.org/education/catalog/detail.cfm?id=182"],
    ["zh-CN", "奢石的价格为什么那么高？", "https://edu.naturalstoneinstitute.org/education/catalog/detail.cfm?id=182"],
    ["en", "Are natural fissures in marble considered defects?", "https://usenaturalstone.org/scientific-guide-shopping-stone/"],
    ["zh-CN", "大理石表面的天然裂纹是质量问题吗？", "https://usenaturalstone.org/scientific-guide-shopping-stone/"],
    ["en", "Which stone is suitable for hotel lobby flooring?", "https://www.naturalstoneinstitute.org/consumers/varieties/marble/"],
    ["zh-CN", "酒店大堂地面适合用什么石材？", "https://www.naturalstoneinstitute.org/consumers/varieties/marble/"],
    ["en", "How should stone be selected for different areas of a villa?", "https://usenaturalstone.org/scientific-guide-shopping-stone/"],
    ["zh-CN", "别墅装修不同区域石材怎么搭配？", "https://usenaturalstone.org/scientific-guide-shopping-stone/"],
    ["en", "What factors affect marble prices?", "https://www.naturalstoneinstitute.org/default/assets/file/powerpoint%20pdfs/nsi-supplier%20to%20buyer%20manual-ppt.pdf#page=7"],
    ["zh-CN", "影响大理石价格的主要因素有哪些？", "https://www.naturalstoneinstitute.org/default/assets/file/powerpoint%20pdfs/nsi-supplier%20to%20buyer%20manual-ppt.pdf#page=7"],
    ["en", "What is the minimum order quantity for marble?", "https://edu.naturalstoneinstitute.org/education/catalog/detail.cfm?id=182"],
    ["zh-CN", "大理石最小起订量是多少？", "https://edu.naturalstoneinstitute.org/education/catalog/detail.cfm?id=182"],
    ["en", "What is the process for importing stone from China?", "https://www.naturalstoneinstitute.org/default/assets/file/powerpoint%20pdfs/nsi-supplier%20to%20buyer%20manual-ppt.pdf"],
    ["zh-CN", "从中国进口石材的流程是怎样的？", "https://www.naturalstoneinstitute.org/default/assets/file/powerpoint%20pdfs/nsi-supplier%20to%20buyer%20manual-ppt.pdf"],
    ["en", "How can I request a quotation from Dongsheng?", "https://dsmar.com/contact/"],
    ["zh-CN", "如何获取东升大理石的产品报价？", "https://dsmar.com/zh/contact/"],
    ["en", "What are the differences between light and dark stone?", "https://usenaturalstone.org/a-beginners_guide_stone_selection/"],
    ["zh-CN", "深色石材和浅色石材各有什么特点？", "https://usenaturalstone.org/a-beginners_guide_stone_selection/"],
  ];
  for (const [language, question, citationUrl] of expectedFaqCitations) {
    const item = faqByLanguage.get(language).mainEntity.find(({ name }) => name === question);
    assert.ok(item, `${language} FAQ must include ${question}`);
    assert.ok(
      item.acceptedAnswer.citation?.some(({ url }) => url === citationUrl),
      `${language} FAQ must expose a relevant citation for ${question}`,
    );
  }

  const faqHtml = await readFile(htmlPathForPath("/faq/"), "utf8");
  const faqZhHtml = await readFile(htmlPathForPath("/zh/faq/"), "utf8");
  assert.match(faqHtml, /href="https:\/\/www\.naturalstoneinstitute\.org\/consumers\/varieties\/definition\/"/);
  assert.match(faqHtml, /href="https:\/\/usenaturalstone\.org\/scientific-guide-shopping-stone\/"/);
  assert.match(faqHtml, /href="https:\/\/www\.naturalstoneinstitute\.org\/default\/assets\/file\/powerpoint%20pdfs\/nsi-supplier%20to%20buyer%20manual-ppt\.pdf#page=7"/);
  assert.match(faqZhHtml, /href="https:\/\/www\.naturalstoneinstitute\.org\/consumers\/varieties\/definition\/"/);
  assert.match(faqZhHtml, /href="https:\/\/usenaturalstone\.org\/scientific-guide-shopping-stone\/"/);
  assert.match(faqZhHtml, /href="https:\/\/dsmar\.com\/zh\/contact\/"/);
  assert.match(faqZhHtml, /href="https:\/\/dsmar\.com\/zh\/catalog\/"/);
});

test("About page citations use secure first-party history anchors and verified public sources", async () => {
  const about = await readFile(htmlPathForPath("/about/"), "utf8");
  const aboutZh = await readFile(htmlPathForPath("/zh/about/"), "utf8");
  const organizations = [...schemasIn(about), ...schemasIn(aboutZh)]
    .flatMap((schema) => schema["@graph"] ?? [schema])
    .filter((schema) => schema["@type"] === "Organization");

  assert.match(about, /id="company-history"/);
  assert.match(aboutZh, /id="company-history"/);
  assert.match(about, /href="#company-history"/);
  assert.doesNotMatch(about + aboutZh, /dongshengstone\.com/i);
  assert.ok(organizations.length >= 2, "both About pages must expose Organization structured data");
  assert.ok(organizations.every((organization) => !(organization.sameAs ?? []).some((url) => /dongshengstone\.com/i.test(url))));
  const taxpayer2025 = "https://www.quanzhou.gov.cn/zfb/xxgk/zfxxgkzl/zfxxgkml/srmzfxxgkml/fpjyylshzc/202603/P020260313464297066973.pdf";
  const taxpayer2024 = "https://www.quanzhou.gov.cn/zfb/xxgk/zfxxgkzl/zfxxgkml/srmzfxxgkml/yzdggqtxx/202502/t20250213_3139452.htm";
  assert.ok(organizations.every((organization) => {
    const sources = organization.subjectOf ?? [];
    return sources.some((source) => source.url === taxpayer2025) && sources.some((source) => source.url === taxpayer2024);
  }), "Organization structured data must cite both verified Quanzhou taxpayer lists");
  assert.ok(organizations.every((organization) => (organization.subjectOf ?? []).some((source) => /2025.*72|72.*2025/.test(source.name))));
  assert.ok(organizations.every((organization) => (organization.subjectOf ?? []).some((source) => /2024.*82|82.*2024/.test(source.name))));
});

test("AI article index lists every bilingual article, summary, date, and cited source", () => {
  const articleRoutes = manifest.routes.filter((route) => /^\/blog\/[^/]+$/.test(route.path));
  assert.ok(articleRoutes.length > 0, "published blog routes must exist");
  assert.equal([...articlesMarkdown.matchAll(/^## /gm)].length, articleRoutes.length, "index must contain one section per article");
  assert.equal([...articlesMarkdown.matchAll(/^- Sources:/gm)].length, articleRoutes.length, "each article must expose its citations");

  for (const route of articleRoutes) {
    const slug = route.path.slice("/blog/".length);
    assert.ok(articlesMarkdown.includes(`https://dsmar.com/blog/${slug}/`), `${slug} must link to its English page`);
    assert.ok(articlesMarkdown.includes(`https://dsmar.com/zh/blog/${slug}/`), `${slug} must link to its Chinese page`);
  }

  assert.match(articlesMarkdown, /- Published: \d{4}-\d{2}-\d{2}/);
  assert.match(articlesMarkdown, /- Updated: \d{4}-\d{2}-\d{2}/);
  assert.match(articlesMarkdown, /- English summary:/);
  assert.match(articlesMarkdown, /- 中文摘要：/);
  assert.match(articlesMarkdown, /https:\/\/www\.xmce\.org\/en\/detail\.asp\?id=16356/);
});

test("catalog and article collection pages enumerate their real bilingual page links", async () => {
  const catalogRoutes = manifest.routes.filter((route) => /^\/catalog\/[^/]+$/.test(route.path));
  const articleRoutes = manifest.routes.filter((route) => /^\/blog\/[^/]+$/.test(route.path));
  assert.ok(catalogRoutes.length > 0, "catalog must contain published category pages");
  assert.ok(articleRoutes.length > 0, "blog must contain published article pages");

  const collections = [
    {
      path: "/catalog",
      listedType: "CollectionPage",
      childRoutes: catalogRoutes,
      linkPattern: /^\/(?:zh\/)?catalog\/[^/]+$/,
      childLanguage: (pathname) => pathname.startsWith("/zh/") ? "zh-CN" : "en",
      validateItem(item, pathname) {
        assert.ok(item.name.trim(), `${pathname} category entry must have a localized name`);
        assert.ok(item.description.trim(), `${pathname} category entry must describe the category`);
        assert.ok(!item.image || item.image.startsWith("https://dsmar.com/"), `${pathname} category images must use the official site`);
      },
    },
    {
      path: "/blog",
      listedType: "Article",
      childRoutes: articleRoutes,
      linkPattern: /^\/(?:zh\/)?blog\/[^/]+$/,
      childLanguage: (pathname) => pathname.startsWith("/zh/") ? "zh-CN" : "en",
      validateItem(item, pathname) {
        assert.ok(item.headline.trim(), `${pathname} article entry must have a headline`);
        assert.ok(item.description.trim(), `${pathname} article entry must have a summary`);
        assert.ok(item.datePublished, `${pathname} article entry must retain its publication date`);
        assert.equal(item.author?.["@id"], "https://dsmar.com/#organization", `${pathname} must identify the publisher as author`);
        assert.equal(item.publisher?.["@id"], "https://dsmar.com/#organization", `${pathname} must identify the publisher`);
        assert.ok(item.image.startsWith("https://dsmar.com/"), `${pathname} article image must use the official site`);
      },
    },
  ];

  for (const collection of collections) {
    for (const pathname of [collection.path, `/zh${collection.path}`]) {
        const html = await readFile(htmlPathForPath(pathname), "utf8");
        const canonical = canonicalForPath(pathname);
        const title = decodeHtmlText(html.match(/<title>([^<]+)<\/title>/i)?.[1] ?? "");
        const descriptionTag = html.match(/<meta\s+name="description"[^>]*>/i)?.[0] ?? "";
        const description = decodeHtmlText(attribute(descriptionTag, "content"));
        const page = schemasIn(html).find((schema) => schema["@type"] === "CollectionPage" && schema.url === canonical);
        const list = page?.mainEntity;
        const items = list?.itemListElement ?? [];
        const expectedPaths = collection.childRoutes.map((child) => child.path.replace(/\/+$/, "") || "/");
        const expectedLocalizedPaths = pathname.startsWith("/zh/")
          ? expectedPaths.map((path) => `/zh${path}`)
          : expectedPaths;
        const listedPaths = items.map(({ item }) => new URL(item.url).pathname.replace(/\/+$/, "") || "/");
        const linkedPaths = uniqueLinkedPaths(html, collection.linkPattern);

        assert.ok(page, `${pathname} must include its CollectionPage schema`);
        assert.equal(page.name, title, `${pathname} schema name must match the page title`);
        assert.equal(page.description, description, `${pathname} schema description must match the meta description`);
        assert.equal(page.inLanguage, collection.childLanguage(pathname), `${pathname} must declare its language`);
        assert.equal(list?.["@type"], "ItemList", `${pathname} must expose an ItemList`);
        assert.equal(list?.numberOfItems, items.length, `${pathname} item count must match its entries`);
        assert.equal(items.length, collection.childRoutes.length, `${pathname} must enumerate every published child page`);
        assert.deepEqual(new Set(listedPaths), new Set(expectedLocalizedPaths), `${pathname} must link to the published route set`);
        assert.deepEqual(new Set(linkedPaths), new Set(expectedLocalizedPaths), `${pathname} structured data must match its visible links`);
        assert.deepEqual(listedPaths, linkedPaths, `${pathname} structured data order must match the visible list order`);
        items.forEach(({ position, item }, index) => {
          assert.equal(position, index + 1, `${pathname} list positions must be consecutive`);
          assert.equal(item["@type"], collection.listedType, `${pathname} must use ${collection.listedType} list items`);
          collection.validateItem(item, pathname);
          if (collection.listedType === "Article") {
            assert.equal(item.inLanguage, collection.childLanguage(pathname), `${pathname} article entries must declare their language`);
            assert.equal(item.mainEntityOfPage, item.url, `${pathname} article main entity must match its canonical URL`);
          }
        });
    }
  }
});

test("machine-readable product catalog matches bilingual category, product, route, and image data", async () => {
  assert.equal(catalogJson.version, "1.0");
  assert.deepEqual(catalogJson.inLanguage, ["en", "zh-CN"]);
  assert.deepEqual(catalogJson.source, {
    en: "https://dsmar.com/catalog/",
    zh: "https://dsmar.com/zh/catalog/",
  });
  assert.ok(catalogJson.note.en.includes("do not confirm current stock"));
  assert.ok(catalogJson.note.zh.includes("不代表当前库存"));
  assert.equal(catalogJson.category_count, catalogJson.categories.length);
  assert.equal(catalogJson.categories.length, manifest.routes.filter((route) => /^\/catalog\/[^/]+$/.test(route.path)).length);
  assert.equal(catalogJson.product_count, catalogJson.categories.reduce((count, category) => count + category.products.length, 0));

  const productIds = new Set();
  for (const category of catalogJson.categories) {
    const categoryPath = `/catalog/${category.id}`;
    assert.equal(category.url.en, canonicalForPath(categoryPath));
    assert.equal(category.url.zh, canonicalForPath(`/zh${categoryPath}`));
    assert.ok(category.name.en.trim() && category.name.zh.trim());
    assert.ok(category.description.en.trim() && category.description.zh.trim());
    assert.equal(category.product_count, category.products.length);

    const categoryHtml = await readFile(htmlPathForPath(categoryPath), "utf8");
    const categorySchema = schemasIn(categoryHtml).find((schema) => schema["@type"] === "CollectionPage");
    const listedProducts = categorySchema?.mainEntity?.itemListElement ?? [];
    assert.equal(listedProducts.length, category.products.length, `${category.id} JSON products must match the published category schema`);

    for (const [index, product] of category.products.entries()) {
      const productPath = `${categoryPath}/${product.id}`;
      assert.ok(!productIds.has(product.id), `product id ${product.id} must be unique`);
      productIds.add(product.id);
      assert.ok(product.name.en.trim() && product.name.zh.trim());
      assert.ok(product.description.en.trim() && product.description.zh.trim());
      assert.equal(product.url.en, canonicalForPath(productPath));
      assert.equal(product.url.zh, canonicalForPath(`/zh${productPath}`));
      assert.ok(product.cover_image.startsWith("https://dsmar.com/"));
      assert.ok(product.images.length > 0);
      assert.equal(product.images[0], product.cover_image);
      assert.ok(product.images.every((url) => url.startsWith("https://dsmar.com/")));
      assert.ok(!("offers" in product) && !("price" in product) && !("availability" in product) && !("countryOfOrigin" in product));

      const pageProduct = listedProducts[index]?.item;
      assert.equal(pageProduct?.productID, product.id);
      assert.equal(pageProduct?.name, product.name.en);
      assert.equal(pageProduct?.description, product.description.en);
      assert.equal(pageProduct?.url, product.url.en);
      assert.deepEqual(product.images.slice(0, 4), pageProduct?.image, `${product.id} image list must begin with the images used in product structured data`);
      await readFile(htmlPathForPath(productPath), "utf8");
      await readFile(htmlPathForPath(`/zh${productPath}`), "utf8");
    }
  }
  assert.ok(productIds.size > 30, "the JSON catalog must include the full published product range");
});

test("catalog category Product entries match localized product detail data", async () => {
  const catalogRoutes = manifest.routes.filter((route) => /^\/catalog\/[^/]+$/.test(route.path));

  for (const route of catalogRoutes) {
    for (const pathname of [route.path, `/zh${route.path}`]) {
      const html = await readFile(htmlPathForPath(pathname), "utf8");
      const canonical = canonicalForPath(pathname);
      const page = schemasIn(html).find((schema) => schema["@type"] === "CollectionPage" && schema.url === canonical);
      const items = page?.mainEntity?.itemListElement ?? [];

      assert.ok(page, `${pathname} must include its CollectionPage schema`);
      assert.ok(items.length > 0, `${pathname} must list its published products`);

      for (const { item } of items) {
        const productUrl = new URL(item.url);
        const productPath = productUrl.pathname.replace(/\/$/, "");
        const productHtml = await readFile(htmlPathForPath(productPath), "utf8");
        const product = schemasIn(productHtml).find((schema) => schema["@type"] === "Product" && schema.url === item.url);

        assert.ok(product, `${pathname} product links must resolve to a Product detail schema`);
        for (const field of ["name", "description", "category", "url"]) {
          assert.equal(item[field], product[field], `${pathname} list entry ${field} must match its detail page`);
        }
        assert.deepEqual(item.image, product.image, `${pathname} list entry images must match its detail page`);
        assert.deepEqual(item.brand, product.brand, `${pathname} list entry brand must match its detail page`);
        assert.equal(item.brand?.["@type"], "Brand", `${pathname} list entry must identify its brand`);
        assert.equal(item.brand?.["@id"], "https://dsmar.com/#brand", `${pathname} products must use the canonical brand entity`);
        for (const htmlToCheck of [html, productHtml]) {
          const brand = schemasIn(htmlToCheck).find((schema) => schema["@type"] === "Brand" && schema["@id"] === item.brand["@id"]);
          assert.ok(brand, `${pathname} must define the brand entity referenced by products`);
          assert.equal(brand.name, "DONGSHENG MARBLE", `${pathname} must define the official displayed brand name`);
          assert.equal(brand.url, "https://dsmar.com", `${pathname} must link the brand to the official site`);
        }
        assert.ok(item.description.trim(), `${pathname} list entry must describe the product`);
      }
    }
  }
});

test("company profile distinguishes business history from legal company founding", async () => {
  for (const pathname of ["/about", "/zh/about"]) {
    const html = await readFile(htmlPathForPath(pathname), "utf8");
    assert.ok(html.includes("1992"), `${pathname} must state when the stone business began`);
    assert.ok(html.includes("2000"), `${pathname} must state when the company was established`);
    assert.doesNotMatch(html, /GLOBAL STONE BLOCK SOURCING|DIRECT GLOBAL QUARRY SOURCING|全球荒料采购能力|全球矿山直采|矿山直供/);
    assert.doesNotMatch(html, /QUALITY ASSURANCE|品质保障/);
    assert.doesNotMatch(html, /LIXIN STONE CITY UPGRADE|DONGSHENG JIASHIDE MINING|立信石材城升级|东升佳士得矿业/);
    assert.match(html, /21 businesses and 65 saws|21家企业的65台拉锯/);
    assert.match(html, /2025/);
  }
});

test("homepage, company profile, and FAQ metadata summarize verified facts in both languages", async () => {
  const expectations = [
    ["/", ["1992", "2000", "marble and granite blocks", "slab processing"], ["1992", "2000", "大理石、花岗岩荒料", "大板生产加工"]],
    ["/about", ["Fujian Dongsheng Stone Industry Co., Ltd.", "Shuitou", "1992", "marble and granite blocks"], ["福建省东升石业股份有限公司", "水头镇", "1992"]],
    ["/faq", ["natural marble", "engineered stone", "stock", "specifications"], ["天然大理石", "人造石", "库存", "规格"]],
  ];

  for (const [pathname, englishPhrases, chinesePhrases] of expectations) {
    for (const [route, phrases, limit] of [[pathname === "/" ? "/" : pathname, englishPhrases, 180], [pathname === "/" ? "/zh/" : `/zh${pathname}`, chinesePhrases, 100]]) {
      const html = await readFile(htmlPathForPath(route), "utf8");
      const descriptionTag = html.match(/<meta\s+name="description"[^>]*>/i)?.[0] ?? "";
      const description = decodeHtmlText(attribute(descriptionTag, "content"));
      assert.ok(description, `${route} must have a description`);
      assert.ok(description.length <= limit, `${route} description must stay concise (${description.length}/${limit})`);
      for (const phrase of phrases) {
        assert.ok(description.toLowerCase().includes(phrase.toLowerCase()), `${route} must include ${phrase}`);
      }
    }
  }
});

test("homepage does not promise ready stock without current inventory data", async () => {
  for (const pathname of ["/", "/zh/"]) {
    const html = await readFile(htmlPathForPath(pathname), "utf8");
    assert.doesNotMatch(html, /Ready stock|现货常备/);
  }
});

test("English and Chinese homepages prerender every stone series link", async () => {
  const series = ["white-series", "beige-series", "grey-series", "dark-series", "color-series", "pattern-series"];

  for (const pathname of ["/", "/zh/"]) {
    const html = await readFile(htmlPathForPath(pathname), "utf8");
    const routePrefix = pathname === "/zh/" ? "/zh" : "";
    for (const seriesKey of series) {
      assert.ok(html.includes(`href="${routePrefix}/catalog/${seriesKey}"`), `${pathname} must prerender the ${seriesKey} link`);
    }
    assert.doesNotMatch(html, /animate-pulse/, `${pathname} must not prerender empty catalog skeletons`);
  }
});

test("every prerendered page links to its equivalent in the other language", async () => {
  const pages = [
    ...manifest.routes.map((route) => ({
      pathname: route.path,
      alternatePath: `/zh${route.path === "/" ? "/" : route.path}`,
      label: "切换到中文",
    })),
    ...manifest.localizedRoutes.map((route) => ({
      pathname: route.path,
      alternatePath: route.path.replace(/^\/zh(?=\/|$)/, "") || "/",
      label: "Switch to English",
    })),
  ];

  for (const page of pages) {
    const html = await readFile(htmlPathForPath(page.pathname), "utf8");
    const languageLink = [...html.matchAll(/<a\b[^>]*aria-label="(?:切换到中文|Switch to English)"[^>]*>/g)]
      .map(([tag]) => tag)
      .find((tag) => attribute(tag, "aria-label") === page.label);

    assert.ok(languageLink, `${page.pathname} must render a language link in server HTML`);
    assert.equal(
      new URL(attribute(languageLink, "href"), "https://dsmar.com").pathname.replace(/\/+$/, "") || "/",
      page.alternatePath.replace(/\/+$/, "") || "/",
      `${page.pathname} language link must point to its equivalent page`,
    );
  }
});

test("organization address structured data follows the page language", async () => {
  const expectedAddresses = [
    ["/about/", {
      streetAddress: "15th Floor, Boutique Center, Binhai Avenue",
      addressLocality: "Shuitou, Nan'an",
      addressRegion: "Fujian",
    }],
    ["/zh/about/", {
      streetAddress: "滨海大道精品中心15楼",
      addressLocality: "南安市水头镇",
      addressRegion: "福建省",
    }],
  ];

  for (const [pathname, expected] of expectedAddresses) {
    const html = await readFile(htmlPathForPath(pathname), "utf8");
    const organization = schemasIn(html).find((schema) => schema["@type"] === "Organization");

    assert.ok(organization, `${pathname} must include Organization structured data`);
    assert.deepEqual(organization.address, {
      "@type": "PostalAddress",
      ...expected,
      addressCountry: "CN",
    }, `${pathname} must use the localized company address`);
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

  for (const route of articleRoutes) {
    for (const pathname of [route.path, `/zh${route.path}`]) {
      const html = await readFile(htmlPathForPath(pathname), "utf8");
      const schemas = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>(.*?)<\/script>/gs)]
        .map((match) => JSON.parse(match[1]));
      const article = schemas.find((schema) => schema["@type"] === "Article");
      const visibleCopy = decodeHtmlText(rootContent(html)
        .replace(/<!--[\s\S]*?-->/g, "")
        .replace(/<[^>]+>/g, " "))
        .replace(/\s+/g, " ");
      const expectedByline = pathname.startsWith("/zh/")
        ? "作者：东升大理石 DONGSHENG MARBLE"
        : "By DONGSHENG MARBLE";

      assert.ok(article, `${pathname} must include Article structured data`);
      assert.equal(article.author?.["@id"], "https://dsmar.com/#organization", `${pathname} must identify the publishing organization as author`);
      assert.ok(article.articleSection, `${pathname} must identify its article section`);
      assert.ok(visibleCopy.includes(expectedByline), `${pathname} must show the localized institutional byline`);
    }
  }
});

test("case detail pages describe their galleries and expose the actual image list", async () => {
  const caseRoutes = manifest.routes.filter((route) => /^\/cases\/[^/]+$/.test(route.path));
  assert.equal(caseRoutes.length, 15, "expected all published stone case galleries");

  for (const route of caseRoutes) {
    for (const pathname of [route.path, `/zh${route.path}`]) {
      const html = await readFile(htmlPathForPath(pathname), "utf8");
      const descriptionTag = html.match(/<meta\s+name="description"[^>]*>/i)?.[0] ?? "";
      const description = attribute(descriptionTag, "content");
      const schemas = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>(.*?)<\/script>/gs)]
        .map((match) => JSON.parse(match[1]));
      const gallery = schemas.find((schema) => schema["@type"] === "ImageGallery");
      const imageList = gallery?.mainEntity;

      assert.ok(description.length > 30, `${pathname} must have a useful route-specific description`);
      assert.ok(gallery, `${pathname} must identify its image-gallery page`);
      assert.equal(gallery.url, canonicalForPath(pathname), `${pathname} gallery URL must match canonical`);
      assert.equal(gallery.description, description, `${pathname} visible summary metadata and gallery description must match`);
      assert.ok(imageList?.numberOfItems > 0, `${pathname} must state the published image count`);
      assert.equal(imageList.numberOfItems, imageList.itemListElement.length, `${pathname} must enumerate every gallery image`);
      assert.ok(imageList.itemListElement.every(({ item }) => item["@type"] === "ImageObject" && item.contentUrl.startsWith("https://dsmar.com/")), `${pathname} must list the real site image URLs`);
      assert.ok(decodeHtmlText(rootContent(html)).includes(description), `${pathname} gallery summary must be visible in the page`);
    }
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
  assert.equal(faqSchema.url, "https://dsmar.com/faq/");
  assert.equal(faqSchema.inLanguage, "en");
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

test("Chinese FAQ page uses Chinese questions in locale-specific FAQPage data", async () => {
  const html = await readFile(htmlPathForPath("/zh/faq"), "utf8");
  const schemas = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>(.*?)<\/script>/gs)]
    .map((match) => JSON.parse(match[1]));
  const faqSchema = schemas.find((schema) => schema["@type"] === "FAQPage");

  assert.ok(faqSchema, "Chinese FAQ page must include FAQPage structured data");
  assert.equal(faqSchema.url, "https://dsmar.com/zh/faq/");
  assert.equal(faqSchema.inLanguage, "zh-CN");
  assert.ok(faqSchema.mainEntity.length > 10);
  assert.ok(faqSchema.mainEntity.every(({ name }) => /[\u3400-\u9fff]/.test(name)));
});

test("organization structured data uses the published company identity and contact details", async () => {
  const html = await readFile(htmlPath({ path: "/" }), "utf8");
  const organizationScript = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>(.*?)<\/script>/gs)]
    .map((match) => JSON.parse(match[1]))
    .find((schema) => schema["@type"] === "Organization");

  assert.ok(organizationScript, "homepage must include Organization JSON-LD");
  assert.equal(organizationScript.name, "DONGSHENG MARBLE");
  assert.ok(organizationScript.alternateName.includes("东升大理石"));
  assert.ok(organizationScript.alternateName.includes("DONGSHENG STONE"));
  assert.equal(organizationScript.logo, "https://dsmar.com/logo-en.png");
  assert.equal(organizationScript.description, "Sales and wholesale of imported marble and granite blocks; production and processing of marble and granite slabs; and import-export trade.");
  assert.equal(organizationScript.legalName, "福建省东升石业股份有限公司", "legal name must match the official company profile");
  assert.equal(organizationScript.foundingDate, "2000", "foundingDate must use the legal company establishment year, not the earlier business milestone");
  assert.deepEqual(organizationScript.knowsAbout, [
    "Imported marble and granite block sales and wholesale",
    "Marble and granite slab production and processing",
    "Natural stone import-export trade",
  ]);
  assert.equal(organizationScript.telephone, "+86 139 5994 8672");
  assert.equal(organizationScript.email, "dongshengmarble@gmail.com");
  assert.equal(organizationScript.address.addressLocality, "Shuitou, Nan'an");
  assert.equal(organizationScript.contactPoint.email, "dongshengmarble@gmail.com");

  const chineseHtml = await readFile(htmlPathForPath("/zh/"), "utf8");
  const chineseOrganization = [...chineseHtml.matchAll(/<script[^>]*application\/ld\+json[^>]*>(.*?)<\/script>/gs)]
    .map((match) => JSON.parse(match[1]))
    .find((schema) => schema["@type"] === "Organization");
  const websiteFrom = (pageHtml) => [...pageHtml.matchAll(/<script[^>]*application\/ld\+json[^>]*>(.*?)<\/script>/gs)]
    .map((match) => JSON.parse(match[1]))
    .find((schema) => schema["@type"] === "WebSite");
  const englishWebsite = websiteFrom(html);
  const chineseWebsite = websiteFrom(chineseHtml);
  assert.equal(organizationScript.url, "https://dsmar.com/", "Organization URL must stay stable across locales");
  assert.equal(chineseOrganization.url, organizationScript.url, "Chinese and English pages must identify the same Organization URL");
  assert.equal(englishWebsite.url, "https://dsmar.com/", "WebSite URL must identify the canonical site root");
  assert.equal(chineseWebsite.url, englishWebsite.url, "Chinese and English pages must identify the same WebSite URL");
  assert.deepEqual(englishWebsite.inLanguage, ["en", "zh-CN"], "WebSite must declare both published languages");
  assert.deepEqual(chineseWebsite.inLanguage, englishWebsite.inLanguage, "WebSite language data must stay consistent across locales");
  assert.equal(chineseOrganization.description, "主营进口大理石、花岗岩荒料销售与批发，大理石、花岗岩大板生产加工及进出口贸易。");
  assert.equal(chineseOrganization.foundingDate, "2000");
  assert.deepEqual(chineseOrganization.knowsAbout, ["进口大理石和花岗岩荒料销售与批发", "大理石和花岗岩大板生产加工", "石材进出口贸易"]);

  const environmentalEvaluationUrl = "https://sthjj.quanzhou.gov.cn/xxgk/wryxxgk/jczf/202411/t20241119_3106334.htm";
  const environmentalEvaluation = (organization) => (organization.subjectOf ?? [])
    .find((source) => source.url === environmentalEvaluationUrl);
  const englishEvaluation = environmentalEvaluation(organizationScript);
  const chineseEvaluation = environmentalEvaluation(chineseOrganization);
  assert.ok(englishEvaluation, "English Organization data must cite the official environmental evaluation");
  assert.ok(chineseEvaluation, "Chinese Organization data must cite the official environmental evaluation");
  assert.equal(englishEvaluation.name, "Quanzhou 2024 Corporate Environmental Credit Evaluation Results (Batch 2): Hou Bang Plant Record");
  assert.equal(englishEvaluation.description, "The official notice lists Fujian Dongsheng Stone Industry Co., Ltd. (Hou Bang plant) as “Environmentally Good Enterprise.” This entry applies to the Hou Bang plant and does not represent the company's other sites.");
  assert.equal(chineseEvaluation.name, "泉州市2024年企业环境信用动态评价结果公告（第二批）：后邦厂区记录");
  assert.equal(chineseEvaluation.description, "官方公告将福建省东升石业股份有限公司（后邦厂区）列为“环保良好企业”。此记录针对后邦厂区，不代表公司的其他厂区。");
});

test("breadcrumbs use visible category, product, and article names instead of URL slugs", async () => {
  const cases = [
    ["/catalog/white-series/ds-baina", ["Stone Catalog", "WHITE SERIES", "Bena White"]],
    ["/blog/natural-marble-care-guide", ["Articles", "Natural Marble Care: Cleaning, Spills and Sealing"]],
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

test("stone gallery index is discoverable and uses only real gallery data", async () => {
  const route = routeByPath.get("/cases");
  assert.ok(route, "case index must be prerendered");
  assert.equal(route.indexable, true, "case index must be included in sitemap");

  const html = await readFile(htmlPath(route), "utf8");
  assert.match(html, /<title>Stone Galleries \| Dongsheng Marble<\/title>/);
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

test("stone gallery detail titles and headings identify the gallery purpose", async () => {
  const caseRoutes = manifest.routes.filter((route) => /^\/cases\/[^/]+$/.test(route.path));
  assert.ok(caseRoutes.length > 10, "case detail routes must be prerendered");

  for (const route of caseRoutes) {
    const englishHtml = await readFile(htmlPath(route), "utf8");
    const localizedPath = `/zh${route.path}`;
    const chineseHtml = await readFile(htmlPathForPath(localizedPath), "utf8");
    const englishHeading = headingText(englishHtml);
    const chineseHeading = headingText(chineseHtml);

    assert.match(englishHeading, / (?:STONE|MARBLE) GALLERY$/i, `${route.path} H1 must identify the stone or marble gallery`);
    assert.match(chineseHeading, /石材图集$/, `${localizedPath} H1 must identify the stone gallery`);
    assert.match(englishHtml, /<title>[^<]+ (?:Stone|Marble) Gallery \| DONGSHENG MARBLE<\/title>/);
    assert.match(chineseHtml, /<title>[^<]+石材图集 \| DONGSHENG MARBLE<\/title>/);
  }
});

test("legacy collection URLs permanently redirect to current catalog and case pages", async () => {
  const config = JSON.parse(await readFile(path.resolve("vercel.json"), "utf8"));
  const redirects = new Map(config.redirects.map(({ source, destination, permanent }) => [source, { destination, permanent }]));

  for (const [source, destination] of [
    ["/contact-us", "https://dsmar.com/contact/"],
    ["/contact-us/", "https://dsmar.com/contact/"],
    ["/contact-us/:path*", "https://dsmar.com/contact/:path*"],
    ["/collections", "/catalog"],
    ["/collections/product/:id", "/catalog"],
    ["/collections/marble", "/cases"],
  ]) {
    assert.deepEqual(redirects.get(source), { destination, permanent: true }, `${source} must redirect permanently`);
    assert.ok(!routeByPath.has(source), `${source} must not ship the legacy third-party gallery`);
    assert.ok(!sitemap.includes(source), `${source} must not be in the sitemap`);
  }
});

test("unknown URLs use a dedicated noindex 404 document instead of the homepage fallback", async () => {
  const config = JSON.parse(await readFile(path.resolve("vercel.json"), "utf8"));
  const html = await readFile(path.join(dist, "404.html"), "utf8");
  const robotsTag = html.match(/<meta\s+name="robots"[^>]*>/i)?.[0] ?? "";
  const wwwRedirect = config.redirects.find((redirect) => redirect.has?.some(({ type, value }) => type === "host" && value === "www\\.dsmar\\.com"));

  assert.equal(config.rewrites?.length ?? 0, 0, "a catch-all SPA rewrite would turn unknown URLs into soft 404s");
  assert.equal(wwwRedirect?.destination, "https://dsmar.com/:path*", "www pages must redirect to the canonical apex host");
  assert.equal(wwwRedirect?.permanent, true);
  assert.match(html, /<title>Page Not Found \| DONGSHENG MARBLE<\/title>/);
  assert.equal(attribute(robotsTag, "content"), "noindex, follow");
  assert.doesNotMatch(html, /<link\s+rel="canonical"/i, "a nonexistent URL must not publish a canonical URL");
  assert.match(html, /<h1[^>]*>Page not found<\/h1>/i);
  assert.match(html, /Return home/);
});
