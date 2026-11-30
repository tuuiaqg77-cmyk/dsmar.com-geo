import { useParams, Link } from "react-router-dom";
import { blogPosts } from "../content/blog-cn";
import { useLang } from "@/lib/i18n";
import { optimizedImage } from "@/lib/images";
import { localizedBrand } from "@/lib/pageSeo";

export default function BlogPost() {
  const { lang, t } = useLang();
  const { slug } = useParams();
  const post = blogPosts.find(p => p.slug === slug);

  if (!post) {
    return (
      <div className="max-w-[800px] mx-auto px-6 py-20 text-center">
        <h1 className="text-[var(--ink)] text-[1.6rem] font-black mb-4">{t("blog_not_found")}</h1>
        <Link to="/blog" className="text-[#e60012] text-[14px] font-bold">← {t("blog_back")}</Link>
      </div>
    );
  }

  return (
    <div>
      {/* Hero */}
      <figure className="relative h-[45vh] min-h-[340px] bg-[#0f0f0f] overflow-hidden">
        <img src={optimizedImage(post.image)} alt={post.imageAlt[lang]} className="w-full h-full object-cover opacity-50" fetchPriority="high" decoding="async" />
        <div className="absolute inset-0 bg-black/50" />
        <figcaption className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
          <div className="max-w-[700px]">
            <span className="text-white/50 text-[10px] font-bold tracking-[0.16em] uppercase">{post.category[lang]}</span>
            <h1 className="text-white text-[clamp(1.4rem,3vw,2.2rem)] font-black tracking-[0.02em] mt-3 mb-3">{post.title[lang]}</h1>
            <p className="text-white/70 text-[13px]">
              {lang === "zh" ? "发布于" : "Published "} <time dateTime={post.date}>{post.date}</time>
              {post.updatedAt && <> · {lang === "zh" ? "更新于" : "Updated "}<time dateTime={post.updatedAt}>{post.updatedAt}</time></>}
            </p>
            <p className="text-white/70 text-[12px] mt-2">{lang === "zh" ? "作者：" : "By "}{localizedBrand(lang)}</p>
            <p className="text-white/65 text-[11px] leading-relaxed mt-3">{post.imageCaption[lang]}</p>
          </div>
        </figcaption>
      </figure>

      {/* Content */}
      <article className="max-w-[760px] mx-auto px-6 py-16">
        <p className="text-[var(--ink)] text-[18px] leading-[1.8] font-medium border-l-2 border-[#e60012] pl-5 mb-10">{post.summary[lang]}</p>
        <div className="text-[var(--ink)] text-[16px] leading-[2] space-y-5 [&_h2]:text-[1.3rem] [&_h2]:font-black [&_h2]:tracking-[0.03em] [&_h2]:mt-10 [&_h2]:mb-4 [&_h3]:text-[1.1rem] [&_h3]:font-bold [&_h3]:mt-8 [&_h3]:mb-3 [&_ul]:list-disc [&_ul]:pl-6 [&_li]:mb-2 [&_table]:w-full [&_table]:border-collapse [&_th]:bg-[#f5f5f5] [&_th]:text-left [&_th]:p-3 [&_td]:border [&_td]:border-black/10 [&_td]:p-3"
          dangerouslySetInnerHTML={{ __html: post.content[lang] }} />
      </article>

      {post.sources && post.sources.length > 0 && (
        <section className="max-w-[760px] mx-auto px-6 pb-12" aria-labelledby="article-sources-heading">
          <h2 id="article-sources-heading" className="text-[var(--ink)] text-[1.1rem] font-black mb-3">{lang === "zh" ? "资料来源" : "Sources"}</h2>
          <ul className="space-y-2 text-[13px] leading-relaxed">
            {post.sources.map((source) => (
              <li key={source.url}>
                <a href={source.url} target="_blank" rel="noopener noreferrer" className="text-[#e60012] underline underline-offset-2 hover:opacity-70">
                  {source.name[lang]}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Tags & Share */}
      <section className="max-w-[760px] mx-auto px-6 pb-10 border-b border-black/5">
        <div className="flex flex-wrap gap-2">
          {post.tags.map((tag) => <span key={tag.zh} className="bg-black/5 px-3 py-1.5 text-[12px] text-[var(--muted)]">#{tag[lang]}</span>)}
        </div>
      </section>

      {/* Back */}
      <section className="max-w-[760px] mx-auto px-6 py-10 text-center">
        <Link to="/blog" className="text-[#e60012] text-[13px] font-bold tracking-[0.06em] hover:opacity-70 transition-opacity">← {t("blog_back")}</Link>
      </section>
    </div>
  );
}
