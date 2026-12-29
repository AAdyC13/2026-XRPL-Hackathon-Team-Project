export type Partner = {
  id: string;
  name: string;
  nameLines: [string, string];
  logoSrc?: string;
  logoText?: string;
  url?: string;
};

/** 合作院校與供應方 — 換 logo / 名稱 / 連結時改這裡即可 */
export const partners: Partner[] = [
  {
    id: "nkust",
    name: "國立高雄科技大學",
    nameLines: ["國立高雄", "科技大學"],
    logoSrc: "/partner-nkust-logo.png",
    url: "https://www.nkust.edu.tw/",
  },
  {
    id: "ncku",
    name: "國立成功大學",
    nameLines: ["國立成功", "大學"],
    logoSrc: "/partner-ncku-logo.png",
    url: "https://www.ncku.edu.tw/",
  },
  {
    id: "nsysu",
    name: "國立中山大學",
    nameLines: ["國立中山", "大學"],
    logoSrc: "/partner-nsysu-logo.png",
    url: "https://www.nsysu.edu.tw/",
  },
  {
    id: "isu",
    name: "義守大學",
    nameLines: ["義守", "大學"],
    logoSrc: "/partner-isu-logo.webp",
    url: "https://www.isu.edu.tw/",
  },
  {
    id: "kmu",
    name: "高雄醫學大學",
    nameLines: ["高雄醫學", "大學"],
    logoSrc: "/partner-kmu-logo.png",
    url: "https://www.kmu.edu.tw/",
  },
  {
    id: "lab",
    name: "簽約實驗室供應方",
    nameLines: ["簽約實驗室", "供應方"],
    logoText: "LAB+",
  },
];

export const PARTNER_NAV_DELAY_MS = 120;
