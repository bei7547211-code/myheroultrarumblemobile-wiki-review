// 广告位配置（2026-12-12 改造）：页头、页尾、侧栏、版块之间、正文里的横幅，由按尺寸的 iframe 横幅换成原生横幅（不走 iframe），
// 位置不变。两侧悬浮位和手机底部粘性位太窄太矮，放不下原生横幅，保留 iframe 横幅。name 与 GitHub Secret 名一一对应，页面上以 data-ad-slot 输出。
// Next 只在构建时内联字面量 process.env.NEXT_PUBLIC_*，所以每个变量必须逐个写出，不能动态拼接键名。
export type AdSlotConfig = { name: string; key: string; kind: "native" | "banner"; width: number; height: number }; // 单个广告位的渲染参数。
export const AD_HOST = "https://bicea.org"; // Adsterra 后台“获取代码”给出的脚本域名（2026-10-27 核对 7 个广告位）。
export const AD_MODE = "official-direct"; // 2026-11-18 用户定：Adsterra 官方代码原样放，不加 sandbox、不拦脚本；deploy-ads/ads-auto 认这个标记免隔离证据（lint R65）。
const SITE_HOST = (() => { try { return new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "").hostname; } catch { return ""; } })(); // 正式域名来自构建时注入的站点地址。
export const adsAllowedHere = () => typeof window !== "undefined" && SITE_HOST !== "" && window.location.hostname === SITE_HOST; // 只在正式域名上加载广告，本地开发、预览、镜像访问都不产生展示。
const slot = (name: string, value: string | undefined, kind: AdSlotConfig["kind"], width = 0, height = 0): AdSlotConfig => { // 非 32 位十六进制的值（缺失、演示值）一律视为未配置，该广告位不渲染。
  const key = (value ?? "").trim();
  return { name, key: /^[a-f0-9]{32}$/.test(key) ? key : "", kind, width, height };
};
export const socialBarKey = (() => { const v = (process.env.NEXT_PUBLIC_AD_SOCIAL_BAR ?? "").trim(); return /^[a-f0-9]{32}$/.test(v) ? v : ""; })(); // Social Bar 试验（2026-11-27 用户定，先在 escape 试）；只接受 32 位十六进制，缺失即不渲染。
export const ads = {
  native: slot("NEXT_PUBLIC_AD_NATIVE_BANNER", process.env.NEXT_PUBLIC_AD_NATIVE_BANNER, "native"), // 原有原生位，不动。
  nativeHeader: slot("NEXT_PUBLIC_AD_NATIVE_HEADER", process.env.NEXT_PUBLIC_AD_NATIVE_HEADER, "native"), // 页头：原 728x90 的位置。
  nativeFooter: slot("NEXT_PUBLIC_AD_NATIVE_FOOTER", process.env.NEXT_PUBLIC_AD_NATIVE_FOOTER, "native"), // 页尾：原 468x60 和手机 300x250 的位置。
  nativeSidebar: slot("NEXT_PUBLIC_AD_NATIVE_SIDEBAR", process.env.NEXT_PUBLIC_AD_NATIVE_SIDEBAR, "native"), // 桌面侧栏：原 300x250 的位置。
  nativeBreak: slot("NEXT_PUBLIC_AD_NATIVE_BREAK", process.env.NEXT_PUBLIC_AD_NATIVE_BREAK, "native"), // 版块之间、首页正文之前：原 728x90 和手机 300x250 的位置。
  nativeInArticle: slot("NEXT_PUBLIC_AD_NATIVE_IN_ARTICLE", process.env.NEXT_PUBLIC_AD_NATIVE_IN_ARTICLE, "native"), // 正文第 2 个二级标题前：原 300x250 的位置。
  sidebar600: slot("NEXT_PUBLIC_AD_SIDEBAR_160X600", process.env.NEXT_PUBLIC_AD_SIDEBAR_160X600, "banner", 160, 600), // 保留 iframe 横幅：仅桌面左侧悬浮位。
  sidebar300: slot("NEXT_PUBLIC_AD_SIDEBAR_160X300", process.env.NEXT_PUBLIC_AD_SIDEBAR_160X300, "banner", 160, 300), // 保留 iframe 横幅：仅桌面右侧悬浮位。
  mobile320: slot("NEXT_PUBLIC_AD_MOBILE_320X50", process.env.NEXT_PUBLIC_AD_MOBILE_320X50, "banner", 320, 50), // 保留 iframe 横幅：仅手机底部粘性位。
};
