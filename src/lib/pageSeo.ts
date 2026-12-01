import categories from "@/data/catalog";
import { blogPosts } from "@/content/blog-cn";
import { faqData, getFaqSources, getFaqTranslation } from "@/data/faq";
import { getProjectCase, projectCases } from "@/data/projectCases";
import type { ProjectCase } from "@/data/projectCases";
import { getTranslation } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";

export const siteUrl = "https://dsmar.com";
const brand = "DONGSHENG MARBLE";

export type PageSeo = {
  title: string;
  description: string;
  canonical: string;
  robots: "index, follow" | "noindex, follow";
  image: string;
  structuredData: Record<string, unknown>[];
};

export const absoluteUrl = (path: string) => new URL(path, siteUrl).toString();
export function localizedPath(path: string, lang: Lang) {
  const pathname = `/${path.replace(/^\/+|\/+$/g, "")}`.replace(/^\/$/, "/");
  const englishPath = pathname.replace(/^\/zh(?=\/|$)/, "") || "/";
  return lang === "zh" ? `/zh${englishPath === "/" ? "/" : englishPath}` : englishPath;
}

const pageUrl = (path: string, lang: Lang = "en") => {
  const localized = localizedPath(path, lang);
  return absoluteUrl(localized.endsWith("/") ? localized : `${localized}/`);
};
export const localizedBrand = (lang: Lang) => lang === "zh" ? "东升大理石 DONGSHENG MARBLE" : brand;

function findCatalogProduct(projectCase: ProjectCase) {
  for (const category of categories) {
    const product = category.products.find((item) => item.name === projectCase.name);
    if (product) return { category, product };
  }
  return undefined;
}

export function projectCaseGalleryLabel(projectCase: ProjectCase, lang: Lang) {
  if (lang === "zh") return `${projectCase.name}石材图集`;

  const caseName = projectCase.en;
  const suffix = /\b(?:stone|marble)$/i.test(caseName) ? " Gallery" : " Stone Gallery";
  return `${caseName}${suffix}`;
}

export function describeProjectCase(projectCase: ProjectCase, lang: Lang) {
  const caseTitle = lang === "zh" ? projectCase.name : projectCase.en;
  const imageCount = projectCase.images.length;
  const catalogMatch = findCatalogProduct(projectCase);
  const galleryLabel = projectCaseGalleryLabel(projectCase, "en").toLowerCase();
  if (catalogMatch) {
    const tagline = getTranslation(lang, `catalog_product_${catalogMatch.product.id}_tagline`);
    return lang === "zh"
      ? `东升大理石「${caseTitle}」图集收录 ${imageCount} 张图片。${tagline} 可在下方浏览完整图集。`
      : `Browse Dongsheng Marble's ${galleryLabel} with ${imageCount} images. ${tagline} View the full gallery below.`;
  }
  return lang === "zh"
    ? `东升大理石「${caseTitle}」图集收录 ${imageCount} 张图片，可逐张查看官网发布的图集内容。`
    : `Browse Dongsheng Marble's ${galleryLabel}, with ${imageCount} published images available to view individually.`;
}

export function describeProjectGalleryIndex(lang: Lang) {
  const imageCount = projectCases.reduce((total, projectCase) => total + projectCase.images.length, 0);
  const examples = ["ziqi-donglai", "snow-mountain-jade", "hanbaiyu"]
    .map((slug) => getProjectCase(slug))
    .filter((projectCase): projectCase is ProjectCase => Boolean(projectCase))
    .map((projectCase) => lang === "zh" ? projectCase.name : projectCase.en);
  const exampleNames = lang === "zh"
    ? examples.join("、")
    : `${examples.slice(0, -1).join(", ")} and ${examples.at(-1)}`;

  return lang === "zh"
    ? `浏览东升大理石官网的${projectCases.length}组石材图集，共${imageCount}张图片，包含${exampleNames}等品种；逐组查看已发布图片。`
    : `Browse ${projectCases.length} Dongsheng Marble stone galleries with ${imageCount} images, including ${exampleNames}. View the published images in each gallery.`;
}

function breadcrumbLabel(segment: string, lang: Lang, precedingSegments: string[] = []) {
  const labels: Record<string, Record<Lang, string>> = {
    about: { zh: "关于东升", en: "About Dongsheng" },
    contact: { zh: "联系我们", en: "Contact" },
    faq: { zh: "常见问题", en: "FAQ" },
    catalog: { zh: "石材目录", en: "Stone Catalog" },
    blog: { zh: "资讯", en: "Articles" },
    cases: { zh: "石材图集", en: "Stone Gallery" },
  };
  if (precedingSegments[0] === "catalog") {
    if (precedingSegments.length === 1) {
      const category = categories.find((item) => item.key === segment);
      if (category) return getTranslation(lang, `catalog_category_${category.key}_name`);
    }
    if (precedingSegments.length === 2) {
      const category = categories.find((item) => item.key === precedingSegments[1]);
      const product = category?.products.find((item) => item.id === segment);
      if (product) return getTranslation(lang, `catalog_product_${product.id}_name`);
    }
  }
  if (precedingSegments[0] === "blog") {
    const post = blogPosts.find((item) => item.slug === segment);
    if (post) return post.title[lang];
  }
  if (precedingSegments[0] === "cases") {
    const projectCase = getProjectCase(segment);
    if (projectCase) return lang === "zh" ? projectCase.name : projectCase.en;
  }
  return labels[segment]?.[lang] ?? segment;
}

function makeStructuredData(pathname: string, lang: Lang, image: string, pageCopy: { title: string; description: string }) {
  const canonical = pageUrl(pathname, lang);
  const schemas: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: brand,
      legalName: "福建省东升石业股份有限公司",
      identifier: {
        "@type": "PropertyValue",
        propertyID: "China Unified Social Credit Code",
        value: "913500007173914836",
      },
      alternateName: ["东升大理石", "DONGSHENG STONE", "Fujian Dongsheng Stone Industry Co., Ltd."],
      subjectOf: [
        {
          "@type": "WebPage",
          "@id": "https://www.quanzhou.gov.cn/zfb/xxgk/zfxxgkzl/zfxxgkml/srmzfxxgkml/fpjyylshzc/202603/P020260313464297066973.pdf",
          url: "https://www.quanzhou.gov.cn/zfb/xxgk/zfxxgkzl/zfxxgkml/srmzfxxgkml/fpjyylshzc/202603/P020260313464297066973.pdf",
          name: lang === "zh"
            ? "泉州市2025年度民营经济纳税百强企业名单（第72位）"
            : "Quanzhou 2025 Private-Sector Taxpayer Top 100 List (Ranked 72nd)",
        },
        {
          "@type": "WebPage",
          "@id": "https://www.quanzhou.gov.cn/zfb/xxgk/zfxxgkzl/zfxxgkml/srmzfxxgkml/yzdggqtxx/202502/t20250213_3139452.htm",
          url: "https://www.quanzhou.gov.cn/zfb/xxgk/zfxxgkzl/zfxxgkml/srmzfxxgkml/yzdggqtxx/202502/t20250213_3139452.htm",
          name: lang === "zh"
            ? "泉州市2024年度民营经济纳税百强企业名单（第82位）"
            : "Quanzhou 2024 Private-Sector Taxpayer Top 100 List (Ranked 82nd)",
        },
        {
          "@type": "WebPage",
          "@id": "https://sthjj.quanzhou.gov.cn/xxgk/wryxxgk/jczf/202411/t20241119_3106334.htm",
          url: "https://sthjj.quanzhou.gov.cn/xxgk/wryxxgk/jczf/202411/t20241119_3106334.htm",
          name: lang === "zh"
            ? "泉州市2024年企业环境信用动态评价结果公告（第二批）：后邦厂区记录"
            : "Quanzhou 2024 Corporate Environmental Credit Evaluation Results (Batch 2): Hou Bang Plant Record",
          description: lang === "zh"
            ? "官方公告将福建省东升石业股份有限公司（后邦厂区）列为“环保良好企业”。此记录针对后邦厂区，不代表公司的其他厂区。"
            : "The official notice lists Fujian Dongsheng Stone Industry Co., Ltd. (Hou Bang plant) as “Environmentally Good Enterprise.” This entry applies to the Hou Bang plant and does not represent the company's other sites.",
        },
        {
          "@type": "WebPage",
          "@id": "https://gxj.quanzhou.gov.cn/zwgk/tzgg/202210/t20221019_2788897.htm",
          url: "https://gxj.quanzhou.gov.cn/zwgk/tzgg/202210/t20221019_2788897.htm",
          name: lang === "zh"
            ? "泉州市2022年市级工业龙头企业名单"
            : "Quanzhou 2022 Municipal Industrial Leader Enterprises List",
        },
      ],
      foundingDate: "2000",
      logo: absoluteUrl("/logo-en.png"),
      description: lang === "zh"
        ? "主营进口大理石、花岗岩荒料销售与批发，大理石、花岗岩大板生产加工及进出口贸易。"
        : "Sales and wholesale of imported marble and granite blocks; production and processing of marble and granite slabs; and import-export trade.",
      knowsAbout: lang === "zh"
        ? ["进口大理石和花岗岩荒料销售与批发", "大理石和花岗岩大板生产加工", "石材进出口贸易"]
        : ["Imported marble and granite block sales and wholesale", "Marble and granite slab production and processing", "Natural stone import-export trade"],
      url: absoluteUrl("/"),
      telephone: "+86 139 5994 8672",
      email: "dongshengmarble@gmail.com",
      address: {
        "@type": "PostalAddress",
        streetAddress: lang === "zh" ? "滨海大道精品中心15楼" : "15th Floor, Boutique Center, Binhai Avenue",
        addressLocality: lang === "zh" ? "南安市水头镇" : "Shuitou, Nan'an",
        addressRegion: lang === "zh" ? "福建省" : "Fujian",
        addressCountry: "CN",
      },
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer service",
        telephone: "+86 139 5994 8672",
        email: "dongshengmarble@gmail.com",
        availableLanguage: ["Chinese", "English"],
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: brand,
      url: absoluteUrl("/"),
      inLanguage: ["en", "zh-CN"],
      publisher: { "@id": `${siteUrl}/#organization` },
    },
    {
      "@context": "https://schema.org",
      "@type": "Brand",
      "@id": `${siteUrl}/#brand`,
      name: brand,
      url: siteUrl,
      logo: absoluteUrl("/logo-en.png"),
    },
  ];

  const segments = pathname.split("/").filter(Boolean);
  schemas.push({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: lang === "zh" ? "首页" : "Home", item: pageUrl("/", lang) },
      ...segments.map((segment, index) => ({
        "@type": "ListItem",
        position: index + 2,
        name: breadcrumbLabel(segment, lang, segments.slice(0, index)),
        item: pageUrl(`/${segments.slice(0, index + 1).join("/")}`, lang),
      })),
    ],
  });

  if (pathname === "/catalog") {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${canonical}#collection`,
      name: pageCopy.title,
      description: pageCopy.description,
      url: canonical,
      inLanguage: lang === "zh" ? "zh-CN" : "en",
      isPartOf: { "@id": `${siteUrl}/#website` },
      mainEntity: {
        "@type": "ItemList",
        "@id": `${canonical}#item-list`,
        numberOfItems: categories.length,
        itemListElement: categories.map((category, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "CollectionPage",
            name: getTranslation(lang, `catalog_category_${category.key}_name`),
            description: getTranslation(lang, `catalog_category_${category.key}_desc`),
            ...(category.heroImg ? { image: absoluteUrl(category.heroImg) } : {}),
            url: pageUrl(`/catalog/${category.key}`, lang),
          },
        })),
      },
    });
  }

  if (pathname === "/blog") {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${canonical}#collection`,
      name: pageCopy.title,
      description: pageCopy.description,
      url: canonical,
      inLanguage: lang === "zh" ? "zh-CN" : "en",
      isPartOf: { "@id": `${siteUrl}/#website` },
      mainEntity: {
        "@type": "ItemList",
        "@id": `${canonical}#item-list`,
        numberOfItems: blogPosts.length,
        itemListElement: blogPosts.map((post, index) => {
          const articleUrl = pageUrl(`/blog/${post.slug}`, lang);
          return {
            "@type": "ListItem",
            position: index + 1,
            item: {
              "@type": "Article",
              headline: post.title[lang],
              description: post.summary[lang],
              image: absoluteUrl(post.image),
              datePublished: post.date,
              ...(post.updatedAt ? { dateModified: post.updatedAt } : {}),
              ...(post.sources?.length ? { citation: post.sources.map((source) => source.url) } : {}),
              articleSection: post.category[lang],
              author: { "@id": `${siteUrl}/#organization` },
              publisher: { "@id": `${siteUrl}/#organization` },
              inLanguage: lang === "zh" ? "zh-CN" : "en",
              url: articleUrl,
              mainEntityOfPage: articleUrl,
            },
          };
        }),
      },
    });
  }

  const categoryMatch = pathname.match(/^\/catalog\/([^/]+)$/);
  if (categoryMatch) {
    const category = categories.find((item) => item.key === categoryMatch[1]);
    if (category) {
      const categoryName = getTranslation(lang, `catalog_category_${category.key}_name`);
      schemas.push({
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: categoryName,
        description: getTranslation(lang, `catalog_category_${category.key}_desc`),
        url: canonical,
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: category.products.length,
          itemListElement: category.products.map((product, index) => ({
            "@type": "ListItem",
            position: index + 1,
            item: {
              "@type": "Product",
              name: getTranslation(lang, `catalog_product_${product.id}_name`),
              description: getTranslation(lang, `catalog_product_${product.id}_tagline`),
              category: categoryName,
              image: [...new Set([product.cover, ...(product.images ?? [])])]
                .slice(0, 4)
                .map(absoluteUrl),
              productID: product.id,
              url: pageUrl(`/catalog/${category.key}/${product.id}`, lang),
              brand: { "@type": "Brand", "@id": `${siteUrl}/#brand`, name: brand },
            },
          })),
        },
      });
    }
  }

  if (pathname === "/cases") {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: lang === "zh" ? "东升大理石石材图集" : "Dongsheng Marble Stone Galleries",
      description: pageCopy.description,
      url: canonical,
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: projectCases.length,
        itemListElement: projectCases.map((projectCase, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "ImageObject",
            name: lang === "zh" ? projectCase.name : projectCase.en,
            contentUrl: absoluteUrl(projectCase.cover),
            url: pageUrl(`/cases/${projectCase.slug}`, lang),
          },
        })),
      },
    });
  }

  const caseMatch = pathname.match(/^\/cases\/([^/]+)$/);
  if (caseMatch) {
    const projectCase = getProjectCase(caseMatch[1]);
    if (projectCase) {
      const caseTitle = lang === "zh" ? projectCase.name : projectCase.en;
      schemas.push({
        "@context": "https://schema.org",
        "@type": "ImageGallery",
        "@id": `${canonical}#gallery`,
        name: projectCaseGalleryLabel(projectCase, lang),
        description: describeProjectCase(projectCase, lang),
        url: canonical,
        inLanguage: lang === "zh" ? "zh-CN" : "en",
        primaryImageOfPage: {
          "@type": "ImageObject",
          contentUrl: absoluteUrl(projectCase.cover),
          caption: caseTitle,
        },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: projectCase.images.length,
          itemListElement: projectCase.images.map((image, index) => ({
            "@type": "ListItem",
            position: index + 1,
            item: {
              "@type": "ImageObject",
              name: lang === "zh" ? `${caseTitle}图集图片 ${index + 1}` : `${caseTitle} gallery image ${index + 1}`,
              contentUrl: absoluteUrl(image),
            },
          })),
        },
      });
    }
  }

  const productMatch = pathname.match(/^\/catalog\/([^/]+)\/([^/]+)$/);
  if (productMatch) {
    const category = categories.find((item) => item.key === productMatch[1]);
    const product = category?.products.find((item) => item.id === productMatch[2]);
    if (category && product) {
      const productImages = [...new Set([product.cover, ...(product.images ?? [])])]
        .slice(0, 4)
        .map(absoluteUrl);
      schemas.push({
        "@context": "https://schema.org",
        "@type": "Product",
        name: getTranslation(lang, `catalog_product_${product.id}_name`),
        description: getTranslation(lang, `catalog_product_${product.id}_tagline`),
        category: getTranslation(lang, `catalog_category_${category.key}_name`),
        image: productImages,
        productID: product.id,
        url: canonical,
        brand: { "@type": "Brand", "@id": `${siteUrl}/#brand`, name: brand },
      });
    }
  }

  const postMatch = pathname.match(/^\/blog\/([^/]+)$/);
  if (postMatch) {
    const post = blogPosts.find((item) => item.slug === postMatch[1]);
    if (post) {
      schemas.push({
        "@context": "https://schema.org",
        "@type": "Article",
        headline: post.title[lang],
        description: post.summary[lang],
        image: absoluteUrl(post.image),
        datePublished: post.date,
        ...(post.updatedAt ? { dateModified: post.updatedAt } : {}),
        ...(post.sources?.length ? { citation: post.sources.map((source) => source.url) } : {}),
        articleSection: post.category[lang],
        author: { "@id": `${siteUrl}/#organization` },
        inLanguage: lang === "zh" ? "zh-CN" : "en",
        mainEntityOfPage: canonical,
        publisher: { "@id": `${siteUrl}/#organization` },
      });
    }
  }

  if (pathname === "/faq") {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      url: canonical,
      inLanguage: lang === "zh" ? "zh-CN" : "en",
      mainEntity: faqData.flatMap((group) => group.items.map((item) => ({
        "@type": "Question",
        name: getFaqTranslation(lang, item.questionKey),
        acceptedAnswer: {
          "@type": "Answer",
          text: getFaqTranslation(lang, item.answerKey),
          ...(item.sources?.length ? {
            citation: getFaqSources(item, lang).map((source) => ({
              "@type": "CreativeWork",
              name: source.name,
              url: source.url,
            })),
          } : {}),
        },
      }))),
    });
  }

  if (image) schemas[1] = { ...schemas[1], image: absoluteUrl(image) };
  return schemas;
}

export function resolvePageSeo(inputPath: string, lang: Lang = "en"): PageSeo {
  const pathname = (inputPath.split("?")[0].replace(/^\/zh(?=\/|$)/, "").replace(/\/$/, "") || "/");
  const canonical = pageUrl(pathname, lang);
  const categoryMatch = pathname.match(/^\/catalog\/([^/]+)$/);
  const productMatch = pathname.match(/^\/catalog\/([^/]+)\/([^/]+)$/);
  const isCatalogPage = pathname === "/catalog"
    || Boolean(categoryMatch && categories.some((item) => item.key === categoryMatch[1]))
    || Boolean(productMatch && categories.some((category) => category.key === productMatch[1]
      && category.products.some((product) => product.id === productMatch[2])));
  const postMatch = pathname.match(/^\/blog\/([^/]+)$/);
  const caseMatch = pathname.match(/^\/cases\/([^/]+)$/);
  const isKnownPath = ["/", "/about", "/contact", "/faq", "/blog", "/catalog", "/cases"].includes(pathname)
    || isCatalogPage
    || Boolean(postMatch && blogPosts.some((post) => post.slug === postMatch[1]))
    || Boolean(caseMatch && getProjectCase(caseMatch[1]));
  const nonIndexable = pathname === "/search" || pathname.startsWith("/collections") || !isKnownPath;
  let title: string;
  let description: string;
  let image = "/optimized/brand-gallery/2025_12_05_14_26_IMG_0505.webp";

  if (pathname === "/") {
    title = lang === "zh" ? "东升大理石 | 天然石材供应商" : "Dongsheng Marble | Natural Stone Supplier";
    description = lang === "zh"
      ? "东升石材事业始于1992年，公司成立于2000年，业务包括进口大理石、花岗岩荒料销售与批发，大板生产加工及进出口贸易。浏览产品目录或提交项目需求。"
      : "Dongsheng wholesales imported marble and granite blocks, handles slab processing and import-export trade. Its stone business began in 1992; the company was established in 2000.";
  } else if (pathname === "/about") {
    title = lang === "zh" ? "关于东升大理石 | 企业介绍" : "About Dongsheng Marble | Company Profile";
    description = lang === "zh"
      ? "福建省东升石业股份有限公司成立于2000年，石材事业始于1992年，位于福建省南安市水头镇。官网介绍业务包括进口大理石、花岗岩荒料销售与批发、大板加工及进出口贸易。"
      : "Fujian Dongsheng Stone Industry Co., Ltd.: stone business since 1992; established in 2000 in Shuitou, Nan'an. It wholesales imported marble and granite blocks and processes slabs.";
  } else if (pathname === "/contact") {
    title = lang === "zh" ? "联系东升大理石 | 产品与项目询盘" : "Contact Dongsheng Marble | Product and Project Inquiries";
    description = lang === "zh"
      ? "联系东升大理石咨询天然石材产品，或提交项目材料、规格尺寸、数量和交期等需求。库存与报价需根据产品及项目要求进一步确认。"
      : "Contact Dongsheng Marble about natural stone products or submit project details, including material, dimensions, quantity, and schedule. Availability and pricing require confirmation.";
  } else if (pathname === "/faq") {
    title = lang === "zh" ? "常见问题 | 东升大理石" : "Frequently Asked Questions | Dongsheng Marble";
    description = lang === "zh"
      ? "解答天然大理石与人造石区别、石材价格、适用场景、选购及养护等常见问题。具体产品库存、规格与报价请向东升确认。"
      : "Answers about natural marble vs. engineered stone, pricing, uses, buying, and care. Ask Dongsheng to confirm stock, specifications, and quotes.";
  } else if (pathname === "/blog") {
    title = lang === "zh" ? "石材资讯与文章 | 东升大理石" : "Stone Articles and News | Dongsheng Marble";
    description = lang === "zh"
      ? "阅读东升大理石发布的产品目录说明、石材养护建议与行业资讯，查看与产品、展会和行业合作相关的公开信息。库存、价格及合作进展以引用来源为准。"
      : "Read Dongsheng Marble articles on catalog information, stone care, industry news, products, trade fairs, and reported partnerships, with source links for public claims.";
  } else if (pathname === "/catalog") {
    title = lang === "zh" ? "天然石材产品目录 | 东升大理石" : "Natural Stone Product Catalog | Dongsheng Marble";
    description = lang === "zh"
      ? "浏览东升大理石天然石材目录，按白色、米黄、灰色、深色、彩色及图案系列查看产品图片与详情。具体规格、库存和报价请联系东升确认。"
      : "Browse Dongsheng Marble's natural stone catalog by white, beige, grey, dark, colour, and patterned collections. View product images and details; confirm specifications and availability with Dongsheng.";
  } else if (pathname === "/cases") {
    title = lang === "zh" ? "石材图集 | 东升大理石" : "Stone Galleries | Dongsheng Marble";
    description = describeProjectGalleryIndex(lang);
  } else if (pathname.startsWith("/catalog/")) {
    const productMatch = pathname.match(/^\/catalog\/([^/]+)\/([^/]+)$/);
    const category = categories.find((item) => item.key === (productMatch?.[1] ?? pathname.split("/")[2]));
    const product = category?.products.find((item) => item.id === productMatch?.[2]);
    if (product && category) {
      const name = getTranslation(lang, `catalog_product_${product.id}_name`);
      const tagline = getTranslation(lang, `catalog_product_${product.id}_tagline`);
      const categoryName = getTranslation(lang, `catalog_category_${category.key}_name`);
      title = `${name} ${lang === "zh" ? "天然石材" : "Natural Stone"} | ${brand}`;
      description = lang === "zh"
        ? `「${name}」${tagline}，是东升大理石${categoryName}天然石材目录中的产品。可浏览产品图片与详情；具体规格、库存和报价请联系东升确认。`
        : `${name} — ${tagline} A ${categoryName.toLowerCase()} catalog product from Dongsheng Marble. View product images and details; confirm specifications, availability, and pricing with Dongsheng.`;
      image = product.cover;
    } else if (category) {
      const name = getTranslation(lang, `catalog_category_${category.key}_name`);
      title = `${name} ${lang === "zh" ? "石材系列" : "Stone Collection"} | ${brand}`;
      description = `${getTranslation(lang, `catalog_category_${category.key}_desc`)} ${lang === "zh" ? "浏览东升大理石产品图片与详情。" : "Browse product images and details from Dongsheng Marble."}`;
      image = category.heroImg;
    } else {
      title = `${brand} | ${lang === "zh" ? "产品目录" : "Product Catalog"}`;
      description = lang === "zh" ? "浏览东升大理石产品目录。" : "Browse the Dongsheng Marble product catalog.";
    }
  } else if (pathname.startsWith("/blog/")) {
    const post = blogPosts.find((item) => item.slug === pathname.slice("/blog/".length));
    if (post) {
      title = `${post.title[lang]} | ${brand}`;
      description = post.summary[lang];
      image = post.image;
    } else {
      title = `${brand} | ${lang === "zh" ? "资讯" : "Articles"}`;
      description = lang === "zh" ? "浏览东升大理石资讯。" : "Browse Dongsheng Marble articles.";
    }
  } else if (pathname.startsWith("/cases/")) {
    const projectCase = getProjectCase(pathname.slice("/cases/".length));
    const caseTitle = projectCase ? (lang === "zh" ? projectCase.name : projectCase.en) : (lang === "zh" ? "石材图集" : "Stone Gallery");
    const galleryLabel = projectCase ? projectCaseGalleryLabel(projectCase, lang) : caseTitle;
    title = `${galleryLabel} | ${brand}`;
    description = projectCase
      ? describeProjectCase(projectCase, lang)
      : (lang === "zh" ? `东升大理石官网展示的${caseTitle}石材图片。` : `Stone images for ${caseTitle} displayed on the Dongsheng Marble website.`);
    if (projectCase) image = projectCase.cover;
  } else if (pathname === "/search") {
    title = lang === "zh" ? "产品搜索 | 东升大理石" : "Product Search | Dongsheng Marble";
    description = lang === "zh"
      ? "搜索东升大理石产品目录，可按产品名称、编号或分类查找，并按石材类型和风格筛选。具体规格、库存和报价请联系东升确认。"
      : "Search Dongsheng Marble's product catalog by name, code, or category, then filter by stone type and style. Confirm specifications, availability, and pricing with Dongsheng.";
  } else if (pathname === "/collections/marble") {
    title = lang === "zh" ? "东升大理石石材图集 | 东升大理石" : "Dongsheng Marble Stone Galleries";
    description = describeProjectGalleryIndex(lang);
  } else if (pathname.startsWith("/collections")) {
    title = lang === "zh" ? "石材图片展示 | 东升大理石" : "Stone Image Gallery | DONGSHENG MARBLE";
    description = lang === "zh" ? "查看网站中的石材图片展示。" : "Browse stone images displayed on the website.";
  } else {
    title = lang === "zh" ? "页面未找到 | 东升大理石" : "Page Not Found | Dongsheng Marble";
    description = lang === "zh" ? "此页面不存在，请浏览东升大理石网站内容。" : "This page was not found. Browse the Dongsheng Marble website instead.";
  }

  return {
    title,
    description,
    canonical,
    robots: nonIndexable ? "noindex, follow" : "index, follow",
    image,
    structuredData: makeStructuredData(pathname, lang, image, { title, description }),
  };
}
