import { catalogProductCount } from "@/data/catalog";
import { getTranslation, type Lang } from "@/lib/i18n";

export type FaqSource = {
  name: Record<Lang, string>;
  url: string;
  localizedUrl?: Partial<Record<Lang, string>>;
};

export type FaqItem = {
  questionKey: string;
  answerKey: string;
  sources?: FaqSource[];
};

type FaqGroup = {
  categoryKey: string;
  items: FaqItem[];
};

export const faqData: FaqGroup[] = [
  { categoryKey: "faq_category_natural", items: [
    {
      questionKey: "faq_natural_1_q",
      answerKey: "faq_natural_1_a",
      sources: [
        {
          name: {
            zh: "Natural Stone Institute：大理石的形成与特性",
            en: "Natural Stone Institute: Marble Formation and Characteristics",
          },
          url: "https://www.naturalstoneinstitute.org/consumers/varieties/marble/",
        },
        {
          name: {
            zh: "Natural Stone Institute：人造石材说明",
            en: "Natural Stone Institute: Manufactured Stone Overview",
          },
          url: "https://www.naturalstoneinstitute.org/stoneprofessionals/technical-bulletins/techbulletin-0206/",
        },
      ],
    },
    {
      questionKey: "faq_natural_2_q",
      answerKey: "faq_natural_2_a",
      sources: [{
        name: {
          zh: "东升官网联系页面：提交产品与项目需求",
          en: "Dongsheng Contact Page: Product and Project Inquiries",
        },
        url: "https://dsmar.com/contact/",
        localizedUrl: { zh: "https://dsmar.com/zh/contact/" },
      }],
    },
    {
      questionKey: "faq_natural_3_q",
      answerKey: "faq_natural_3_a",
      sources: [{
        name: {
          zh: "Natural Stone Institute：大理石用途与特性",
          en: "Natural Stone Institute: Marble, Onyx, & Serpentine",
        },
        url: "https://www.naturalstoneinstitute.org/consumers/varieties/marble/",
      }],
    },
    {
      questionKey: "faq_natural_4_q",
      answerKey: "faq_natural_4_a",
      sources: [{
        name: {
          zh: "Natural Stone Institute：天然石材清洁与养护",
          en: "Natural Stone Institute: Care & Cleaning of Natural Stone",
        },
        url: "https://www.naturalstoneinstitute.org/consumers/care/",
      }],
    },
  ] },
  { categoryKey: "faq_category_luxury", items: [
    {
      questionKey: "faq_luxury_1_q",
      answerKey: "faq_luxury_1_a",
      sources: [{
        name: {
          zh: "Natural Stone Institute：科学岩石分类与商业分类",
          en: "Natural Stone Institute: Scientific and Commercial Stone Definitions",
        },
        url: "https://www.naturalstoneinstitute.org/consumers/varieties/definition/",
      }],
    },
    {
      questionKey: "faq_luxury_2_q",
      answerKey: "faq_luxury_2_a",
      sources: [{
        name: {
          zh: "Natural Stone Institute：天然石材选材与价格因素",
          en: "Natural Stone Institute: Specifying Natural Stone and Pricing Factors",
        },
        url: "https://edu.naturalstoneinstitute.org/education/catalog/detail.cfm?id=182",
      }],
    },
    {
      questionKey: "faq_luxury_3_q",
      answerKey: "faq_luxury_3_a",
      sources: [{
        name: {
          zh: "东升官网产品目录",
          en: "Dongsheng Official Product Catalog",
        },
        url: "https://dsmar.com/catalog/",
        localizedUrl: { zh: "https://dsmar.com/zh/catalog/" },
      }],
    },
  ] },
  { categoryKey: "faq_category_pricing", items: [
    {
      questionKey: "faq_pricing_1_q",
      answerKey: "faq_pricing_1_a",
      sources: [{
        name: {
          zh: "东升官网联系页面：提交询价",
          en: "Dongsheng Contact Page: Submit a Quotation Request",
        },
        url: "https://dsmar.com/contact/",
      }],
    },
    {
      questionKey: "faq_pricing_2_q",
      answerKey: "faq_pricing_2_a",
      sources: [{
        name: {
          zh: "Natural Stone Institute：石材询价与采购清单",
          en: "Natural Stone Institute: Stone Quotation and Purchasing Checklist",
        },
        url: "https://www.naturalstoneinstitute.org/default/assets/file/powerpoint%20pdfs/nsi-supplier%20to%20buyer%20manual-ppt.pdf#page=7",
      }],
    },
    {
      questionKey: "faq_pricing_3_q",
      answerKey: "faq_pricing_3_a",
      sources: [
        {
          name: {
            zh: "Natural Stone Institute：确认石材规格与可供数量",
            en: "Natural Stone Institute: Confirming Stone Sizes and Available Quantities",
          },
          url: "https://edu.naturalstoneinstitute.org/education/catalog/detail.cfm?id=182",
        },
        {
          name: {
            zh: "东升官网联系页面：提交产品与项目需求",
            en: "Dongsheng Contact Page: Product and Project Inquiries",
          },
          url: "https://dsmar.com/contact/",
          localizedUrl: { zh: "https://dsmar.com/zh/contact/" },
        },
      ],
    },
  ] },
  { categoryKey: "faq_category_quality", items: [
    {
      questionKey: "faq_quality_1_q",
      answerKey: "faq_quality_1_a",
      sources: [{
        name: {
          zh: "东升官网联系页面：确认产品质量要求",
          en: "Dongsheng Contact Page: Confirm Product Quality Requirements",
        },
        url: "https://dsmar.com/contact/",
      }],
    },
    {
      questionKey: "faq_quality_2_q",
      answerKey: "faq_quality_2_a",
      sources: [{
        name: {
          zh: "UseNaturalStone：如何选择石材表面处理",
          en: "UseNaturalStone: Selecting the Ideal Stone Finish",
        },
        url: "https://usenaturalstone.org/selecting-the-ideal-stone-finish/",
      }],
    },
  ] },
  { categoryKey: "faq_category_maintenance", items: [
    {
      questionKey: "faq_maintenance_1_q",
      answerKey: "faq_maintenance_1_a",
      sources: [{
        name: {
          zh: "Natural Stone Institute：天然石材清洁与养护",
          en: "Natural Stone Institute: Care & Cleaning of Natural Stone",
        },
        url: "https://www.naturalstoneinstitute.org/consumers/care/",
      }],
    },
    {
      questionKey: "faq_maintenance_2_q",
      answerKey: "faq_maintenance_2_a",
      sources: [{
        name: {
          zh: "UseNaturalStone：天然石材购买科学指南（裂隙与裂缝）",
          en: "UseNaturalStone: A Scientific Guide to Shopping for Natural Stone",
        },
        url: "https://usenaturalstone.org/scientific-guide-shopping-stone/",
      }],
    },
  ] },
  { categoryKey: "faq_category_dongsheng", items: [
    {
      questionKey: "faq_dongsheng_1_q",
      answerKey: "faq_dongsheng_1_a",
      sources: [{
        name: {
          zh: "东升官网联系页面：办公地址与工厂信息",
          en: "Dongsheng Contact Page: Office and Factory Information",
        },
        url: "https://dsmar.com/contact/",
      }],
    },
    {
      questionKey: "faq_dongsheng_2_q",
      answerKey: "faq_dongsheng_2_a",
      sources: [{
        name: {
          zh: "东升官网联系页面：提交海外采购需求",
          en: "Dongsheng Contact Page: Submit an International Inquiry",
        },
        url: "https://dsmar.com/contact/",
      }],
    },
    {
      questionKey: "faq_dongsheng_3_q",
      answerKey: "faq_dongsheng_3_a",
      sources: [{
        name: {
          zh: "东升官网产品目录",
          en: "Dongsheng Official Product Catalog",
        },
        url: "https://dsmar.com/catalog/",
      }],
    },
    {
      questionKey: "faq_dongsheng_4_q",
      answerKey: "faq_dongsheng_4_a",
      sources: [{
        name: {
          zh: "东升官网机器可读产品目录数据",
          en: "Dongsheng Machine-Readable Product Catalog",
        },
        url: "https://dsmar.com/ai/catalog.json",
      }],
    },
  ] },
  { categoryKey: "faq_category_comparison", items: [
    {
      questionKey: "faq_comparison_1_q",
      answerKey: "faq_comparison_1_a",
      sources: [{
        name: {
          zh: "美国国家公园管理局：了解岩石",
          en: "U.S. National Park Service: Learning About Rocks",
        },
        url: "https://www.nps.gov/wica/learn/education/learning-about-rocks.htm",
      }],
    },
    {
      questionKey: "faq_comparison_2_q",
      answerKey: "faq_comparison_2_a",
      sources: [{
        name: {
          zh: "UseNaturalStone：天然石材选材与实物样板",
          en: "UseNaturalStone: Selecting Natural Stone and Reviewing Slabs",
        },
        url: "https://usenaturalstone.org/a-beginners_guide_stone_selection/",
      }],
    },
  ] },
  { categoryKey: "faq_category_application", items: [
    {
      questionKey: "faq_application_1_q",
      answerKey: "faq_application_1_a",
      sources: [
        {
          name: {
            zh: "Natural Stone Institute：大理石的用途与特性",
            en: "Natural Stone Institute: Marble Applications and Characteristics",
          },
          url: "https://www.naturalstoneinstitute.org/consumers/varieties/marble/",
        },
        {
          name: {
            zh: "UseNaturalStone：按用途评估天然石材",
            en: "UseNaturalStone: Match Stone Properties to Its Purpose",
          },
          url: "https://usenaturalstone.org/scientific-guide-shopping-stone/",
        },
      ],
    },
    {
      questionKey: "faq_application_2_q",
      answerKey: "faq_application_2_a",
      sources: [{
        name: {
          zh: "UseNaturalStone：按用途评估天然石材",
          en: "UseNaturalStone: Match Stone Properties to Its Purpose",
        },
        url: "https://usenaturalstone.org/scientific-guide-shopping-stone/",
      }],
    },
  ] },
  { categoryKey: "faq_category_export", items: [
    {
      questionKey: "faq_export_1_q",
      answerKey: "faq_export_1_a",
      sources: [{
        name: {
          zh: "Natural Stone Institute：石材国际采购、报价与订单清单",
          en: "Natural Stone Institute: International Stone Sourcing, Quotation, and Order Checklist",
        },
        url: "https://www.naturalstoneinstitute.org/default/assets/file/powerpoint%20pdfs/nsi-supplier%20to%20buyer%20manual-ppt.pdf",
      }],
    },
    {
      questionKey: "faq_export_2_q",
      answerKey: "faq_export_2_a",
      sources: [{
        name: {
          zh: "东升官网联系页面：确认出口包装与运输要求",
          en: "Dongsheng Contact Page: Confirm Export Packing and Shipping Requirements",
        },
        url: "https://dsmar.com/contact/",
      }],
    },
  ] },
];

export function getFaqTranslation(lang: Lang, key: string) {
  return getTranslation(lang, key, { count: String(catalogProductCount) });
}

export function getFaqSources(item: FaqItem, lang: Lang) {
  return item.sources?.map((source) => ({
    name: source.name[lang],
    url: source.localizedUrl?.[lang] ?? (
      lang === "zh" && /^https:\/\/dsmar\.com\/(contact|catalog)\//.test(source.url)
        ? source.url.replace("https://dsmar.com/", "https://dsmar.com/zh/")
        : source.url
    ),
  })) ?? [];
}
