import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { SiteHeader, SiteFooter } from "@/components/site-shell";
import Lightbox from "@/components/lightbox";
import Analytics from "@/components/analytics"; // GA 与 Clarity 跟踪代码（仅正式构建输出）。
import AdSlot from "@/components/ad-slot";
import DismissibleAd from "@/components/dismissible-ad";
import SocialBarAd from "@/components/social-bar-ad"; // Adsterra Social Bar（官方代码原样，仅配置了 key 的站渲染）。 // 侧栏与底部粘性广告带关闭按钮。
import { ads } from "@/lib/ads";
import AdsenseScript from "@/components/adsense-script"; // AdSense 只在正式模式且运行来源精确匹配时加载。
import { normalizeAdsenseClient } from "@/lib/adsense-config.mjs"; // 与构建生成 ads.txt 共用发布商编号规则。
import type { Metadata } from "next";
import { previewMode, siteUrl } from "@/lib/seo";
import { site } from "@/lib/site-config"; // 站点品牌与日期统一从同一配置读取。
export const viewport = { themeColor: site.themeColor }; // 手机浏览器地址栏颜色跟随主题。
export const metadata: Metadata = {
  title: { default: site.brand, template: "%s" }, // 各页面已自带完整标题，模板用 "%s" 避免重复站名。
  icons: { // 浏览器标签页、苹果主屏与 PWA 各自使用对应尺寸的正式图标文件。
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" }, // 保留矢量图标，供支持的浏览器优先使用。
      { url: "/favicon.ico", sizes: "any" }, // 兼容旧浏览器的 ico 图标。
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" }, // 标签页小尺寸。
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" }, // 标签页标准尺寸。
    ],
    apple: "/apple-touch-icon.png", // iOS 添加到主屏时的图标。
  },
  robots: previewMode ? {index:false,follow:false} : {index:true,follow:true},
};
// 组织结构化数据：没有正式域名时无法生成绝对网址，因此只在 siteUrl 存在时输出。
const organizationLd = siteUrl ? {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: site.brand,
  url: siteUrl,
  logo: siteUrl + "/android-chrome-512x512.png", // PWA 512 图标同时作为组织标志。
  image: siteUrl + "/images/hero.webp",
} : null;
const adsenseClient = normalizeAdsenseClient(process.env.NEXT_PUBLIC_GOOGLE_ADSENSE_ID); // 无效或缺失配置会保持关闭。
const themeInit = "try{if(localStorage.getItem('theme')==='light'){var d=document.documentElement;d.classList.remove('dark');d.classList.add('light')}}catch(e){}"; // 首次绘制前应用读者保存的主题，默认暗色。
export function generateStaticParams() { return routing.locales.map(locale => ({locale})); }
export default async function LocaleLayout({children,params}:{children:React.ReactNode;params:Promise<{locale:string}>}) {
  const {locale}=await params;
  if (!hasLocale(routing.locales,locale)) notFound();
  setRequestLocale(locale);
  const messages=await getMessages();
  return <html lang={locale} className="dark" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeInit }} /></head><body><Analytics/><AdsenseScript client={adsenseClient} origin={siteUrl ?? ""} enabled={!previewMode && Boolean(adsenseClient)} />{organizationLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationLd) }} />}<NextIntlClientProvider messages={messages}><SiteHeader/><AdSlot ad={ads.nativeHeader} className="ad-slot-desktop"/><DismissibleAd ad={ads.sidebar600} className="ad-rail ad-rail-left"/><DismissibleAd ad={ads.sidebar300} className="ad-rail ad-rail-right"/><main id="main">{children}</main><AdSlot ad={ads.nativeFooter} className="ad-slot-desktop"/><AdSlot ad={ads.nativeFooter} className="ad-slot-mobile"/><SiteFooter/><DismissibleAd ad={ads.mobile320} className="ad-sticky"/><Lightbox/><SocialBarAd/></NextIntlClientProvider></body></html>;
}
