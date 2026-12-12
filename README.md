# MY HERO ULTRA RUMBLE Mobile Wiki（代码审核专用脱敏快照）

- **线上访问网址**：https://www.myheroultrarumblemobile.wiki/
- **用途说明**：本仓库为代码与页面结构审核专用干净副本，已剔除部署工作流、内部文档、站长验证文件及历史提交；所有广告 Key 与统计编号均由构建环境变量注入，仓库内不含任何密钥。

## 重点审核导览

| 模块 | 核心文件路径 | 说明 |
|---|---|---|
| **文章页布局与二跳推荐** | `src/components/article-frame.tsx`<br>`src/lib/recommendations.ts`<br>`src/app/[locale]/[...slug]/page.tsx` | 含 12-04 单变量实验改版（手机目录默认收起、首屏答案下方插 3 篇相关攻略、文末推荐上提） |
| **首页布局与入口** | `src/app/[locale]/HomePageClient.tsx`<br>`src/components/home-modules.tsx` | 首页首屏、攻略列表与分类导航 |
| **广告位结构与渲染** | `src/lib/ads.ts`<br>`src/components/social-bar-ad.tsx`<br>`src/components/ad-break.tsx`<br>`src/components/ads/` | 广告位配置（2026-12-12 改造：页头、页尾、侧栏、版块之间、正文里的横幅由 iframe 型原地换成原生横幅，位置不变；两侧悬浮位和手机底部粘性位保留 iframe 横幅；Social Bar 保留）与前端渲染逻辑 |
| **SEO / 多语言 / Sitemap** | `src/lib/seo.ts`<br>`src/lib/site-config.ts`<br>`src/app/sitemap.ts`<br>`src/locales/` | en / es / fr / ja 四语元数据、结构化数据与站点地图 |
| **文章内容样例** | `content/en/`（及 `es` / `fr` / `ja`） | MDX 攻略正文与 frontmatter |

## 本站近期实测背景（便于对照看代码）
- **现况**：近 7 天谷歌自然搜索点击 2,373 次（站群流量第一），但人均只看 1.24 页、停留约 22 秒，7 天广告收入 $0.39（99%+ 收入来自 Social Bar，7 个固定横幅/原生位几乎 $0）。
- **12-04 单变量试验**：修改 `article-frame.tsx` 与 `recommendations.ts`（手机端收起目录 + 首屏答案下插 3 篇推荐），48 小时后点空率从 7.13% 降至 1.60%，但人均看页（1.24→1.21）、下滑深度（45.6%→41.6%）与停留（22s→18s）反而下降，头号排行榜页跳出率由 39.9% 升至 49.1%。

## 广告位改造（2026-12-12：iframe 横幅原地换成原生横幅）

- **只换类型，不换位置**：页头、页尾、桌面侧栏、版块之间、正文第 2 个二级标题前这五处，原来是按尺寸的 iframe 横幅，现在改成原生横幅（不走 iframe，脚本往容器 div 里写图文）。位置、电脑和手机的显示规则、加载时机都没变。
- **不动的**：第 4 个二级标题前的原生位、桌面两侧 160 宽的悬浮位、手机底部粘性 320×50、Social Bar。
- **需要在广告后台新建 5 个原生横幅位**（每个位置一个，各用自己的密钥），填进构建变量：`NEXT_PUBLIC_AD_NATIVE_HEADER`（页头）、`NEXT_PUBLIC_AD_NATIVE_FOOTER`（页尾）、`NEXT_PUBLIC_AD_NATIVE_SIDEBAR`（桌面侧栏）、`NEXT_PUBLIC_AD_NATIVE_BREAK`（版块之间、首页正文之前）、`NEXT_PUBLIC_AD_NATIVE_IN_ARTICLE`（正文第 2 个二级标题前）。哪个变量没配，那个位就不渲染。
- **不再使用的变量**：`NEXT_PUBLIC_AD_BANNER_728X90`、`NEXT_PUBLIC_AD_BANNER_300X250`、`NEXT_PUBLIC_AD_BANNER_468X60`。
