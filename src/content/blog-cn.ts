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
    title: { zh: "东升官网奢石图录：雪山翡翠与紫气东来", en: "Dongsheng Catalog: Xueshan Jade & Ziqi Donglai" },
    date: "2026-05-29",
    updatedAt: "2026-11-30",
    category: { zh: "行业资讯", en: "INDUSTRY NEWS" },
    summary: { zh: "东升官网产品目录收录「雪山翡翠」与「紫气东来」两个名称。目录页面展示产品分类、图片和简短描述；未公布这两个品种的当前库存、独家矿权或售价。", en: "Dongsheng's catalog lists Xueshan Jade and Ziqi Donglai with images and short descriptions. It does not publish current stock, exclusive quarry rights or prices." },
    image: "/brand-gallery/blog-luxury.jpg",
    imageAlt: { zh: "室内空间中的绿色纹理与紫金纹理奢石大板效果图", en: "Luxury stone slabs with green and purple-gold veining in an interior rendering" },
    imageCaption: { zh: "室内石材应用效果示意图，不代表具体已完工项目或当前库存。", en: "Illustrative stone-interior rendering; not a completed project or a statement of current stock." },
    sources: [
      { name: { zh: "东升官网产品目录：雪山翡翠", en: "Dongsheng catalog: Xueshan Jade" }, url: "https://dsmar.com/catalog/white-series/ds-xueshan/" },
      { name: { zh: "东升官网产品目录：紫气东来", en: "Dongsheng catalog: Ziqi Donglai" }, url: "https://dsmar.com/catalog/pattern-series/ds-ziqidonglai/" },
    ],
    tags: [{ zh: "奢石", en: "Luxury Stone" }, { zh: "天然大理石", en: "Natural Marble" }, { zh: "产品目录", en: "Product Catalog" }],
    content: { zh: `<h2>官网目录中的两个产品名称</h2><p>东升官网产品目录将「雪山翡翠」列在白色系，将「紫气东来」列在图案系列。产品页提供图片和简短的颜色、纹理描述，方便浏览者按系列查看。</p><p><a href="https://dsmar.com/catalog/white-series/ds-xueshan/">查看雪山翡翠产品页</a> · <a href="https://dsmar.com/catalog/pattern-series/ds-ziqidonglai/">查看紫气东来产品页</a></p><h2>目录信息的范围</h2><p>目前可查的产品页不包含实时库存、价格、矿口来源或独家代理信息。产品名称和图片用于识别目录条目；如需确认规格、批次、库存或报价，请联系东升核实。</p>`, en: `<h2>Two Product Names in Dongsheng's Catalog</h2><p>Dongsheng's online catalog lists Xueshan Jade in the White Series and Ziqi Donglai in the Pattern Series. Each product page provides images and a short description of its colour and pattern.</p><p><a href="https://dsmar.com/catalog/white-series/ds-xueshan/">View the Xueshan Jade catalog page</a> · <a href="https://dsmar.com/catalog/pattern-series/ds-ziqidonglai/">View the Ziqi Donglai catalog page</a></p><h2>What the Catalog Does and Does Not State</h2><p>The pages currently do not publish live stock, prices, quarry origin or exclusive-agency information. The names and images identify catalog entries; contact Dongsheng to confirm specifications, batches, availability or pricing.</p>` },
  },
  {
    slug: "dongsheng-baishi-cloud-warehouse",
    title: { zh: "东升股份与东华环球共启「百市云仓」战略合作", en: "Dongsheng and Donghua Global Cloud Warehouse Plan" },
    date: "2026-05-21",
    category: { zh: "行业资讯", en: "INDUSTRY NEWS" },
    updatedAt: "2026-11-30",
    summary: { zh: "东华环球报道，双方于2026年5月围绕「百市云仓」达成战略共识，并启动选址推进计划。首批1至2万平方米、20至30个品种属于计划入库规模；该报道未说明仓库已经运营。", en: "Donghua Global reported a Cloud Warehouse plan agreed in May 2026. The first-stage plan covers 10,000–20,000 m² and 20–30 varieties; operation remains unconfirmed." },
    image: "/brand-gallery/blog-warehouse.jpg",
    imageAlt: { zh: "室内石材仓储空间与立式大板展示架示意图", en: "Illustrative indoor stone warehouse with upright slab racks" },
    imageCaption: { zh: "石材仓储环境示意图；不代表「百市云仓」项目仓库已投入运营。", en: "Illustrative stone-warehouse image; it does not confirm that the Cloud Warehouse facility is operational." },
    sources: [{ name: { zh: "东华环球：东升股份董事长到访并达成「百市云仓」战略合作", en: "Donghua Global: Dongsheng Chairman Visits and Reaches a Cloud Warehouse Partnership" }, url: "https://www.dhge.cn/artice426.html" }],
    tags: [{ zh: "百市云仓", en: "Cloud Warehouse" }, { zh: "仓储计划", en: "Warehouse Planning" }, { zh: "石材供应链", en: "Stone Supply Chain" }],
    content: { zh: `<h2>双方公布合作方向</h2><p>东华环球的报道记载，东升股份董事长王尚云于2026年5月20日到访东华环球。双方围绕「百市云仓」模式交流并达成战略共识，拟结合东华环球的场地、市场与推广资源，以及东升的矿山直供能力，为上海本地商户提供展示和仓储支持。</p><h2>首批规模仍是推进计划</h2><p>报道将该模式描述为「窗口+仓库」，并称首批计划组织1至2万平方米石材、覆盖20至30个品种。根据报道，双方当时将启动选址，并计划在一个月内完成首批入库。公开报道没有确认仓库已选址、已入库或正式运营，因此本文将其表述为计划。</p>`, en: `<h2>The Parties Announced a Cooperation Plan</h2><p>Donghua Global reported that Dongsheng Chairman Wang Shangyun visited on 20 May 2026. The parties reached a strategic consensus on a Cloud Warehouse model that would combine Donghua Global's site, market and promotion resources with Dongsheng's direct quarry supply to support local display and storage.</p><h2>Initial Capacity Is a Plan</h2><p>The report describes a “showroom plus warehouse” model and says the initial plan is to stock 10,000 to 20,000 square metres across 20 to 30 varieties. It also says site selection would begin, with the first inventory planned within a month. The public report does not confirm that a site has been selected, stock received or operations begun, so this article describes those details as plans.</p>` },
  },
  {
    slug: "dongsheng-hanbaiyu-cooperation",
    title: { zh: "尚玥2026经销商大会公布授权名单，东升股份在列", en: "Dongsheng on Shangyue's 2026 Dealer List" },
    date: "2026-02-07",
    updatedAt: "2026-11-30",
    category: { zh: "行业资讯", en: "INDUSTRY NEWS" },
    summary: { zh: "尚玥矿业发布的2026年经销商大会回顾称，福建省东升石业股份有限公司列入授权名单。文章记录的是尚玥公开发布的信息，不披露东升的授权级别、合作条款或独家性。", en: "Shangyue Mining's 2026 conference recap lists Fujian Dongsheng Stone Co., Ltd. among authorised dealers; it gives no tier, contract terms or exclusivity." },
    image: "/brand-gallery/blog-hanbaiyu.jpg",
    imageAlt: { zh: "自然光下展示的浅色汉白玉石材大板效果图", en: "Light-coloured Chinese white marble slab shown in a natural-light rendering" },
    imageCaption: { zh: "汉白玉石材展示效果示意图；非尚玥经销商大会现场照片或具体交付批次。", en: "Illustrative Chinese white marble display; not a photograph of Shangyue's dealer conference or a specific delivery batch." },
    sources: [{ name: { zh: "尚玥矿业：尚玥2026年经销商大会回顾及授权名单", en: "Shangyue Mining: Recap and authorised-dealer list from its 2026 conference" }, url: "https://www.shangyuemarble.com/xinwenzhongxin/1451.html" }],
    tags: [{ zh: "汉白玉", en: "Chinese White Marble" }, { zh: "经销商授权", en: "Dealer Authorisation" }, { zh: "行业资讯", en: "Industry News" }],
    content: { zh: `<h2>尚玥公布的会议资讯</h2><p>尚玥矿业的大会回顾称，2026年2月2日至3日，其经销商大会在山东临沂金玺泰集团举行。回顾文章还列出了获颁授权书的经销商名单，其中包括福建省东升石业股份有限公司。</p><h2>公开信息的范围</h2><p>该来源没有说明东升获得的具体授权等级、区域范围、合同条款或是否独家，也没有提及东升由哪位代表出席。本文仅转述大会日期、地点和名单内容，不据此推断双方的具体商业安排。</p>`, en: `<h2>What Shangyue Published</h2><p>Shangyue Mining's recap says its 2026 dealer conference took place on 2–3 February at Jinxitai Group in Linyi, Shandong. The article lists the dealers who received authorisation documents and includes Fujian Dongsheng Stone Co., Ltd.</p><h2>Scope of the Public Information</h2><p>The source does not state Dongsheng's authorisation tier, territory, contract terms or exclusivity, and it does not identify a Dongsheng representative at the conference. This article reports only the published date, location and list, without inferring the commercial terms.</p>` },
  },
  {
    slug: "xiamen-stone-fair-2026",
    title: { zh: "第26届厦门国际石材展回顾：展览规模、参展品牌与客流数据", en: "2026 Xiamen Stone Fair: Scale, Exhibitors and Attendance" },
    date: "2026-03-13",
    updatedAt: "2026-12-01",
    category: { zh: "展会信息", en: "EVENT NEWS" },
    summary: { zh: "第26届厦门国际石材展于2026年3月16日至19日举行。官方展后资料记载总展览面积19.1万平方米、超2000个参展品牌；协会刊物报告来自120个国家和地区的累计15.4万人次客商参会（人次不等于去重人数）。", en: "Held 16–19 March 2026, the fair reported 191,000 m² across the main and concurrent shows and more than 2,000 exhibiting brands. An association bulletin recorded 154,000 cumulative visitor attendances from 120 countries and regions, not necessarily unique people." },
    image: "/brand-gallery/blog-korea.jpg",
    imageAlt: { zh: "石材展厅内访客查看大板的场景示意图", en: "Illustrative scene of visitors examining stone slabs in a showroom" },
    imageCaption: { zh: "石材展示交流场景示意图，不是2026年厦门国际石材展现场照片。", en: "Illustrative stone-display discussion; not a photograph from the 2026 Xiamen International Stone Fair." },
    sources: [
      { name: { zh: "厦门会展业信息网：第二十六届中国厦门国际石材展举办情况", en: "Xiamen Convention & Exhibition Industry: Xiamen Stone Fair opens" }, url: "https://www.xmce.org/en/detail.asp?id=16356" },
      { name: { zh: "厦门市会议展览业协会：2026年第4期会展业信息（第3页）", en: "Xiamen Convention & Exhibition Association: 2026 Issue 4, exhibition report (p. 3)" }, url: "https://www.xmce.org/upload/file9908.pdf#page=3" },
      { name: { zh: "厦门国际石材展：2026年厦门人居设计生活节展后回顾", en: "Xiamen Stone Fair: 2026 Habitat Design & Life Festival recap" }, url: "https://mt.stonefair.org.cn/review/2026/habitat/tour.html?lang=en" },
    ],
    tags: [{ zh: "厦门石材展", en: "Xiamen Stone Fair" }, { zh: "展会信息", en: "Trade Fair" }, { zh: "石材行业", en: "Stone Industry" }],
    content: { zh: `<h2>展会日期与举办地点</h2><p>第26届中国厦门国际石材展于2026年3月16日至19日在厦门国际会展中心举行，主题为「爱拼 Keep Passion」。厦门会展业信息网与展会官方回顾均确认了举办日期和地点。</p><h2>展览面积与参展品牌</h2><p>展后资料报告总展览面积为19.1万平方米，设8个主题展区、24个展厅，汇聚超过2000个参展品牌。厦门市会议展览业协会刊物进一步区分：石材展主展面积为12.4万平方米，同期石材机械工具展为6.7万平方米，合计19.1万平方米。厦门会展业信息网还记载，全球展区有来自40个国家和地区的300家参展商，现场设有8个国家展团。</p><h2>客流数据应如何理解</h2><p>协会刊物报告，展会期间来自120个国家和地区的客商累计15.4万人次，境外客商同比增长10.2%。这里的「人次」是累计到访次数，不代表经过去重的独立访客人数。该刊物所称主展与同期机械工具展面积之和，和官方回顾发布的19.1万平方米总面积一致。</p><h2>东升参展信息</h2><p>上述资料报告的是展会整体规模和客流，并未在本文所引页面中确认东升的参展或商务接待情况。因此，这些展会数据不应被解读为东升参展或接待了特定客商的证明。</p>`, en: `<h2>Dates and Venue</h2><p>The 26th China Xiamen International Stone Fair was held from 16 to 19 March 2026 at Xiamen International Conference & Exhibition Center under the theme “Keep Passion.” The Xiamen Convention & Exhibition Industry site and the fair's official recap confirm the dates and venue.</p><h2>Exhibition Area and Exhibiting Brands</h2><p>Post-event sources report a total exhibition area of 191,000 m², with eight themed zones and 24 halls, and more than 2,000 exhibiting brands. The Xiamen Convention & Exhibition Association bulletin separates this into 124,000 m² for the main stone fair and 67,000 m² for the concurrent stone machinery and tools fair. The Xiamen Convention & Exhibition Industry site also reports 300 exhibitors from 40 countries and regions in the global zone and eight national pavilions.</p><h2>How to Read the Attendance Figures</h2><p>The association bulletin records 154,000 cumulative visitor attendances from 120 countries and regions, with overseas visitor attendance up 10.2% year on year. “Attendances” counts visits; it should not be read as a de-duplicated count of unique people. The 124,000 m² main fair and 67,000 m² concurrent machinery and tools fair add up to the 191,000 m² total reported in the official recap.</p><h2>Dongsheng's Participation</h2><p>The cited pages report event-wide scale and attendance; they do not confirm Dongsheng's participation or business meetings. These event figures should not be treated as evidence that Dongsheng exhibited or hosted any particular visitors.</p>` },
  },
  {
    slug: "natural-marble-care-guide",
    title: { zh: "天然大理石怎么养护？清洁、污渍与防护要点", en: "Natural Marble Care: Cleaning, Spills and Sealing" },
    date: "2026-07-01",
    updatedAt: "2026-11-30",
    category: { zh: "石材知识", en: "STONE KNOWLEDGE" },
    summary: { zh: "日常用温水、软布和中性石材清洁剂清洁，溅洒液体及时吸干。大理石可能被酸性物质蚀伤；是否需要密封及养护周期，应按石种、饰面和防护剂说明判断。", en: "Use a soft cloth, warm water, and a neutral stone cleaner; blot spills promptly. Acids can etch marble. Sealing and maintenance depend on stone, finish, and product guidance." },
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
