import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { absoluteUrl, localizedBrand, localizedPath, resolvePageSeo } from "@/lib/pageSeo";
import { useLang } from "@/lib/i18n";

export default function SEO() {
  const { pathname } = useLocation();
  const { lang } = useLang();

  useEffect(() => {
    const seo = resolvePageSeo(pathname, lang);
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    document.title = seo.title;

    const setMeta = (selector: string, attributes: Record<string, string>) => {
      let element = document.head.querySelector<HTMLMetaElement | HTMLLinkElement>(selector);
      if (!element) {
        element = document.createElement(selector.startsWith("link") ? "link" : "meta");
        document.head.appendChild(element);
      }
      for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
    };

    setMeta('meta[name="description"]', { name: "description", content: seo.description });
    setMeta('meta[name="robots"]', { name: "robots", content: seo.robots });
    setMeta('link[rel="canonical"]', { rel: "canonical", href: seo.canonical });
    const withTrailingSlash = (path: string) => path.endsWith("/") ? path : `${path}/`;
    const englishUrl = absoluteUrl(withTrailingSlash(localizedPath(pathname, "en")));
    const chineseUrl = absoluteUrl(withTrailingSlash(localizedPath(pathname, "zh")));
    const defaultUrl = englishUrl;
    for (const [language, href] of [["en", englishUrl], ["zh-CN", chineseUrl], ["x-default", defaultUrl]] as const) {
      setMeta(`link[rel="alternate"][hreflang="${language}"]`, { rel: "alternate", hreflang: language, href });
    }
    setMeta('meta[property="og:type"]', { property: "og:type", content: pathname.startsWith("/blog/") ? "article" : "website" });
    setMeta('meta[property="og:site_name"]', { property: "og:site_name", content: localizedBrand(lang) });
    setMeta('meta[property="og:title"]', { property: "og:title", content: seo.title });
    setMeta('meta[property="og:description"]', { property: "og:description", content: seo.description });
    setMeta('meta[property="og:url"]', { property: "og:url", content: seo.canonical });
    setMeta('meta[property="og:image"]', { property: "og:image", content: absoluteUrl(seo.image) });
    setMeta('meta[name="twitter:card"]', { name: "twitter:card", content: "summary_large_image" });
    setMeta('meta[name="twitter:title"]', { name: "twitter:title", content: seo.title });
    setMeta('meta[name="twitter:description"]', { name: "twitter:description", content: seo.description });
    setMeta('meta[name="twitter:image"]', { name: "twitter:image", content: absoluteUrl(seo.image) });

    document.head.querySelectorAll('script[type="application/ld+json"][data-page-schema]').forEach((element) => element.remove());
    seo.structuredData.forEach((schema, index) => {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.dataset.pageSchema = String(index);
      script.textContent = JSON.stringify(schema);
      document.head.appendChild(script);
    });
  }, [lang, pathname]);

  return null;
}
