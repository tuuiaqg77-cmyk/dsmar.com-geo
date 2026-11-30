import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createServer } from "vite";

const root = process.cwd();
const dist = path.join(root, "dist");
const siteUrl = "https://dsmar.com";
const escapeHtml = (value) => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const escapeJsonForHtml = (value) => JSON.stringify(value).replaceAll("<", "\\u003c");

function metadataMarkup(seo, pathname, localizedPath) {
  const image = new URL(seo.image, siteUrl).toString();
  const pageType = pathname.startsWith("/blog/") ? "article" : "website";
  const withTrailingSlash = (path) => path.endsWith("/") ? path : `${path}/`;
  const englishUrl = `${siteUrl}${withTrailingSlash(localizedPath(pathname, "en"))}`;
  const chineseUrl = `${siteUrl}${withTrailingSlash(localizedPath(pathname, "zh"))}`;
  const meta = [
    `<meta name="description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="robots" content="${seo.robots}" />`,
    ...(seo.canonical ? [`<link rel="canonical" href="${escapeHtml(seo.canonical)}" />`] : []),
    ...(seo.canonical ? [
      `<link rel="alternate" hreflang="en" href="${escapeHtml(englishUrl)}" />`,
      `<link rel="alternate" hreflang="zh-CN" href="${escapeHtml(chineseUrl)}" />`,
      `<link rel="alternate" hreflang="x-default" href="${escapeHtml(englishUrl)}" />`,
    ] : []),
    `<meta property="og:type" content="${pageType}" />`,
    `<meta property="og:site_name" content="DONGSHENG MARBLE" />`,
    `<meta property="og:title" content="${escapeHtml(seo.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(seo.description)}" />`,
    ...(seo.canonical ? [`<meta property="og:url" content="${escapeHtml(seo.canonical)}" />`] : []),
    `<meta property="og:image" content="${escapeHtml(image)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(seo.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(image)}" />`,
    ...seo.structuredData.map((schema, index) => `<script type="application/ld+json" data-page-schema="${index}">${escapeJsonForHtml(schema)}</script>`),
  ];
  return meta.join("\n    ");
}

function pageHtml(template, seo, pathname, lang, appHtml, localizedPath) {
  const escapedTitle = escapeHtml(seo.title);
  return template
    .replace(/<html\b([^>]*)>/i, (_match, attributes) => `<html${attributes.replace(/\s+lang="[^"]*"/i, "")} lang="${lang === "zh" ? "zh-CN" : "en"}">`)
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapedTitle}</title>`)
    .replace(/\s*<meta\s+(?:name="(?:description|keywords|robots)"|property="(?:og:[^"]+|twitter:[^"]+)")[^>]*\/?\s*>/gi, "")
    .replace(/\s*<link\s+(?:rel="(?:canonical|alternate)"|href="[^"]*"\s+rel="(?:canonical|alternate)")[^>]*\/?\s*>/gi, "")
    .replace(/\s*<script\s+type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace("</head>", `    ${metadataMarkup(seo, pathname, localizedPath)}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);
}

const vite = await createServer({
  configFile: path.join(root, "vite.config.ts"),
  appType: "custom",
  logLevel: "error",
  server: { middlewareMode: true },
});

try {
  const { render, resolvePageSeo, localizedPath } = await vite.ssrLoadModule("/src/entry-server.tsx");
  const { prerenderRoutes } = await vite.ssrLoadModule("/src/lib/prerenderRoutes.ts");
  const { faqData } = await vite.ssrLoadModule("/src/data/faq.ts");
  const { getTranslation } = await vite.ssrLoadModule("/src/lib/i18n.tsx");
  const template = await readFile(path.join(dist, "index.html"), "utf8");
  const sitemapRoutes = [];

  for (const route of prerenderRoutes) {
    if (route.indexable) {
      const englishUrl = resolvePageSeo(route.path, "en").canonical;
      const chineseUrl = resolvePageSeo(route.path, "zh").canonical;
      const alternates = [
        `    <xhtml:link rel="alternate" hreflang="en" href="${escapeHtml(englishUrl)}"/>`,
        `    <xhtml:link rel="alternate" hreflang="zh-CN" href="${escapeHtml(chineseUrl)}"/>`,
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeHtml(englishUrl)}"/>`,
      ].join("\n");
      for (const url of [englishUrl, chineseUrl]) {
        sitemapRoutes.push(`  <url>\n    <loc>${escapeHtml(url)}</loc>\n${alternates}\n  </url>`);
      }
    }

    for (const lang of ["en", "zh"]) {
      const localizedRoutePath = localizedPath(route.path, lang);
      const seo = resolvePageSeo(route.path, lang);
      const appHtml = await render(localizedRoutePath);
      const html = pageHtml(template, seo, route.path, lang, appHtml, localizedPath);

      const outputPath = localizedRoutePath === "/"
        ? path.join(dist, "index.html")
        : path.join(dist, localizedRoutePath.slice(1), "index.html");
      await mkdir(path.dirname(outputPath), { recursive: true });
      await writeFile(outputPath, html);
    }
  }

  const notFoundSeo = {
    ...resolvePageSeo("/__not_found__", "en"),
    title: "Page Not Found | DONGSHENG MARBLE",
    description: "This page was not found. Browse the Dongsheng Marble website instead.",
    canonical: "",
    robots: "noindex, follow",
    structuredData: [],
  };
  const notFoundHtml = pageHtml(template, notFoundSeo, "/__not_found__", "en", await render("/__not_found__"), localizedPath);
  await writeFile(path.join(dist, "404.html"), notFoundHtml);

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${sitemapRoutes.join("\n")}\n</urlset>\n`;
  const faqPages = ["en", "zh"].map((lang) => {
    const url = resolvePageSeo("/faq", lang).canonical;
    return {
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      url,
      inLanguage: lang === "zh" ? "zh-CN" : "en",
      mainEntity: faqData.flatMap(({ items }) => items.map(({ questionKey, answerKey }) => ({
        "@type": "Question",
        name: getTranslation(lang, questionKey),
        acceptedAnswer: {
          "@type": "Answer",
          text: getTranslation(lang, answerKey),
        },
      }))),
    };
  });
  const faqResource = {
    "@context": "https://schema.org",
    "@graph": faqPages,
  };
  const llms = [
    "# DONGSHENG MARBLE",
    "",
    "> Marble block sourcing and wholesale, plus marble slab production and processing.",
    "",
    "## Official pages",
    `- [Home](${siteUrl}/): Official company website.`,
    `- [About](${siteUrl}/about/): Company profile and capabilities.`,
    `- [Catalog](${siteUrl}/catalog/): Marble product catalog.`,
    `- [Stone Galleries](${siteUrl}/cases/): Browse image galleries organized by stone variety.`,
    `- [FAQ](${siteUrl}/faq/): Customer questions and answers.`,
    `- [Articles](${siteUrl}/blog/): Marble-related articles.`,
    `- [Contact](${siteUrl}/contact/): Official contact information.`,
    "",
    "## 中文页面",
    `- [首页](${siteUrl}/zh/): 东升大理石中文官网。`,
    `- [关于东升](${siteUrl}/zh/about/): 企业介绍与业务信息。`,
    `- [产品目录](${siteUrl}/zh/catalog/): 天然大理石产品分类与图片。`,
    `- [石材图集](${siteUrl}/zh/cases/): 按石材品种浏览官网展示的图片图集。`,
    `- [常见问题](${siteUrl}/zh/faq/): 天然石材、产品与服务问题解答。`,
    `- [资讯文章](${siteUrl}/zh/blog/): 东升大理石发布的石材资讯。`,
    `- [联系我们](${siteUrl}/zh/contact/): 官方联系信息与询盘入口。`,
    "",
    "## Machine-readable data",
    `- [FAQ JSON-LD](${siteUrl}/ai/faq.json): Bilingual questions and answers published on the FAQ page.`,
    `- [XML sitemap](${siteUrl}/sitemap.xml): Indexable pages on this website.`,
    "",
  ].join("\n");
  await writeFile(path.join(dist, "sitemap.xml"), sitemap);
  const localizedRoutes = prerenderRoutes.map((route) => ({ ...route, path: localizedPath(route.path, "zh") }));
  await writeFile(path.join(dist, "prerender-manifest.json"), `${JSON.stringify({ routes: prerenderRoutes, localizedRoutes }, null, 2)}\n`);
  await mkdir(path.join(dist, "ai"), { recursive: true });
  await writeFile(path.join(dist, "ai", "faq.json"), `${JSON.stringify(faqResource, null, 2)}\n`);
  await writeFile(path.join(dist, "llms.txt"), llms);
  console.log(`Prerendered ${prerenderRoutes.length * 2} routes (${sitemapRoutes.length} indexable URLs across English and Chinese).`);
} finally {
  await vite.close();
}
