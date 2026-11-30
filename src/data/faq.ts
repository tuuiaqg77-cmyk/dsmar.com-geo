import { catalogProductCount } from "@/data/catalog";
import { getTranslation, type Lang } from "@/lib/i18n";

export const faqData = [
  { categoryKey: "faq_category_natural", items: [
    { questionKey: "faq_natural_1_q", answerKey: "faq_natural_1_a" },
    { questionKey: "faq_natural_2_q", answerKey: "faq_natural_2_a" },
    { questionKey: "faq_natural_3_q", answerKey: "faq_natural_3_a" },
    { questionKey: "faq_natural_4_q", answerKey: "faq_natural_4_a" },
  ] },
  { categoryKey: "faq_category_luxury", items: [
    { questionKey: "faq_luxury_1_q", answerKey: "faq_luxury_1_a" },
    { questionKey: "faq_luxury_2_q", answerKey: "faq_luxury_2_a" },
    { questionKey: "faq_luxury_3_q", answerKey: "faq_luxury_3_a" },
  ] },
  { categoryKey: "faq_category_pricing", items: [
    { questionKey: "faq_pricing_1_q", answerKey: "faq_pricing_1_a" },
    { questionKey: "faq_pricing_2_q", answerKey: "faq_pricing_2_a" },
    { questionKey: "faq_pricing_3_q", answerKey: "faq_pricing_3_a" },
  ] },
  { categoryKey: "faq_category_quality", items: [
    { questionKey: "faq_quality_1_q", answerKey: "faq_quality_1_a" },
    { questionKey: "faq_quality_2_q", answerKey: "faq_quality_2_a" },
  ] },
  { categoryKey: "faq_category_maintenance", items: [
    { questionKey: "faq_maintenance_1_q", answerKey: "faq_maintenance_1_a" },
    { questionKey: "faq_maintenance_2_q", answerKey: "faq_maintenance_2_a" },
  ] },
  { categoryKey: "faq_category_dongsheng", items: [
    { questionKey: "faq_dongsheng_1_q", answerKey: "faq_dongsheng_1_a" },
    { questionKey: "faq_dongsheng_2_q", answerKey: "faq_dongsheng_2_a" },
    { questionKey: "faq_dongsheng_3_q", answerKey: "faq_dongsheng_3_a" },
    { questionKey: "faq_dongsheng_4_q", answerKey: "faq_dongsheng_4_a" },
  ] },
  { categoryKey: "faq_category_comparison", items: [
    { questionKey: "faq_comparison_1_q", answerKey: "faq_comparison_1_a" },
    { questionKey: "faq_comparison_2_q", answerKey: "faq_comparison_2_a" },
  ] },
  { categoryKey: "faq_category_application", items: [
    { questionKey: "faq_application_1_q", answerKey: "faq_application_1_a" },
    { questionKey: "faq_application_2_q", answerKey: "faq_application_2_a" },
  ] },
  { categoryKey: "faq_category_export", items: [
    { questionKey: "faq_export_1_q", answerKey: "faq_export_1_a" },
    { questionKey: "faq_export_2_q", answerKey: "faq_export_2_a" },
  ] },
];

export function getFaqTranslation(lang: Lang, key: string) {
  return getTranslation(lang, key, { count: String(catalogProductCount) });
}
