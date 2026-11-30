import { useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { optimizedImage } from "@/lib/images";
import { addInquiryProduct, setCurrentInquiryProduct } from "@/lib/inquiry";
import { trackConversion } from "@/lib/analytics";
import { useLang } from "@/lib/i18n";

// ============================================================
// 产品详情页
// 图片资源来自 gani.com.cn；产品属性与供货信息须以东升核实资料为准。
// ============================================================

const productData: Record<string, {
  title: string;
  subtitle: string;
  heroImg: string;
  color: string;
  gallery: string[];
}> = {
  "0": {
    title: "桃李春风",
    subtitle: "Cristallo Pink Quartzite",
    heroImg: "/gani-products/gani_001_桃李春风_large.webp",
    color: "红色系",
    gallery: ["/gani-products/gani_001_桃李春风_large.webp", "/gani-products/gani_001_桃李春风.webp"],
  },
  "1": {
    title: "宇宙金",
    subtitle: "Black Cosmic",
    heroImg: "/gani-products/gani_002_宇宙金_large.webp",
    color: "金色系",
    gallery: ["/gani-products/gani_002_宇宙金_large.webp", "/gani-products/gani_002_宇宙金.webp"],
  },
  "2": {
    title: "安第斯雪景",
    subtitle: "Avalanche",
    heroImg: "/gani-products/gani_003_安第斯雪景_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_003_安第斯雪景_large.webp", "/gani-products/gani_003_安第斯雪景.webp"],
  },
  "3": {
    title: "天山暮雪",
    subtitle: "Patagonia",
    heroImg: "/gani-products/gani_004_天山暮雪_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_004_天山暮雪_large.webp", "/gani-products/gani_004_天山暮雪.webp"],
  },
  "4": {
    title: "经典宝石蓝",
    subtitle: "Brazil Blue Sodalite",
    heroImg: "/gani-products/gani_005_经典宝石蓝_large.webp",
    color: "蓝色系",
    gallery: ["/gani-products/gani_005_经典宝石蓝_large.webp", "/gani-products/gani_005_经典宝石蓝.webp"],
  },
  "5": {
    title: "浅杏岩",
    subtitle: "Matera Beige",
    heroImg: "/gani-products/gani_006_浅杏岩_large.webp",
    color: "米色系",
    gallery: ["/gani-products/gani_006_浅杏岩_large.webp", "/gani-products/gani_006_浅杏岩.webp"],
  },
  "6": {
    title: "和光石",
    subtitle: "Sereno Beige",
    heroImg: "/gani-products/gani_007_和光石_large.webp",
    color: "米色系",
    gallery: ["/gani-products/gani_007_和光石_large.webp", "/gani-products/gani_007_和光石.webp"],
  },
  "7": {
    title: "轻岚雪影",
    subtitle: "Bianco Gioia",
    heroImg: "/gani-products/gani_008_轻岚雪影_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_008_轻岚雪影_large.webp", "/gani-products/gani_008_轻岚雪影.webp"],
  },
  "8": {
    title: "经典白金沙",
    subtitle: "Palissandro White",
    heroImg: "/gani-products/gani_009_经典白金沙_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_009_经典白金沙_large.webp", "/gani-products/gani_009_经典白金沙.webp"],
  },
  "9": {
    title: "香格里拉白",
    subtitle: "Bianco Namibia",
    heroImg: "/gani-products/gani_010_香格里拉白_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_010_香格里拉白_large.webp", "/gani-products/gani_010_香格里拉白.webp"],
  },
  "10": {
    title: "烟雨江南",
    subtitle: "Camouflage Light",
    heroImg: "/gani-products/gani_011_烟雨江南_large.webp",
    color: "灰色系",
    gallery: ["/gani-products/gani_011_烟雨江南_large.webp", "/gani-products/gani_011_烟雨江南.webp"],
  },
  "11": {
    title: "水晶芬迪白",
    subtitle: "Oyster White Extra",
    heroImg: "/gani-products/gani_012_水晶芬迪白_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_012_水晶芬迪白_large.webp", "/gani-products/gani_012_水晶芬迪白.webp"],
  },
  "12": {
    title: "蓝水晶",
    subtitle: "Calcite Blue",
    heroImg: "/gani-products/gani_013_蓝水晶_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_013_蓝水晶_large.webp", "/gani-products/gani_013_蓝水晶.webp"],
  },
  "13": {
    title: "宝格丽",
    subtitle: "Calacatta Viola",
    heroImg: "/gani-products/gani_014_宝格丽_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_014_宝格丽_large.webp", "/gani-products/gani_014_宝格丽.webp"],
  },
  "14": {
    title: "柏悦石",
    subtitle: "Calacatta Michelangelo",
    heroImg: "/gani-products/gani_015_柏悦石_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_015_柏悦石_large.webp", "/gani-products/gani_015_柏悦石.webp"],
  },
  "15": {
    title: "世纪冰玉",
    subtitle: "Ice Onyx",
    heroImg: "/gani-products/gani_016_世纪冰玉_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_016_世纪冰玉_large.webp", "/gani-products/gani_016_世纪冰玉.webp"],
  },
  "16": {
    title: "细纹芬迪白",
    subtitle: "Oyster White",
    heroImg: "/gani-products/gani_017_细纹芬迪白_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_017_细纹芬迪白_large.webp", "/gani-products/gani_017_细纹芬迪白.webp"],
  },
  "17": {
    title: "菲拉格慕",
    subtitle: "Grey Ivory",
    heroImg: "/gani-products/gani_018_菲拉格慕_large.webp",
    color: "灰色系",
    gallery: ["/gani-products/gani_018_菲拉格慕_large.webp", "/gani-products/gani_018_菲拉格慕.webp"],
  },
  "18": {
    title: "巴赫石",
    subtitle: "Moon Beige",
    heroImg: "/gani-products/gani_019_巴赫石_large.webp",
    color: "米色系",
    gallery: ["/gani-products/gani_019_巴赫石_large.webp", "/gani-products/gani_019_巴赫石.webp"],
  },
  "19": {
    title: "温德姆",
    subtitle: "Lovina Grey",
    heroImg: "/gani-products/gani_020_温德姆_large.webp",
    color: "灰色系",
    gallery: ["/gani-products/gani_020_温德姆_large.webp", "/gani-products/gani_020_温德姆.webp"],
  },
  "20": {
    title: "摩卡石",
    subtitle: "Savanna",
    heroImg: "/gani-products/gani_021_摩卡石_large.webp",
    color: "米色系",
    gallery: ["/gani-products/gani_021_摩卡石_large.webp", "/gani-products/gani_021_摩卡石.webp"],
  },
  "21": {
    title: "新巴西鱼肚灰",
    subtitle: "Super White",
    heroImg: "/gani-products/gani_022_新巴西鱼肚灰_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_022_新巴西鱼肚灰_large.webp", "/gani-products/gani_022_新巴西鱼肚灰.webp"],
  },
  "22": {
    title: "阿尔卑斯",
    subtitle: "Verde Alpi Premium",
    heroImg: "/gani-products/gani_023_阿尔卑斯_large.webp",
    color: "绿色系",
    gallery: ["/gani-products/gani_023_阿尔卑斯_large.webp", "/gani-products/gani_023_阿尔卑斯.webp"],
  },
  "23": {
    title: "新细纹雪花白",
    subtitle: "Bianco Carrara",
    heroImg: "/gani-products/gani_024_新细纹雪花白_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_024_新细纹雪花白_large.webp", "/gani-products/gani_024_新细纹雪花白.webp"],
  },
  "24": {
    title: "霜喜",
    subtitle: "Fior Di Bosco Luna",
    heroImg: "/gani-products/gani_025_霜喜_large.webp",
    color: "灰色系",
    gallery: ["/gani-products/gani_025_霜喜_large.webp", "/gani-products/gani_025_霜喜.webp"],
  },
  "25": {
    title: "云雾白",
    subtitle: "Bardiglio",
    heroImg: "/gani-products/gani_026_云雾白_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_026_云雾白_large.webp", "/gani-products/gani_026_云雾白.webp"],
  },
  "26": {
    title: "赛亚白",
    subtitle: "Olympia White",
    heroImg: "/gani-products/gani_027_赛亚白_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_027_赛亚白_large.webp", "/gani-products/gani_027_赛亚白.webp"],
  },
  "27": {
    title: "卡塔白",
    subtitle: "Extra Calacatta",
    heroImg: "/gani-products/gani_028_卡塔白_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_028_卡塔白_large.webp", "/gani-products/gani_028_卡塔白.webp"],
  },
  "28": {
    title: "冰岛白",
    subtitle: "Bianco Rhino",
    heroImg: "/gani-products/gani_029_冰岛白_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_029_冰岛白_large.webp", "/gani-products/gani_029_冰岛白.webp"],
  },
  "29": {
    title: "卡拉拉白",
    subtitle: "Statuario Calacatta",
    heroImg: "/gani-products/gani_030_卡拉拉白_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_030_卡拉拉白_large.webp", "/gani-products/gani_030_卡拉拉白.webp"],
  },
  "30": {
    title: "皇家白玉",
    subtitle: "White Ony×",
    heroImg: "/gani-products/gani_031_皇家白玉_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_031_皇家白玉_large.webp", "/gani-products/gani_031_皇家白玉.webp"],
  },
  "31": {
    title: "新鱼肚白",
    subtitle: "Statuario Extra",
    heroImg: "/gani-products/gani_032_新鱼肚白_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_032_新鱼肚白_large.webp", "/gani-products/gani_032_新鱼肚白.webp"],
  },
  "32": {
    title: "林肯白",
    subtitle: "Bianco Lincoln",
    heroImg: "/gani-products/gani_033_林肯白_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_033_林肯白_large.webp", "/gani-products/gani_033_林肯白.webp"],
  },
  "33": {
    title: "新品雅士白",
    subtitle: "New Ariston",
    heroImg: "/gani-products/gani_034_新品雅士白_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_034_新品雅士白_large.webp", "/gani-products/gani_034_新品雅士白.webp"],
  },
  "34": {
    title: "透光白玉",
    subtitle: "Pearl Onyx",
    heroImg: "/gani-products/gani_035_透光白玉_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_035_透光白玉_large.webp", "/gani-products/gani_035_透光白玉.webp"],
  },
  "35": {
    title: "伊莉莎白",
    subtitle: "Calacatta",
    heroImg: "/gani-products/gani_036_伊莉莎白_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_036_伊莉莎白_large.webp", "/gani-products/gani_036_伊莉莎白.webp"],
  },
  "36": {
    title: "雅士白",
    subtitle: "Ariston",
    heroImg: "/gani-products/gani_037_雅士白_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_037_雅士白_large.webp", "/gani-products/gani_037_雅士白.webp"],
  },
  "37": {
    title: "巴西熊猫白",
    subtitle: "Panda White",
    heroImg: "/gani-products/gani_038_巴西熊猫白_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_038_巴西熊猫白_large.webp", "/gani-products/gani_038_巴西熊猫白.webp"],
  },
  "38": {
    title: "卡慕白",
    subtitle: "Camouflage White",
    heroImg: "/gani-products/gani_039_卡慕白_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_039_卡慕白_large.webp", "/gani-products/gani_039_卡慕白.webp"],
  },
  "39": {
    title: "卡拉卡塔",
    subtitle: "Calacatta Gold Extra",
    heroImg: "/gani-products/gani_040_卡拉卡塔_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_040_卡拉卡塔_large.webp", "/gani-products/gani_040_卡拉卡塔.webp"],
  },
  "40": {
    title: "卡拉拉金",
    subtitle: "Oro Carrara",
    heroImg: "/gani-products/gani_041_卡拉拉金_large.webp",
    color: "金色系",
    gallery: ["/gani-products/gani_041_卡拉拉金_large.webp", "/gani-products/gani_041_卡拉拉金.webp"],
  },
  "41": {
    title: "拉萨维拉白",
    subtitle: "Bianco Li lac",
    heroImg: "/gani-products/gani_042_拉萨维拉白_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_042_拉萨维拉白_large.webp", "/gani-products/gani_042_拉萨维拉白.webp"],
  },
  "42": {
    title: "经典雪花白",
    subtitle: "Bianco Venato",
    heroImg: "/gani-products/gani_043_经典雪花白_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_043_经典雪花白_large.webp", "/gani-products/gani_043_经典雪花白.webp"],
  },
  "43": {
    title: "希腊伯爵白",
    subtitle: "Volakas",
    heroImg: "/gani-products/gani_044_希腊伯爵白_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_044_希腊伯爵白_large.webp", "/gani-products/gani_044_希腊伯爵白.webp"],
  },
  "44": {
    title: "春序",
    subtitle: "Macaub",
    heroImg: "/gani-products/gani_045_春序_large.webp",
    color: "金色系",
    gallery: ["/gani-products/gani_045_春序_large.webp", "/gani-products/gani_045_春序.webp"],
  },
  "45": {
    title: "柏妮丝",
    subtitle: "Bernice Grey",
    heroImg: "/gani-products/gani_046_柏妮丝_large.webp",
    color: "灰色系",
    gallery: ["/gani-products/gani_046_柏妮丝_large.webp", "/gani-products/gani_046_柏妮丝.webp"],
  },
  "46": {
    title: "古罗马灰",
    subtitle: "Assinis Fantasia",
    heroImg: "/gani-products/gani_047_古罗马灰_large.webp",
    color: "灰色系",
    gallery: ["/gani-products/gani_047_古罗马灰_large.webp", "/gani-products/gani_047_古罗马灰.webp"],
  },
  "47": {
    title: "纳斯",
    subtitle: "Oscar Beige",
    heroImg: "/gani-products/gani_048_纳斯_large.webp",
    color: "米色系",
    gallery: ["/gani-products/gani_048_纳斯_large.webp", "/gani-products/gani_048_纳斯.webp"],
  },
  "48": {
    title: "欧米茄",
    subtitle: "Omega Beige",
    heroImg: "/gani-products/gani_049_欧米茄_large.webp",
    color: "米色系",
    gallery: ["/gani-products/gani_049_欧米茄_large.webp", "/gani-products/gani_049_欧米茄.webp"],
  },
  "49": {
    title: "香格娜米黄",
    subtitle: "Roman Jade",
    heroImg: "/gani-products/gani_050_香格娜米黄_large.webp",
    color: "金色系",
    gallery: ["/gani-products/gani_050_香格娜米黄_large.webp", "/gani-products/gani_050_香格娜米黄.webp"],
  },
  "50": {
    title: "非洲米黄",
    subtitle: "Safari Beige",
    heroImg: "/gani-products/gani_051_非洲米黄_large.webp",
    color: "米色系",
    gallery: ["/gani-products/gani_051_非洲米黄_large.webp", "/gani-products/gani_051_非洲米黄.webp"],
  },
  "51": {
    title: "新矿莎安娜",
    subtitle: "Premium Botticino",
    heroImg: "/gani-products/gani_052_新矿莎安娜_large.webp",
    color: "米色系",
    gallery: ["/gani-products/gani_052_新矿莎安娜_large.webp", "/gani-products/gani_052_新矿莎安娜.webp"],
  },
  "52": {
    title: "塞阿拉米黄",
    subtitle: "Taj Mahal Quartzite",
    heroImg: "/gani-products/gani_053_塞阿拉米黄_large.webp",
    color: "米色系",
    gallery: ["/gani-products/gani_053_塞阿拉米黄_large.webp", "/gani-products/gani_053_塞阿拉米黄.webp"],
  },
  "53": {
    title: "纳沃纳黄洞",
    subtitle: "Navona Travertine Classic",
    heroImg: "/gani-products/gani_054_纳沃纳黄洞_large.webp",
    color: "米色系",
    gallery: ["/gani-products/gani_054_纳沃纳黄洞_large.webp", "/gani-products/gani_054_纳沃纳黄洞.webp"],
  },
  "54": {
    title: "纳沃纳白洞",
    subtitle: "Navona Travertine Gardenia",
    heroImg: "/gani-products/gani_055_纳沃纳白洞_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_055_纳沃纳白洞_large.webp", "/gani-products/gani_055_纳沃纳白洞.webp"],
  },
  "55": {
    title: "钢琴灰",
    subtitle: "Teak Wood Cream",
    heroImg: "/gani-products/gani_056_钢琴灰_large.webp",
    color: "灰色系",
    gallery: ["/gani-products/gani_056_钢琴灰_large.webp", "/gani-products/gani_056_钢琴灰.webp"],
  },
  "56": {
    title: "芬迪灰",
    subtitle: "Fendi Grey",
    heroImg: "/gani-products/gani_057_芬迪灰_large.webp",
    color: "灰色系",
    gallery: ["/gani-products/gani_057_芬迪灰_large.webp", "/gani-products/gani_057_芬迪灰.webp"],
  },
  "57": {
    title: "意大利云灰",
    subtitle: "Bardiglio Bluette",
    heroImg: "/gani-products/gani_058_意大利云灰_large.webp",
    color: "灰色系",
    gallery: ["/gani-products/gani_058_意大利云灰_large.webp", "/gani-products/gani_058_意大利云灰.webp"],
  },
  "58": {
    title: "阿波罗银",
    subtitle: "Claros Grey (light)",
    heroImg: "/gani-products/gani_059_阿波罗银_large.webp",
    color: "灰色系",
    gallery: ["/gani-products/gani_059_阿波罗银_large.webp", "/gani-products/gani_059_阿波罗银.webp"],
  },
  "59": {
    title: "保加利亚灰",
    subtitle: "Pietra Grey",
    heroImg: "/gani-products/gani_060_保加利亚灰_large.webp",
    color: "灰色系",
    gallery: ["/gani-products/gani_060_保加利亚灰_large.webp", "/gani-products/gani_060_保加利亚灰.webp"],
  },
  "60": {
    title: "卡斯特",
    subtitle: "Soveraia Grey",
    heroImg: "/gani-products/gani_061_卡斯特_large.webp",
    color: "灰色系",
    gallery: ["/gani-products/gani_061_卡斯特_large.webp", "/gani-products/gani_061_卡斯特.webp"],
  },
  "61": {
    title: "秦川沃野",
    subtitle: "Louis Grey",
    heroImg: "/gani-products/gani_062_秦川沃野_large.webp",
    color: "灰色系",
    gallery: ["/gani-products/gani_062_秦川沃野_large.webp", "/gani-products/gani_062_秦川沃野.webp"],
  },
  "62": {
    title: "星际蓝",
    subtitle: "Emperador Grey",
    heroImg: "/gani-products/gani_063_星际蓝_large.webp",
    color: "灰色系",
    gallery: ["/gani-products/gani_063_星际蓝_large.webp", "/gani-products/gani_063_星际蓝.webp"],
  },
  "63": {
    title: "伏旭",
    subtitle: "Grigio Soverala",
    heroImg: "/gani-products/gani_064_伏旭_large.webp",
    color: "灰色系",
    gallery: ["/gani-products/gani_064_伏旭_large.webp", "/gani-products/gani_064_伏旭.webp"],
  },
  "64": {
    title: "奥斯汀",
    subtitle: "Starry Sky",
    heroImg: "/gani-products/gani_065_奥斯汀_large.webp",
    color: "灰色系",
    gallery: ["/gani-products/gani_065_奥斯汀_large.webp", "/gani-products/gani_065_奥斯汀.webp"],
  },
  "65": {
    title: "巴洛特灰",
    subtitle: "Ballot Grey",
    heroImg: "/gani-products/gani_066_巴洛特灰_large.webp",
    color: "灰色系",
    gallery: ["/gani-products/gani_066_巴洛特灰_large.webp", "/gani-products/gani_066_巴洛特灰.webp"],
  },
  "66": {
    title: "贝纳灰",
    subtitle: "Savoy Grey",
    heroImg: "/gani-products/gani_067_贝纳灰_large.webp",
    color: "灰色系",
    gallery: ["/gani-products/gani_067_贝纳灰_large.webp", "/gani-products/gani_067_贝纳灰.webp"],
  },
  "67": {
    title: "亚马逊蓝",
    subtitle: "Amazon Blue",
    heroImg: "/gani-products/gani_068_亚马逊蓝_large.webp",
    color: "蓝色系",
    gallery: ["/gani-products/gani_068_亚马逊蓝_large.webp", "/gani-products/gani_068_亚马逊蓝.webp"],
  },
  "68": {
    title: "云朵灰",
    subtitle: "Tundra Grey",
    heroImg: "/gani-products/gani_069_云朵灰_large.webp",
    color: "灰色系",
    gallery: ["/gani-products/gani_069_云朵灰_large.webp", "/gani-products/gani_069_云朵灰.webp"],
  },
  "69": {
    title: "欧迪芬蓝",
    subtitle: "Earth Grey",
    heroImg: "/gani-products/gani_070_欧迪芬蓝_large.webp",
    color: "灰色系",
    gallery: ["/gani-products/gani_070_欧迪芬蓝_large.webp", "/gani-products/gani_070_欧迪芬蓝.webp"],
  },
  "70": {
    title: "鱼肚灰",
    subtitle: "Cenere Di Pesce",
    heroImg: "/gani-products/gani_071_鱼肚灰_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_071_鱼肚灰_large.webp", "/gani-products/gani_071_鱼肚灰.webp"],
  },
  "71": {
    title: "希腊灰",
    subtitle: "Assinis Grey",
    heroImg: "/gani-products/gani_072_希腊灰_large.webp",
    color: "灰色系",
    gallery: ["/gani-products/gani_072_希腊灰_large.webp", "/gani-products/gani_072_希腊灰.webp"],
  },
  "72": {
    title: "爱马仕灰",
    subtitle: "Pearl Grey",
    heroImg: "/gani-products/gani_073_爱马仕灰_large.webp",
    color: "灰色系",
    gallery: ["/gani-products/gani_073_爱马仕灰_large.webp", "/gani-products/gani_073_爱马仕灰.webp"],
  },
  "73": {
    title: "普佩斯米灰",
    subtitle: "Pulpis Grey",
    heroImg: "/gani-products/gani_074_普佩斯米灰_large.webp",
    color: "灰色系",
    gallery: ["/gani-products/gani_074_普佩斯米灰_large.webp", "/gani-products/gani_074_普佩斯米灰.webp"],
  },
  "74": {
    title: "云棕灰",
    subtitle: "Nuvola Marrone",
    heroImg: "/gani-products/gani_075_云棕灰_large.webp",
    color: "灰色系",
    gallery: ["/gani-products/gani_075_云棕灰_large.webp", "/gani-products/gani_075_云棕灰.webp"],
  },
  "75": {
    title: "云朵拉灰",
    subtitle: "New Castle Grey",
    heroImg: "/gani-products/gani_076_云朵拉灰_large.webp",
    color: "灰色系",
    gallery: ["/gani-products/gani_076_云朵拉灰_large.webp", "/gani-products/gani_076_云朵拉灰.webp"],
  },
  "76": {
    title: "幻彩白麻",
    subtitle: "Kashmir Granite",
    heroImg: "/gani-products/gani_077_幻彩白麻_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_077_幻彩白麻_large.webp", "/gani-products/gani_077_幻彩白麻.webp"],
  },
  "77": {
    title: "卡拉卡塔黑",
    subtitle: "Calacatta Black",
    heroImg: "/gani-products/gani_078_卡拉卡塔黑_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_078_卡拉卡塔黑_large.webp", "/gani-products/gani_078_卡拉卡塔黑.webp"],
  },
  "78": {
    title: "塞浦路斯灰",
    subtitle: "Cyprus Grey",
    heroImg: "/gani-products/gani_079_塞浦路斯灰_large.webp",
    color: "灰色系",
    gallery: ["/gani-products/gani_079_塞浦路斯灰_large.webp", "/gani-products/gani_079_塞浦路斯灰.webp"],
  },
  "79": {
    title: "罗马假日",
    subtitle: "Jas Tuff",
    heroImg: "/gani-products/gani_080_罗马假日_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_080_罗马假日_large.webp", "/gani-products/gani_080_罗马假日.webp"],
  },
  "80": {
    title: "英格兰灰",
    subtitle: "Maui Grey",
    heroImg: "/gani-products/gani_081_英格兰灰_large.webp",
    color: "灰色系",
    gallery: ["/gani-products/gani_081_英格兰灰_large.webp", "/gani-products/gani_081_英格兰灰.webp"],
  },
  "81": {
    title: "诺曼底灰",
    subtitle: "Atlantic Grey",
    heroImg: "/gani-products/gani_082_诺曼底灰_large.webp",
    color: "灰色系",
    gallery: ["/gani-products/gani_082_诺曼底灰_large.webp", "/gani-products/gani_082_诺曼底灰.webp"],
  },
  "82": {
    title: "蓝色多瑙河",
    subtitle: "Azul Sodalite",
    heroImg: "/gani-products/gani_083_蓝色多瑙河_large.webp",
    color: "蓝色系",
    gallery: ["/gani-products/gani_083_蓝色多瑙河_large.webp", "/gani-products/gani_083_蓝色多瑙河.webp"],
  },
  "83": {
    title: "皇家蓝",
    subtitle: "Azul Macaubas",
    heroImg: "/gani-products/gani_084_皇家蓝_large.webp",
    color: "蓝色系",
    gallery: ["/gani-products/gani_084_皇家蓝_large.webp", "/gani-products/gani_084_皇家蓝.webp"],
  },
  "84": {
    title: "蓝贝露",
    subtitle: "Palissandro Blue",
    heroImg: "/gani-products/gani_085_蓝贝露_large.webp",
    color: "蓝色系",
    gallery: ["/gani-products/gani_085_蓝贝露_large.webp", "/gani-products/gani_085_蓝贝露.webp"],
  },
  "85": {
    title: "碧海伽蓝",
    subtitle: "Locke Blue Grey",
    heroImg: "/gani-products/gani_086_碧海伽蓝_large.webp",
    color: "蓝色系",
    gallery: ["/gani-products/gani_086_碧海伽蓝_large.webp", "/gani-products/gani_086_碧海伽蓝.webp"],
  },
  "86": {
    title: "听雨",
    subtitle: "Nero Picasso",
    heroImg: "/gani-products/gani_087_听雨_large.webp",
    color: "黑色系",
    gallery: ["/gani-products/gani_087_听雨_large.webp", "/gani-products/gani_087_听雨.webp"],
  },
  "87": {
    title: "鎏金岁月",
    subtitle: "Golden Midnight",
    heroImg: "/gani-products/gani_088_鎏金岁月_large.webp",
    color: "金色系",
    gallery: ["/gani-products/gani_088_鎏金岁月_large.webp", "/gani-products/gani_088_鎏金岁月.webp"],
  },
  "88": {
    title: "新皇室灰",
    subtitle: "New Silver Fantasy",
    heroImg: "/gani-products/gani_089_新皇室灰_large.webp",
    color: "灰色系",
    gallery: ["/gani-products/gani_089_新皇室灰_large.webp", "/gani-products/gani_089_新皇室灰.webp"],
  },
  "89": {
    title: "黑白根",
    subtitle: "Nero Marquina",
    heroImg: "/gani-products/gani_090_黑白根_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_090_黑白根_large.webp", "/gani-products/gani_090_黑白根.webp"],
  },
  "90": {
    title: "劳伦斯金",
    subtitle: "Laurent Black",
    heroImg: "/gani-products/gani_091_劳伦斯金_large.webp",
    color: "黑色系",
    gallery: ["/gani-products/gani_091_劳伦斯金_large.webp", "/gani-products/gani_091_劳伦斯金.webp"],
  },
  "91": {
    title: "石榴红宝",
    subtitle: "Rose Notte Lumos",
    heroImg: "/gani-products/gani_092_石榴红宝_large.webp",
    color: "红色系",
    gallery: ["/gani-products/gani_092_石榴红宝_large.webp", "/gani-products/gani_092_石榴红宝.webp"],
  },
  "92": {
    title: "夏荷",
    subtitle: "Quartizite Avocado",
    heroImg: "/gani-products/gani_093_夏荷_large.webp",
    color: "绿色系",
    gallery: ["/gani-products/gani_093_夏荷_large.webp", "/gani-products/gani_093_夏荷.webp"],
  },
  "93": {
    title: "皇家绿",
    subtitle: "Royal Green",
    heroImg: "/gani-products/gani_094_皇家绿_large.webp",
    color: "绿色系",
    gallery: ["/gani-products/gani_094_皇家绿_large.webp", "/gani-products/gani_094_皇家绿.webp"],
  },
  "94": {
    title: "四季绿洲",
    subtitle: "Four Seasons",
    heroImg: "/gani-products/gani_095_四季绿洲_large.webp",
    color: "绿色系",
    gallery: ["/gani-products/gani_095_四季绿洲_large.webp", "/gani-products/gani_095_四季绿洲.webp"],
  },
  "95": {
    title: "亚马逊绿",
    subtitle: "Amazon Green",
    heroImg: "/gani-products/gani_096_亚马逊绿_large.webp",
    color: "绿色系",
    gallery: ["/gani-products/gani_096_亚马逊绿_large.webp", "/gani-products/gani_096_亚马逊绿.webp"],
  },
  "96": {
    title: "青山远黛",
    subtitle: "Calacatta Mint",
    heroImg: "/gani-products/gani_097_青山远黛_large.webp",
    color: "绿色系",
    gallery: ["/gani-products/gani_097_青山远黛_large.webp", "/gani-products/gani_097_青山远黛.webp"],
  },
  "97": {
    title: "绿野仙踪",
    subtitle: "Verde Lapponia",
    heroImg: "/gani-products/gani_098_绿野仙踪_large.webp",
    color: "绿色系",
    gallery: ["/gani-products/gani_098_绿野仙踪_large.webp", "/gani-products/gani_098_绿野仙踪.webp"],
  },
  "98": {
    title: "青松耸翠",
    subtitle: "Verde Calacatta",
    heroImg: "/gani-products/gani_099_青松耸翠_large.webp",
    color: "绿色系",
    gallery: ["/gani-products/gani_099_青松耸翠_large.webp", "/gani-products/gani_099_青松耸翠.webp"],
  },
  "99": {
    title: "卡慕棕",
    subtitle: "Camouflage",
    heroImg: "/gani-products/gani_100_卡慕棕_large.webp",
    color: "棕色系",
    gallery: ["/gani-products/gani_100_卡慕棕_large.webp", "/gani-products/gani_100_卡慕棕.webp"],
  },
  "100": {
    title: "雅典木纹",
    subtitle: "Twilight Ashwood",
    heroImg: "/gani-products/gani_101_雅典木纹_large.webp",
    color: "棕色系",
    gallery: ["/gani-products/gani_101_雅典木纹_large.webp", "/gani-products/gani_101_雅典木纹.webp"],
  },
  "101": {
    title: "阿玛尼棕",
    subtitle: "Amani Brown",
    heroImg: "/gani-products/gani_102_阿玛尼棕_large.webp",
    color: "棕色系",
    gallery: ["/gani-products/gani_102_阿玛尼棕_large.webp", "/gani-products/gani_102_阿玛尼棕.webp"],
  },
  "102": {
    title: "四季粉",
    subtitle: "Four Seasons Rosa",
    heroImg: "/gani-products/gani_103_四季粉_large.webp",
    color: "红色系",
    gallery: ["/gani-products/gani_103_四季粉_large.webp", "/gani-products/gani_103_四季粉.webp"],
  },
  "103": {
    title: "柿秋",
    subtitle: "Breche Fantastique",
    heroImg: "/gani-products/gani_104_柿秋_large.webp",
    color: "棕色系",
    gallery: ["/gani-products/gani_104_柿秋_large.webp", "/gani-products/gani_104_柿秋.webp"],
  },
  "104": {
    title: "西施红",
    subtitle: "Rosa Zarci",
    heroImg: "/gani-products/gani_105_西施红_large.webp",
    color: "红色系",
    gallery: ["/gani-products/gani_105_西施红_large.webp", "/gani-products/gani_105_西施红.webp"],
  },
  "105": {
    title: "锡耶纳黄",
    subtitle: "Giallo Siena",
    heroImg: "/gani-products/gani_106_锡耶纳黄_large.webp",
    color: "金色系",
    gallery: ["/gani-products/gani_106_锡耶纳黄_large.webp", "/gani-products/gani_106_锡耶纳黄.webp"],
  },
  "106": {
    title: "序知",
    subtitle: "Petal Line",
    heroImg: "/gani-products/gani_107_序知_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_107_序知_large.webp", "/gani-products/gani_107_序知.webp"],
  },
  "107": {
    title: "点序",
    subtitle: "Dot Rhythm",
    heroImg: "/gani-products/gani_108_点序_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_108_点序_large.webp", "/gani-products/gani_108_点序.webp"],
  },
  "108": {
    title: "蓝屿",
    subtitle: "Blue Isle",
    heroImg: "/gani-products/gani_109_蓝屿_large.webp",
    color: "蓝色系",
    gallery: ["/gani-products/gani_109_蓝屿_large.webp", "/gani-products/gani_109_蓝屿.webp"],
  },
  "109": {
    title: "摩咔",
    subtitle: "Ripple",
    heroImg: "/gani-products/gani_110_摩咔_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_110_摩咔_large.webp", "/gani-products/gani_110_摩咔.webp"],
  },
  "110": {
    title: "影棠",
    subtitle: "Shadow Blossom",
    heroImg: "/gani-products/gani_111_影棠_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_111_影棠_large.webp", "/gani-products/gani_111_影棠.webp"],
  },
  "111": {
    title: "观境",
    subtitle: "Vista Scape",
    heroImg: "/gani-products/gani_112_观境_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_112_观境_large.webp", "/gani-products/gani_112_观境.webp"],
  },
  "112": {
    title: "岫石",
    subtitle: "Stone Breath",
    heroImg: "/gani-products/gani_113_岫石_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_113_岫石_large.webp", "/gani-products/gani_113_岫石.webp"],
  },
  "113": {
    title: "橘晖",
    subtitle: "Amber Glow",
    heroImg: "/gani-products/gani_114_橘晖_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_114_橘晖_large.webp", "/gani-products/gani_114_橘晖.webp"],
  },
  "114": {
    title: "银杏",
    subtitle: "Ginkgo",
    heroImg: "/gani-products/gani_115_银杏_large.webp",
    color: "米色系",
    gallery: ["/gani-products/gani_115_银杏_large.webp", "/gani-products/gani_115_银杏.webp"],
  },
  "115": {
    title: "晶彩",
    subtitle: "Crystalight",
    heroImg: "/gani-products/gani_116_晶彩_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_116_晶彩_large.webp", "/gani-products/gani_116_晶彩.webp"],
  },
  "116": {
    title: "衍构",
    subtitle: "Stone Frost",
    heroImg: "/gani-products/gani_117_衍构_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_117_衍构_large.webp", "/gani-products/gani_117_衍构.webp"],
  },
  "117": {
    title: "井构",
    subtitle: "Wellframe",
    heroImg: "/gani-products/gani_118_井构_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_118_井构_large.webp", "/gani-products/gani_118_井构.webp"],
  },
  "118": {
    title: "律格",
    subtitle: "Rhythm Grid",
    heroImg: "/gani-products/gani_119_律格_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_119_律格_large.webp", "/gani-products/gani_119_律格.webp"],
  },
  "119": {
    title: "十葵",
    subtitle: "Frame Arc",
    heroImg: "/gani-products/gani_120_十葵_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_120_十葵_large.webp", "/gani-products/gani_120_十葵.webp"],
  },
  "120": {
    title: "钛谷",
    subtitle: "Titanium",
    heroImg: "/gani-products/gani_121_钛谷_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_121_钛谷_large.webp", "/gani-products/gani_121_钛谷.webp"],
  },
  "121": {
    title: "藤屿",
    subtitle: "Vine Isle",
    heroImg: "/gani-products/gani_122_藤屿_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_122_藤屿_large.webp", "/gani-products/gani_122_藤屿.webp"],
  },
  "122": {
    title: "原点",
    subtitle: "Daybreak",
    heroImg: "/gani-products/gani_123_原点_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_123_原点_large.webp", "/gani-products/gani_123_原点.webp"],
  },
  "123": {
    title: "云筑",
    subtitle: "Whisper Line",
    heroImg: "/gani-products/gani_124_云筑_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_124_云筑_large.webp", "/gani-products/gani_124_云筑.webp"],
  },
  "124": {
    title: "星瓣月拼花",
    subtitle: "",
    heroImg: "/gani-products/gani_125_星瓣月拼花_large.webp",
    color: "水刀拼花",
    gallery: ["/gani-products/gani_125_星瓣月拼花_large.webp", "/gani-products/gani_125_星瓣月拼花.webp"],
  },
  "125": {
    title: "月牙环拼花",
    subtitle: "",
    heroImg: "/gani-products/gani_126_月牙环拼花_large.webp",
    color: "水刀拼花",
    gallery: ["/gani-products/gani_126_月牙环拼花_large.webp", "/gani-products/gani_126_月牙环拼花.webp"],
  },
  "126": {
    title: "白冰玉",
    subtitle: "",
    heroImg: "/gani-products/gani_127_白冰玉_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_127_白冰玉_large.webp", "/gani-products/gani_127_白冰玉.webp"],
  },
  "127": {
    title: "温德姆深灰",
    subtitle: "",
    heroImg: "/gani-products/gani_128_温德姆深灰_large.webp",
    color: "灰色系",
    gallery: ["/gani-products/gani_128_温德姆深灰_large.webp", "/gani-products/gani_128_温德姆深灰.webp"],
  },
  "128": {
    title: "成都木化石",
    subtitle: "",
    heroImg: "/gani-products/gani_129_成都木化石_large.webp",
    color: "棕色系",
    gallery: ["/gani-products/gani_129_成都木化石_large.webp", "/gani-products/gani_129_成都木化石.webp"],
  },
  "129": {
    title: "东方白",
    subtitle: "D9182824BM",
    heroImg: "/gani-products/gani_130_东方白_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_130_东方白_large.webp", "/gani-products/gani_130_东方白.webp"],
  },
  "130": {
    title: "天府蓝水晶",
    subtitle: "工程定制产品",
    heroImg: "/gani-products/gani_131_天府蓝水晶_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_131_天府蓝水晶_large.webp", "/gani-products/gani_131_天府蓝水晶.webp"],
  },
  "131": {
    title: "米白洞石",
    subtitle: "工程定制产品",
    heroImg: "/gani-products/gani_132_米白洞石_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_132_米白洞石_large.webp", "/gani-products/gani_132_米白洞石.webp"],
  },
  "132": {
    title: "冰玉木纹",
    subtitle: "工程定制产品",
    heroImg: "/gani-products/gani_133_冰玉木纹_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_133_冰玉木纹_large.webp", "/gani-products/gani_133_冰玉木纹.webp"],
  },
  "133": {
    title: "白玉",
    subtitle: "工程定制产品",
    heroImg: "/gani-products/gani_134_白玉_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_134_白玉_large.webp", "/gani-products/gani_134_白玉.webp"],
  },
  "134": {
    title: "云映星城",
    subtitle: "工程定制产品",
    heroImg: "/gani-products/gani_135_云映星城_large.webp",
    color: "灰色系",
    gallery: ["/gani-products/gani_135_云映星城_large.webp", "/gani-products/gani_135_云映星城.webp"],
  },
  "135": {
    title: "雪照锦宸拼花",
    subtitle: "工程定制产品",
    heroImg: "/gani-products/gani_136_雪照锦宸拼花_large.webp",
    color: "水刀拼花",
    gallery: ["/gani-products/gani_136_雪照锦宸拼花_large.webp", "/gani-products/gani_136_雪照锦宸拼花.webp"],
  },
  "136": {
    title: "雪照锦宸",
    subtitle: "工程定制产品",
    heroImg: "/gani-products/gani_137_雪照锦宸_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_137_雪照锦宸_large.webp", "/gani-products/gani_137_雪照锦宸.webp"],
  },
  "137": {
    title: "白金沙线灰拼花",
    subtitle: "工程定制产品",
    heroImg: "/gani-products/gani_138_白金沙线灰拼花_large.webp",
    color: "水刀拼花",
    gallery: ["/gani-products/gani_138_白金沙线灰拼花_large.webp", "/gani-products/gani_138_白金沙线灰拼花.webp"],
  },
  "138": {
    title: "汉妮玉臻果",
    subtitle: "工程定制产品",
    heroImg: "/gani-products/gani_139_汉妮玉臻果_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_139_汉妮玉臻果_large.webp", "/gani-products/gani_139_汉妮玉臻果.webp"],
  },
  "139": {
    title: "白金沙拼花",
    subtitle: "工程定制产品",
    heroImg: "/gani-products/gani_140_白金沙拼花_large.webp",
    color: "水刀拼花",
    gallery: ["/gani-products/gani_140_白金沙拼花_large.webp", "/gani-products/gani_140_白金沙拼花.webp"],
  },
  "140": {
    title: "定制米白洞石",
    subtitle: "工程定制产品",
    heroImg: "/gani-products/gani_141_定制米白洞石_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_141_定制米白洞石_large.webp", "/gani-products/gani_141_定制米白洞石.webp"],
  },
  "141": {
    title: "直纹白金沙",
    subtitle: "工程定制产品",
    heroImg: "/gani-products/gani_142_直纹白金沙_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_142_直纹白金沙_large.webp", "/gani-products/gani_142_直纹白金沙.webp"],
  },
  "142": {
    title: "苏州招商永旺拼花",
    subtitle: "工程定制产品",
    heroImg: "/gani-products/gani_143_苏州招商永旺拼花_large.webp",
    color: "水刀拼花",
    gallery: ["/gani-products/gani_143_苏州招商永旺拼花_large.webp", "/gani-products/gani_143_苏州招商永旺拼花.webp"],
  },
  "143": {
    title: "苏州道壹号木纹",
    subtitle: "工程定制产品",
    heroImg: "/gani-products/gani_144_苏州道壹号木纹_large.webp",
    color: "棕色系",
    gallery: ["/gani-products/gani_144_苏州道壹号木纹_large.webp", "/gani-products/gani_144_苏州道壹号木纹.webp"],
  },
  "144": {
    title: "凝脂玉",
    subtitle: "工程定制产品",
    heroImg: "/gani-products/gani_145_凝脂玉_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_145_凝脂玉_large.webp", "/gani-products/gani_145_凝脂玉.webp"],
  },
  "145": {
    title: "仿古砖",
    subtitle: "工程定制产品",
    heroImg: "/gani-products/gani_146_仿古砖_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_146_仿古砖_large.webp", "/gani-products/gani_146_仿古砖.webp"],
  },
  "146": {
    title: "阿布扎比白",
    subtitle: "工程定制产品",
    heroImg: "/gani-products/gani_147_阿布扎比白_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_147_阿布扎比白_large.webp", "/gani-products/gani_147_阿布扎比白.webp"],
  },
  "147": {
    title: "中旅白金沙拼花",
    subtitle: "工程定制产品",
    heroImg: "/gani-products/gani_148_中旅白金沙拼花_large.webp",
    color: "水刀拼花",
    gallery: ["/gani-products/gani_148_中旅白金沙拼花_large.webp", "/gani-products/gani_148_中旅白金沙拼花.webp"],
  },
  "148": {
    title: "大花白",
    subtitle: "工程定制产品",
    heroImg: "/gani-products/gani_149_大花白_large.webp",
    color: "白色系",
    gallery: ["/gani-products/gani_149_大花白_large.webp", "/gani-products/gani_149_大花白.webp"],
  }
};

export default function CollectionDetail() {
  const { lang, t } = useLang();
  const navigate = useNavigate();
  const { id } = useParams<{
    id: string;
  }>();

  const data = (id && productData[id]) ? productData[id] : productData["0"];
  const colorKey = `collections_color_${data.color}`;
  const englishTitle = data.subtitle && !data.subtitle.includes("工程定制产品")
    ? data.subtitle
    : t("collections_custom_stone");
  const displayTitle = lang === "en" ? englishTitle : data.title;
  const displayColor = t(colorKey);
  const intro = [t("collection_detail_description")];
  const productUrl = `/collections/product/${id || "0"}`;
  const inquiryProduct = {
    id: id || "0",
    name: displayTitle,
    code: `DS-${id || "0"}`,
    category: displayColor,
    thumbnail: data.heroImg,
    url: typeof window === "undefined" ? productUrl : `${window.location.origin}${productUrl}`,
  };

  useEffect(() => {
    if (!id || !productData[id]) return;
    setCurrentInquiryProduct({
      id,
      name: displayTitle,
      code: `DS-${id}`,
      category: displayColor,
      thumbnail: data.heroImg,
      url: `${window.location.origin}/collections/product/${id}`,
    });
    return () => setCurrentInquiryProduct(null);
  }, [id, displayTitle, displayColor, data.heroImg]);

  function requestQuote() {
    addInquiryProduct(inquiryProduct);
    trackConversion("product_inquiry_add", { product_id: id, source: "collection_detail" });
    navigate("/contact");
  }

  if (!id || !productData[id]) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-black text-[#111] mb-4">{t("collection_detail_not_found")}</h1>
          <Link to="/collections" className="text-[#111] font-bold tracking-[0.06em]">← {t("collection_detail_back")}</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="relative h-[55vh] min-h-[400px] bg-[#e5e5e5] overflow-hidden">
        <img src={optimizedImage(data.heroImg)} alt={`${displayTitle} ${t("collection_detail_gallery")}`} className="w-full h-full object-cover opacity-80" />
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 flex items-center justify-center text-center px-6">
          <div>
            <span className="text-white/70 text-[11px] font-bold tracking-[0.18em] uppercase">{data.subtitle}</span>
            <h1 className="text-white text-[clamp(1.8rem,4vw,3rem)] font-black tracking-[0.02em] mt-3 mb-3">
              {displayTitle}
            </h1>
            <span className="inline-block text-white/50 text-[12px] tracking-[0.08em] border border-white/30 px-4 py-1.5">
              {displayColor}
            </span>
            <div className="mt-4">
              <Link to="/collections" className="inline-block text-white/50 text-[12px] tracking-[0.08em] hover:text-white transition-colors">
                ← {t("collection_detail_back")}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 文案 */}
      <section className="max-w-[920px] mx-auto px-6 py-20">
        <div className="space-y-6">
          {intro.map((p, i) => (
            <p key={i} className="text-[#111]/75 text-[16px] leading-[1.9]">
              {p}
            </p>
          ))}
        </div>
      </section>

      {/* 产品图集 */}
      <section className="max-w-[1280px] mx-auto px-6 pb-20">
        <div className="text-center mb-14">
          <span className="text-[#111] text-[11px] font-bold tracking-[0.18em] uppercase">Gallery</span>
          <h2 className="text-[#111] text-[1.5rem] font-black tracking-[0.03em] mt-2">{t("collection_detail_gallery")}</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {data.gallery.map((src, i) => (
            <div key={i} className="overflow-hidden img-hover cursor-pointer">
              <img src={optimizedImage(src)} alt={`${displayTitle} ${t("collection_detail_gallery")} ${i + 1}`} className="w-full aspect-[4/3] object-cover" />
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#f8f8f8] py-20 px-6 border-t border-black/8">
        <div className="max-w-[820px] mx-auto text-center">
          <h2 className="text-[#111] text-[1.5rem] font-black tracking-[0.03em] mb-4">{t("collection_detail_interested")}</h2>
          <p className="text-[#111]/50 text-[14px] mb-8">{t("collection_detail_cta_subtitle")}</p>
          <button type="button" onClick={requestQuote} className="inline-flex min-h-[48px] items-center justify-center px-10 bg-[#e60012] text-white text-[13px] font-bold hover:bg-[#e60012]">
            {lang === "zh" ? `询价：${displayTitle}` : `Request a Quote for ${displayTitle}`}
          </button>
        </div>
      </section>
    </div>
  );
}
