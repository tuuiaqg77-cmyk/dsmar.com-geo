type LocalizedText = {
  zh: string;
  en: string;
};

type BlogSource = {
  name: LocalizedText;
  url: string;
};

export type BlogPost = {
  slug: string;
  title: LocalizedText;
  date: string;
  updatedAt?: string;
  category: LocalizedText;
  summary: LocalizedText;
  image: string;
  imageAlt: LocalizedText;
  imageCaption: LocalizedText;
  sources?: BlogSource[];
  tags: LocalizedText[];
  content: LocalizedText;
};

export const blogPosts: BlogPost[] = [
  {
    slug: "dongsheng-luxury-stone-transformation",
    title: { zh: "跳出价格内卷：东升石业聚焦高端奢石赛道", en: "Beyond Price Competition: Dongsheng Focuses on Premium Luxury Stone" },
    date: "2026-05-29",
    category: { zh: "行业资讯", en: "INDUSTRY NEWS" },
    summary: { zh: "面对行业低价竞争，东升石业选择聚焦高端奢石市场，全面引进线锯加工设备，独家包矿品种「雪山翡翠」「紫气东来」等单品售价可达18万元。", en: "Amid price competition in the industry, Dongsheng has focused on premium luxury stone, introduced wire-saw equipment, and developed exclusive quarry varieties including Xueshan Jade and Ziqi Donglai." },
    image: "/brand-gallery/blog-luxury.jpg",
    imageAlt: { zh: "室内空间中的绿色纹理与紫金纹理奢石大板效果图", en: "Luxury stone slabs with green and purple-gold veining in an interior rendering" },
    imageCaption: { zh: "奢石空间效果示意图，不代表具体已完工项目。", en: "Illustrative luxury-stone interior rendering; not a photograph of a completed project." },
    tags: [{ zh: "奢石", en: "Luxury Stone" }, { zh: "品牌转型", en: "Brand Transformation" }, { zh: "高端市场", en: "Premium Market" }],
    content: { zh: `<h2>从价格内卷到高端突围</h2><p>位于南安水头镇的福建省东升石业股份有限公司，面对行业低价竞争，选择了一条与众不同的路——聚焦高端奢石市场。</p><p>公司全面引进线锯加工设备（已启用9台），提升出材率、减少损耗，从技术上降低成本的同时保持品质优势。</p><h2>独家包矿，以稀为贵</h2><p>东升独家包矿品种如「雪山翡翠」「紫气东来」等奢石在市场上具有极高的辨识度，单品售价可达18万元。</p><h2>从B端到C端的转型</h2><p>企业从传统B端工程供货向C端高端家装市场转型，产品覆盖高端酒店、别墅、大平层等场景。</p>`, en: `<h2>Moving Beyond Price Competition</h2><p>Based in Shuitou, Nan'an, Fujian Dongsheng Stone Co., Ltd. has taken a different path amid low-price competition: concentrating on the premium luxury-stone market.</p><p>The company has introduced wire-saw equipment, with nine units already in operation, to improve yield and reduce waste while maintaining its quality advantage.</p><h2>Exclusive Quarry Resources</h2><p>Exclusive quarry varieties such as Xueshan Jade and Ziqi Donglai have strong market recognition and help define Dongsheng's distinctive stone portfolio.</p><h2>From Project Supply to Premium Residential Spaces</h2><p>Dongsheng is expanding from traditional project supply toward premium residential applications, including high-end hotels, villas, and large private residences.</p>` },
  },
  {
    slug: "dongsheng-baishi-cloud-warehouse",
    title: { zh: "东升股份与东华环球共启「百市云仓」战略合作", en: "Dongsheng and Donghua Global Launch a Strategic Cloud Warehouse Partnership" },
    date: "2026-05-21",
    category: { zh: "行业资讯", en: "INDUSTRY NEWS" },
    summary: { zh: "东升股份董事长王尚云到访上海东华环球，双方达成「百市云仓」战略合作，定位为源头直供的现货展示与仓储服务。", en: "Dongsheng and Shanghai Donghua Global have entered a strategic Cloud Warehouse partnership for direct-source inventory display and storage services." },
    image: "/brand-gallery/blog-warehouse.jpg",
    imageAlt: { zh: "室内石材仓储空间与立式大板展示架示意图", en: "Illustrative indoor stone warehouse with upright slab racks" },
    imageCaption: { zh: "石材仓储环境示意图；不代表「百市云仓」项目仓库已投入运营。", en: "Illustrative stone-warehouse image; it does not confirm that the Cloud Warehouse facility is operational." },
    sources: [{ name: { zh: "东华环球：东升股份董事长到访并达成「百市云仓」战略合作", en: "Donghua Global: Dongsheng Chairman Visits and Reaches a Cloud Warehouse Partnership" }, url: "https://www.dhge.cn/artice426.html" }],
    tags: [{ zh: "百市云仓", en: "Cloud Warehouse" }, { zh: "战略合作", en: "Strategic Partnership" }, { zh: "全国布局", en: "National Network" }],
    content: { zh: `<h2>「百市云仓」新模式</h2><p>东升股份董事长王尚云近日到访上海东华环球，双方正式达成「百市云仓」战略合作。该模式定位为「窗口+仓库」，专注于源头直供的现货展示与仓储服务。</p><h2>首批1-2万平方米石材入库</h2><p>双方计划首批组织1~2万平方米石材入库，覆盖20~30个品种，解决上海市场「有价无货」的困局。</p>`, en: `<h2>A New Cloud Warehouse Model</h2><p>Dongsheng Chairman Wang Shangyun recently visited Shanghai Donghua Global, where the two sides formally established the Cloud Warehouse strategic partnership. The model combines a showroom with a warehouse to provide direct-source inventory display and storage.</p><h2>Initial Inventory Programme</h2><p>The first phase plans to stock 10,000 to 20,000 square metres of stone across 20 to 30 varieties, improving product availability for the Shanghai market.</p>` },
  },
  {
    slug: "dongsheng-hanbaiyu-cooperation",
    title: { zh: "东升石业×尚玥矿业：共拓高端汉白玉全球市场", en: "Dongsheng and Shangyue Mining Expand the Global Premium White Marble Market" },
    date: "2026-02-03",
    category: { zh: "行业资讯", en: "INDUSTRY NEWS" },
    summary: { zh: "东升石业与尚玥矿业深化战略合作，共同推广国宝级汉白玉产品，目标打造「西有鱼肚白、东有尚玥白」的行业格局。", en: "Dongsheng and Shangyue Mining have deepened their strategic partnership to promote premium Chinese white marble in global markets." },
    image: "/brand-gallery/blog-hanbaiyu.jpg",
    imageAlt: { zh: "自然光下展示的浅色汉白玉石材大板效果图", en: "Light-coloured Chinese white marble slab shown in a natural-light rendering" },
    imageCaption: { zh: "汉白玉石材展示效果示意图，不代表本文提及的具体矿口或批次。", en: "Illustrative Chinese white marble display; it does not represent a specific quarry or batch mentioned in the article." },
    tags: [{ zh: "汉白玉", en: "Chinese White Marble" }, { zh: "战略合作", en: "Strategic Partnership" }, { zh: "矿山", en: "Quarry" }],
    content: { zh: `<h2>深化战略合作</h2><p>东升石业总经理王明显率队出席尚玥2026年经销商大会，双方就长期稳定供货、品质保障升级、品牌联合推广、全球市场拓展达成高度共识。</p><h2>国宝级汉白玉</h2><p>东升石业获颁尚玥矿业核心战略经销商授权证书，共同推广国宝级汉白玉产品。</p>`, en: `<h2>Deepening Strategic Cooperation</h2><p>Dongsheng's general manager Wang Mingxian led a team to Shangyue's 2026 dealer conference. Both parties reached a strong consensus on stable long-term supply, enhanced quality assurance, joint brand promotion, and global market development.</p><h2>Premium Chinese White Marble</h2><p>Dongsheng received Shangyue Mining's core strategic distributor authorisation and will jointly promote this distinctive Chinese white marble collection.</p>` },
  },
  {
    slug: "korea-stone-delegation",
    title: { zh: "韩国石材考察团走进水头，深入东升等龙头企业考察", en: "Korean Stone Delegation Visits Shuitou and Dongsheng" },
    date: "2026-03-17",
    category: { zh: "展会信息", en: "EVENT NEWS" },
    summary: { zh: "第二十六届厦门国际石材展期间，韩国石材产业考察团专程到访南安水头，实地考察东升股份等企业，推动中韩石材产业合作。", en: "During the 26th Xiamen International Stone Fair, a Korean stone-industry delegation visited Shuitou and Dongsheng to strengthen industry cooperation." },
    image: "/brand-gallery/blog-korea.jpg",
    imageAlt: { zh: "数名访客在石材仓库查看大板的场景示意图", en: "Illustration of visitors inspecting stone slabs in a warehouse" },
    imageCaption: { zh: "石材考察交流场景示意图，不是2026年韩国考察团到访的现场照片。", en: "Illustrative stone-industry visit; not a photograph of the Korean delegation's 2026 visit." },
    tags: [{ zh: "国际合作", en: "International Cooperation" }, { zh: "韩国", en: "Korea" }, { zh: "厦门石材展", en: "Xiamen Stone Fair" }],
    content: { zh: `<h2>中韩石材产业交流</h2><p>第二十六届厦门国际石材展期间，韩国石材产业考察团20余人专程到访南安水头，实地考察东升股份等水头龙头企业。</p><h2>推动深度合作</h2><p>东升作为水头石材企业的代表，向韩国考察团展示了从矿山资源到精加工生产的全产业链能力。</p>`, en: `<h2>China–Korea Stone Industry Exchange</h2><p>During the 26th Xiamen International Stone Fair, a delegation of more than 20 Korean stone-industry representatives travelled to Shuitou, Nan'an, to visit leading companies including Dongsheng.</p><h2>Building Deeper Cooperation</h2><p>As a representative Shuitou stone company, Dongsheng presented its integrated capabilities, from quarry resources through precision processing and production.</p>` },
  },
  {
    slug: "dongsheng-chairman-visit-zhengzhou",
    title: { zh: "东升集团董事长王尚云考察众合（郑州）国际产业园", en: "Dongsheng Chairman Wang Shangyun Visits Zhonghe Zhengzhou International Industrial Park" },
    date: "2026-03-31",
    category: { zh: "公司动态", en: "COMPANY NEWS" },
    summary: { zh: "福建省东升石业股份有限公司董事长王尚云一行赴郑州考察，就石材行业转型升级、智能制造、绿色低碳等议题展开交流。", en: "Dongsheng Chairman Wang Shangyun and his team visited Zhengzhou to exchange views on industry transformation, intelligent manufacturing, and sustainable development." },
    image: "/brand-gallery/blog-chairman.jpg",
    imageAlt: { zh: "商务团队围绕园区规划模型交流的场景示意图", en: "Illustration of a business team discussing an industrial-park model" },
    imageCaption: { zh: "产业园交流场景示意图，不是本文所述郑州考察的现场照片。", en: "Illustrative industrial-park discussion; not a photograph of the Zhengzhou visit described in this article." },
    tags: [{ zh: "公司动态", en: "Company News" }, { zh: "产业考察", en: "Industry Visit" }, { zh: "转型升级", en: "Transformation" }],
    content: { zh: `<h2>考察交流</h2><p>福建省东升石业股份有限公司董事长王尚云一行赴众合（郑州）国际产业园考察，双方就石材行业转型升级、智能制造、绿色低碳、数字化管理等议题展开深入交流。</p>`, en: `<h2>Industry Exchange</h2><p>Dongsheng Chairman Wang Shangyun and his team visited Zhonghe Zhengzhou International Industrial Park. Both sides held in-depth discussions on stone-industry transformation, intelligent manufacturing, green and low-carbon development, and digital management.</p>` },
  },
  {
    slug: "natural-marble-care-guide",
    title: { zh: "天然大理石怎么养护？清洁、污渍与防护要点", en: "How to Care for Natural Marble: Cleaning, Spills and Sealing" },
    date: "2026-07-01",
    updatedAt: "2026-11-30",
    category: { zh: "石材知识", en: "STONE KNOWLEDGE" },
    summary: { zh: "日常用温水、软布和中性石材清洁剂清洁，溅洒液体及时吸干。大理石可能被酸性物质蚀伤；是否需要密封及养护周期，应按石种、饰面和防护剂说明判断。", en: "Clean with warm water, a soft cloth and a neutral stone cleaner; blot spills promptly. Marble can be etched by acids, while sealing and maintenance needs depend on the stone, finish and product guidance." },
    image: "/brand-gallery/blog-care.jpg",
    imageAlt: { zh: "用软布擦拭石材台面的清洁场景示意图", en: "Illustration of a stone countertop being wiped with a soft cloth" },
    imageCaption: { zh: "石材台面清洁示意图；具体方法请按石种、表面处理和产品说明确定。", en: "Illustrative countertop-cleaning image; follow guidance for the specific stone, finish and products." },
    sources: [
      { name: { zh: "Natural Stone Institute：天然石材清洁与养护", en: "Natural Stone Institute: Care & Cleaning of Natural Stone" }, url: "https://www.naturalstoneinstitute.org/consumers/care/" },
      { name: { zh: "Natural Stone Institute：天然石材台面防护剂", en: "Natural Stone Institute: Sealing Natural Stone Countertops" }, url: "https://www.naturalstoneinstitute.org/consumers/sealing-stone/" },
    ],
    tags: [{ zh: "石材养护", en: "Stone Care" }, { zh: "大理石", en: "Marble" }, { zh: "保养知识", en: "Care Guide" }],
    content: { zh: `<h2>日常清洁</h2><p>先用干净软布或拖布清除砂粒，再用温水和中性石材清洁剂清洁。按清洁剂说明稀释，清洁后用清水擦净并擦干，减少残留和水渍。不要把未注明适用于天然石材的清洁剂直接用于大理石。</p><h2>饮料或油污洒落时</h2><p>尽快用纸巾或干净布吸干液体，避免来回擦拭把污渍带开，再按石材和清洁剂说明处理。大理石中的方解石等矿物会受到酸性物质影响；柠檬汁、醋等可能使表面失去光泽或出现蚀痕。酸蚀与污渍不同，清洁剂通常不能恢复被蚀刻的表面。</p><h2>防护剂和养护周期要看具体石材</h2><p>天然石材的吸水性、矿物组成、表面处理和使用环境各不相同，是否需要密封及何时补做，应参考具体石种和防护剂厂商说明，必要时请石材专业人员现场评估。防护剂可以降低部分液体污渍渗入的风险，但不代表绝对防污，也不能防止酸蚀。六面防护、结晶或其他翻新工艺都不应套用为所有大理石统一的日常要求。</p><h2>何时请专业人员处理</h2><p>若出现明显蚀痕、划伤、接缝破损或反复渗污，先停止使用强力清洁剂和自行打磨，记录石种、饰面及已使用的产品，再咨询供货方或石材养护专业人员。不同问题需要不同处理方式。</p>`, en: `<h2>Routine Cleaning</h2><p>Remove loose grit with a clean soft cloth or mop first. Clean with warm water and a neutral cleaner made for natural stone, following the product directions. Rinse away residue and dry the surface to reduce streaks and water marks. Do not use a cleaner on marble unless its label says it is suitable for natural stone.</p><h2>When Drinks or Oil Spill</h2><p>Blot liquid promptly with paper towel or a clean cloth instead of wiping it across the surface, then follow care guidance for the specific stone and cleaner. Calcite-bearing marble can react with acids: lemon juice and vinegar may dull or etch the finish. Etching is surface damage, so routine cleaning usually will not restore the finish.</p><h2>Sealers and Maintenance Depend on the Stone</h2><p>Natural stones vary in absorption, mineral composition, finish and use. Whether a sealer is appropriate and when it should be reapplied depend on the stone and the sealer manufacturer's instructions; ask a stone-care professional to assess it when needed. A sealer can reduce the risk of some liquid stains penetrating, but it does not make stone stainproof or protect it from acid etching. Six-sided treatment, crystallisation and refinishing should not be prescribed as universal routine requirements for every marble installation.</p><h2>When to Call a Professional</h2><p>If you see clear etching, scratches, damaged joints or recurring stains, stop using aggressive cleaners or attempting to grind the surface yourself. Note the stone, finish and products already used, then consult the supplier or a stone-care professional. Different problems need different treatments.</p>` },
  },
];
