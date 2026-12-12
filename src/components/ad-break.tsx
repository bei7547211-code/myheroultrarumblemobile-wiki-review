"use client"; // 正文内广告要等文章渲染后才能定位。
import { useEffect, useState } from "react"; // 记录插入到正文里的广告容器。
import { createPortal } from "react-dom"; // 把广告放进 MDX 正文，不改文章内容。
import AdSlot from "./ad-slot"; // 广告加载和沙箱都由 AdSlot 负责。
import { ads, type AdSlotConfig } from "@/lib/ads";

export function AdBreak() { // 版块之间的广告：原生横幅（不走 iframe），电脑和手机各一个位，位置不变。
  return <><AdSlot ad={ads.nativeBreak} className="ad-slot-desktop" /><AdSlot ad={ads.nativeBreak} className="ad-slot-mobile" /></>;
}

// 2026-12-12 改造：第 2 个二级标题前的 300x250 iframe 横幅原地换成原生横幅，第 4 个二级标题前的原生位不动。
const IN_ARTICLE_SLOTS: Array<{ index: number; ad: AdSlotConfig }> = [
  { index: 1, ad: ads.nativeInArticle },
  { index: 3, ad: ads.native },
];

export function InArticleAds() { // 正文中段广告（不改文章 MDX 与标题结构）。
  const [slots, setSlots] = useState<Array<{ holder: HTMLElement; ad: AdSlotConfig; key: string }>>([]);
  useEffect(() => {
    const article = document.querySelector("article.prose");
    if (!article) return;
    const rows = [...article.querySelectorAll(":scope > .h2-row")];
    const created: Array<{ holder: HTMLElement; ad: AdSlotConfig; key: string }> = [];
    for (const item of IN_ARTICLE_SLOTS) {
      const row = rows[item.index];
      if (!row || !item.ad.key) continue;
      const holder = document.createElement("div");
      article.insertBefore(holder, row);
      created.push({ holder, ad: item.ad, key: `${item.index}-${item.ad.name}` });
    }
    setSlots(created);
    return () => created.forEach(entry => entry.holder.remove());
  }, []);
  return <>{slots.map(entry => createPortal(<AdSlot ad={entry.ad} className="ad-in-article" />, entry.holder, entry.key))}</>;
}
