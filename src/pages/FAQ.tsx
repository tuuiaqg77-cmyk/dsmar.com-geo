import { Link } from "react-router-dom";
import { responsiveImage } from "@/lib/images";
import { useLang } from "@/lib/i18n";
import { faqData, getFaqSources, getFaqTranslation } from "@/data/faq";

export default function FAQ() {
  const { t, lang } = useLang();

  return (
    <div>
      {/* Hero */}
      <section className="relative h-[45vh] min-h-[340px] bg-[#0f0f0f] overflow-hidden">
        <img {...responsiveImage("/brand-gallery/hero-faq.jpg")} alt="" className="w-full h-full object-cover opacity-60" fetchPriority="high" decoding="async" />
        <div className="absolute inset-0 bg-black/45" />
        <div className="absolute inset-0 flex items-center justify-center text-center px-6">
          <div>
            <span className="text-white/50 text-[11px] font-bold tracking-[0.20em] uppercase">FAQ</span>
            <h1 className="text-white text-[clamp(1.8rem,4vw,3rem)] font-black tracking-[0.02em] mt-3 mb-3">
              {t("faq_title")}
            </h1>
            <p className="text-white/55 text-[15px] max-w-[520px] mx-auto leading-relaxed">
              {t("faq_hero_desc")}
            </p>
          </div>
        </div>
      </section>

      {/* FAQ Content */}
      <section className="max-w-[860px] mx-auto px-6 py-20">
        <div className="space-y-16">
          {faqData.map((group) => (
            <div key={group.categoryKey}>
              <h2 className="text-[#111111] text-[1.3rem] font-black tracking-[0.03em] mb-6 pb-3 border-b border-black/5">
                {t(group.categoryKey)}
              </h2>
              <div className="space-y-3">
                {group.items.map((item) => {
                  const sources = getFaqSources(item, lang);
                  return (
                    <article
                      key={item.questionKey}
                      className="border border-black/5 bg-white px-6 py-5 transition-colors hover:border-black/10"
                    >
                      <h3 className="text-[#111111] text-[14px] font-semibold tracking-[0.03em]">
                        {getFaqTranslation(lang, item.questionKey)}
                      </h3>
                      <p className="mt-3 text-[#111111]/60 text-[14px] leading-[1.8]">
                        {getFaqTranslation(lang, item.answerKey)}
                      </p>
                      {sources.length > 0 && (
                        <div className="mt-4 border-t border-black/5 pt-3">
                          <p className="text-[11px] font-semibold tracking-[0.04em] text-[#111111]/45">
                            {lang === "zh" ? "参考资料" : "Sources"}
                          </p>
                          <ul className="mt-1 space-y-1">
                            {sources.map((source) => (
                              <li key={source.url}>
                                <a
                                  href={source.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[12px] text-[#e60012] underline underline-offset-2 hover:text-[#b8000e]"
                                >
                                  {source.name}
                                </a>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#f8f8f8] py-16 px-6 text-center border-t border-black/8">
        <h2 className="text-[#111111] text-[1.4rem] font-black tracking-[0.02em] mb-3">
          {t("faq_cta_title")}
        </h2>
        <p className="text-[#111111]/45 text-[14px] mb-8 max-w-[460px] mx-auto leading-relaxed">
          {t("faq_cta_desc")}
        </p>
        <Link
          to="/contact"
          className="inline-block px-10 py-3.5 bg-[#e60012] text-white text-[12px] font-bold tracking-[0.08em] uppercase hover:bg-[#e60012]/80 transition-colors"
        >
          {t("faq_cta_contact")}
        </Link>
      </section>
    </div>
  );
}
