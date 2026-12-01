import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createServer } from "vite";

const root = process.cwd();
const dist = path.join(root, "dist");
const siteUrl = "https://dsmar.com";
const companyIdentifierSource = "https://sthjj.quanzhou.gov.cn/xxgk/wryxxgk/jczf/202411/t20241119_3106334.htm";
const companyHistorySource = `${siteUrl}/about/#company-history`;
const companyHistorySourceZh = `${siteUrl}/zh/about/#company-history`;
const companyProfileSource = `${siteUrl}/about/`;
const companyProfileSourceZh = `${siteUrl}/zh/about/`;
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
  const { faqData, getFaqTranslation } = await vite.ssrLoadModule("/src/data/faq.ts");
  const { default: catalogCategories } = await vite.ssrLoadModule("/src/data/catalog.ts");
  const { blogPosts } = await vite.ssrLoadModule("/src/content/blog-cn.ts");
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
      mainEntity: faqData.flatMap(({ items }) => items.map(({ questionKey, answerKey, sources = [] }) => ({
        "@type": "Question",
        name: getFaqTranslation(lang, questionKey),
        acceptedAnswer: {
          "@type": "Answer",
          text: getFaqTranslation(lang, answerKey),
          ...(sources.length ? {
            citation: sources.map((source) => ({
              "@type": "CreativeWork",
              name: source.name[lang],
              url: source.url,
            })),
          } : {}),
        },
      }))),
    };
  });
  const faqResource = {
    "@context": "https://schema.org",
    "@graph": faqPages,
  };
  const getCatalogTranslation = (lang, key) => {
    const translation = getTranslation(lang, key);
    if (translation === key) throw new Error(`Missing catalog translation: ${key}`);
    return translation;
  };
  const catalogJson = {
    version: "1.0",
    name: "DONGSHENG MARBLE Natural Stone Catalog",
    description: {
      en: "A bilingual index of natural stone varieties and images published in the official Dongsheng Marble catalog.",
      zh: "东升大理石官网发布的天然石材品种与图片双语目录。",
    },
    inLanguage: ["en", "zh-CN"],
    source: {
      en: `${siteUrl}/catalog/`,
      zh: `${siteUrl}/zh/catalog/`,
    },
    note: {
      en: "Catalog entries identify varieties shown on the website. They do not confirm current stock, dimensions, stone origin, finish, or price. Contact Dongsheng to confirm availability and project requirements.",
      zh: "目录条目用于识别官网展示的品种，不代表当前库存、尺寸、石材产地、表面加工或价格。供货情况和项目要求请联系东升确认。",
    },
    category_count: catalogCategories.length,
    product_count: catalogCategories.reduce((total, category) => total + category.products.length, 0),
    categories: catalogCategories.map((category) => ({
      id: category.key,
      name: {
        en: getCatalogTranslation("en", `catalog_category_${category.key}_name`),
        zh: getCatalogTranslation("zh", `catalog_category_${category.key}_name`),
      },
      description: {
        en: getCatalogTranslation("en", `catalog_category_${category.key}_desc`),
        zh: getCatalogTranslation("zh", `catalog_category_${category.key}_desc`),
      },
      url: {
        en: `${siteUrl}/catalog/${category.key}/`,
        zh: `${siteUrl}/zh/catalog/${category.key}/`,
      },
      product_count: category.products.length,
      products: category.products.map((product) => ({
        id: product.id,
        name: {
          en: getCatalogTranslation("en", `catalog_product_${product.id}_name`),
          zh: getCatalogTranslation("zh", `catalog_product_${product.id}_name`),
        },
        description: {
          en: getCatalogTranslation("en", `catalog_product_${product.id}_tagline`),
          zh: getCatalogTranslation("zh", `catalog_product_${product.id}_tagline`),
        },
        url: {
          en: `${siteUrl}/catalog/${category.key}/${product.id}/`,
          zh: `${siteUrl}/zh/catalog/${category.key}/${product.id}/`,
        },
        cover_image: new URL(product.cover, siteUrl).toString(),
        images: [...new Set([product.cover, ...(product.images ?? [])])]
          .map((imagePath) => new URL(imagePath, siteUrl).toString()),
      })),
    })),
  };
  const catalogMarkdown = [
    "# DONGSHENG MARBLE Product Catalog",
    "",
    "> This bilingual index reflects products currently listed on the official website. Names and descriptions are catalog labels; they do not confirm current stock, dimensions, stone origin, finish, or price. Contact Dongsheng to confirm current availability and project requirements.",
    "> 本双语索引根据东升官网当前展示的产品整理。名称和简介仅用于识别目录品种，不代表当前库存、尺寸、石材产地、表面加工或价格；供货信息和项目要求请联系东升确认。",
    "",
    `- English source: [Official Product Catalog](${siteUrl}/catalog/)`,
    `- 中文来源：[东升官网产品目录](${siteUrl}/zh/catalog/)`,
    "",
    ...catalogCategories.flatMap((category) => {
      const categoryNameEn = getCatalogTranslation("en", `catalog_category_${category.key}_name`);
      const categoryNameZh = getCatalogTranslation("zh", `catalog_category_${category.key}_name`);
      const categoryPath = `/catalog/${category.key}/`;
      return [
        `## ${categoryNameEn} / ${categoryNameZh}`,
        "",
        `- [${categoryNameEn}](${siteUrl}${categoryPath}) · [${categoryNameZh}](${siteUrl}/zh${categoryPath})`,
        ...category.products.map((product) => {
          const nameEn = getCatalogTranslation("en", `catalog_product_${product.id}_name`);
          const nameZh = getCatalogTranslation("zh", `catalog_product_${product.id}_name`);
          const taglineEn = getCatalogTranslation("en", `catalog_product_${product.id}_tagline`);
          const taglineZh = getCatalogTranslation("zh", `catalog_product_${product.id}_tagline`);
          const productPath = `${categoryPath}${product.id}/`;
          const imageUrl = new URL(product.cover, siteUrl).toString();
          return `- **${nameEn} / ${nameZh}** (ID: ${product.id}) — ${taglineEn} / ${taglineZh} [English page](${siteUrl}${productPath}) · [中文页面](${siteUrl}/zh${productPath}) · [Image](${imageUrl})`;
        }),
        "",
      ];
    }),
  ].join("\n");
  const faqMarkdown = [
    "# DONGSHENG MARBLE FAQ",
    "",
    "> These answers mirror the official FAQ page. Product availability and project-specific specifications must be confirmed with Dongsheng.",
    "> 以下内容对应官网常见问题页面。产品供货和项目具体规格请向东升确认。",
    `- English source: [Official FAQ](${siteUrl}/faq/)`,
    `- 中文来源：[官网常见问题](${siteUrl}/zh/faq/)`,
    "",
    "## English",
    "",
    ...faqData.flatMap((group) => [
      `### ${getFaqTranslation("en", group.categoryKey)}`,
      "",
      ...group.items.flatMap(({ questionKey, answerKey, sources = [] }) => [
        `#### ${getFaqTranslation("en", questionKey)}`,
        "",
        getFaqTranslation("en", answerKey),
        ...(sources.length ? [
          "",
          `Sources: ${sources.map((source) => `[${source.name.en}](${source.url})`).join("; ")}`,
        ] : []),
        "",
      ]),
    ]),
    "## 中文",
    "",
    ...faqData.flatMap((group) => [
      `### ${getFaqTranslation("zh", group.categoryKey)}`,
      "",
      ...group.items.flatMap(({ questionKey, answerKey, sources = [] }) => [
        `#### ${getFaqTranslation("zh", questionKey)}`,
        "",
        getFaqTranslation("zh", answerKey),
        ...(sources.length ? [
          "",
          `参考资料：${sources.map((source) => `[${source.name.zh}](${source.url})`).join("；")}`,
        ] : []),
        "",
      ]),
    ]),
  ].join("\n");
  const articlesMarkdown = [
    "# DONGSHENG MARBLE Articles",
    "",
    "> This index lists published English and Chinese articles, their summaries, publication dates, and cited sources. The linked article is the source of record for the full content.",
    "> 本索引列出已发布的中英文文章、摘要、发布日期和引用来源；完整内容以对应文章页面为准。",
    "",
    ...blogPosts.flatMap((post) => [
      `## ${post.title.en} / ${post.title.zh}`,
      "",
      `- Published: ${post.date}`,
      ...(post.updatedAt ? [`- Updated: ${post.updatedAt}`] : []),
      `- Category: ${post.category.en} / ${post.category.zh}`,
      `- [English article](${siteUrl}/blog/${post.slug}/) · [中文文章](${siteUrl}/zh/blog/${post.slug}/)`,
      `- English summary: ${post.summary.en}`,
      `- 中文摘要：${post.summary.zh}`,
      ...(post.sources?.length ? [
        `- Sources: ${post.sources.map((source) => `[${source.name.en} / ${source.name.zh}](${source.url})`).join("; ")}`,
      ] : []),
      "",
    ]),
  ].join("\n");
  const llms = [
    "# DONGSHENG MARBLE",
    "",
    "> Sales and wholesale of imported marble and granite blocks, slab production and processing, and import-export trade.",
    "",
    "## Company identity",
    "- Website brand: DONGSHENG MARBLE (东升大理石); the site also uses DONGSHENG STONE.",
    "- Legal entity listed in the site's Organization data: Fujian Dongsheng Stone Industry Co., Ltd. (福建省东升石业股份有限公司).",
    `- China Unified Social Credit Code: 913500007173914836 ([Quanzhou Ecology and Environment Bureau listing](${companyIdentifierSource})).`,
    `- The stone business began in 1992; the company was established in 2000 ([Dongsheng company history timeline](${companyHistorySource})).`,
    `- Located in Shuitou Town, Nan'an, Fujian, China ([official contact page](${siteUrl}/contact/)).`,
    `- Official contact: phone +86 139 5994 8672; email dongshengmarble@gmail.com ([contact page](${siteUrl}/contact/)).`,
    `- Business: sales and wholesale of imported marble and granite blocks; marble and granite slab production and processing; import-export trade ([Dongsheng company profile](${companyProfileSource})).`,
    "- Catalog pages show product varieties and images; confirm current stock and project-specific supply directly with the company.",
    `- Sources: [Company profile](${siteUrl}/about/) and [Catalog](${siteUrl}/catalog/).`,
    "",
    "## 企业信息（中文）",
    "- 官网品牌：DONGSHENG MARBLE（东升大理石），官网也使用 DONGSHENG STONE 名称。",
    "- 官网 Organization 数据列出的企业名称：福建省东升石业股份有限公司（Fujian Dongsheng Stone Industry Co., Ltd.）。",
    `- 统一社会信用代码：913500007173914836（[泉州市生态环境局公开名单](${companyIdentifierSource})）。`,
    `- 东升石材业务始于1992年；公司成立于2000年（[东升官网发展历程](${companyHistorySourceZh})）。`,
    `- 企业位于福建省南安市水头镇（[官方联系页面](${siteUrl}/zh/contact/)）。`,
    `- 官方联系渠道：电话 +86 139 5994 8672；邮箱 dongshengmarble@gmail.com（[官方联系页面](${siteUrl}/zh/contact/)）。`,
    `- 业务包括进口大理石、花岗岩荒料销售与批发，大理石、花岗岩大板生产加工及进出口贸易（[东升官网公司简介](${companyProfileSourceZh})）。`,
    "- 产品目录展示品种和图片；当前库存及具体项目供货情况请向公司确认。",
    `- 信息来源：[关于东升](${siteUrl}/zh/about/)和[产品目录](${siteUrl}/zh/catalog/)。`,
    "",
    "## Official pages",
    `- [Home](${siteUrl}/): Official company website.`,
    `- [About](${siteUrl}/about/): Company profile and capabilities.`,
    `- [Catalog](${siteUrl}/catalog/): Natural stone product categories and images.`,
    `- [Stone Galleries](${siteUrl}/cases/): Browse image galleries organized by stone variety.`,
    `- [FAQ](${siteUrl}/faq/): Customer questions and answers.`,
    `- [Articles](${siteUrl}/blog/): Marble-related articles.`,
    `- [Contact](${siteUrl}/contact/): Official contact information.`,
    "",
    "## 中文页面",
    `- [首页](${siteUrl}/zh/): 东升大理石中文官网。`,
    `- [关于东升](${siteUrl}/zh/about/): 企业介绍与业务信息。`,
    `- [产品目录](${siteUrl}/zh/catalog/): 天然石材产品分类与图片。`,
    `- [石材图集](${siteUrl}/zh/cases/): 按石材品种浏览官网展示的图片图集。`,
    `- [常见问题](${siteUrl}/zh/faq/): 天然石材、产品与服务问题解答。`,
    `- [资讯文章](${siteUrl}/zh/blog/): 东升大理石发布的石材资讯。`,
    `- [联系我们](${siteUrl}/zh/contact/): 官方联系信息与询盘入口。`,
    "",
    "## Machine-readable data",
    `- [FAQ JSON-LD](${siteUrl}/ai/faq.json): Bilingual questions and answers published on the FAQ page.`,
    `- [Product catalog (JSON)](${siteUrl}/ai/catalog.json): Structured bilingual categories, product names and descriptions, canonical pages, and published product images. Availability and specifications require confirmation.`,
    `- [Product catalog (Markdown)](${siteUrl}/ai/catalog.md): Bilingual product names, catalog descriptions, product pages, and images. Availability and specifications require confirmation.`,
    `- [FAQ (Markdown)](${siteUrl}/ai/faq.md): The published questions and answers in English and Chinese.`,
    `- [Articles (Markdown)](${siteUrl}/ai/articles.md): Bilingual article titles, publication dates, summaries, and cited sources.`,
    `- [XML sitemap](${siteUrl}/sitemap.xml): Indexable pages on this website.`,
    "",
  ].join("\n");
  await writeFile(path.join(dist, "sitemap.xml"), sitemap);
  const localizedRoutes = prerenderRoutes.map((route) => ({ ...route, path: localizedPath(route.path, "zh") }));
  await writeFile(path.join(dist, "prerender-manifest.json"), `${JSON.stringify({ routes: prerenderRoutes, localizedRoutes }, null, 2)}\n`);
  await mkdir(path.join(dist, "ai"), { recursive: true });
  await writeFile(path.join(dist, "ai", "faq.json"), `${JSON.stringify(faqResource, null, 2)}\n`);
  await writeFile(path.join(dist, "ai", "catalog.json"), `${JSON.stringify(catalogJson, null, 2)}\n`);
  await writeFile(path.join(dist, "ai", "catalog.md"), `${catalogMarkdown}\n`);
  await writeFile(path.join(dist, "ai", "faq.md"), `${faqMarkdown}\n`);
  await writeFile(path.join(dist, "ai", "articles.md"), `${articlesMarkdown}\n`);
  await writeFile(path.join(dist, "llms.txt"), llms);
  console.log(`Prerendered ${prerenderRoutes.length * 2} routes (${sitemapRoutes.length} indexable URLs across English and Chinese).`);
} finally {
  await vite.close();
}
