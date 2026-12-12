"use client"; // 读取当前语言并复用需要复制按钮的首页模块。
import { useLocale, useMessages } from "next-intl"; // 界面文案仍来自原有locale JSON。
import { localePath } from "@/i18n/routing"; // 站内路径保留当前语言。
import Link from "next/link"; // 首页入口使用真实可发现链接。
import { ArrowRight, Check } from "lucide-react"; // 只保留当前首页实际使用的图标。
import type { Messages, Topic, ExploreModule } from "@/types/messages"; // 继续兼容原有主题与四种模块类型。
import VideoModule from "@/components/video-module"; // 首页视频打开即静音自动播放（2026-11-14 用户定）。
import { site } from "@/lib/site-config"; // 核对日只用于站点概况，不再冒作文章日期。
import AdSlot from "@/components/ad-slot"; // 复用已有广告组件，不改变密钥或隔离策略。
import { ads } from "@/lib/ads"; // 广告身份与配置保持原样。
import SiteSidebar from "@/components/site-sidebar"; // 文章级搜索与分类目录保持原有接口。
import { StartCards, AboutGameSection, ModuleCard, FaqAccordion } from "@/components/home-modules"; // 所有可选模块名称继续被套站技能复用。

export default function HomePageClient() { // 用旧home数据即可渲染，新表格与链接均不强制填写。
  const m = useMessages() as unknown as Messages; // 读取原有完整文案结构。
  const h = m.home; // home.topics/groups/sections等字段保留，不迁移内容。
  const locale = useLocale(); // 获取当前四语路由中的语言。
  const L = (path: string) => localePath(locale, path); // 只给站内路径加语言前缀。
  const topics = h.topics.map((topic: Topic) => ({ ...topic, href: L(topic.href) })).filter((topic: Topic) => topic.article); // 单一文章目录包含所有已发布主题，不再重复轮播同批文章。
  const modules: ExploreModule[] = [...(h.explore?.modules ?? [])].sort((a, b) => a.order - b.order); // 旧数据没有explore时仍正常显示其它内容。
  const counts: Record<string, number> = { guides: topics.length, categories: new Set(topics.map((topic: Topic) => topic.group)).size }; // 统计仍由真实主题数据派生。
  const hero = <section className="hero" data-home-section="hero"><div className="hero-title"><h1>{h.titleFirst} {h.titleSecond}</h1><span className="hero-badge">{h.eyebrow}</span></div><p className="hero-lead">{h.lead}</p><div className="hero-chips">{h.facts.map((fact: { label: string; value: string; count?: string }) => <span className="chip" title={fact.label} key={fact.label}>{fact.count ? (counts[fact.count] ?? fact.value) + " " + fact.label : /^\d[\d.,]*[KkMmBb]?\+?$/.test(fact.value) ? fact.value + " " + fact.label : fact.value}</span>)}</div><p className="hero-updated">{m.ui.lastUpdated} {site.reviewedDate}</p><VideoModule video={{ ...site.communityVideo, ...h.video }} /></section>; // 先确认游戏与Facts，再看Hero内视频；站点核对日不进入文章列表。
  const journey = h.journey && <section className="home-tasks" data-home-section="journey"><StartCards start={h.journey} L={L} /></section>; // 任务路线紧跟Hero，有href可直达，无href保持说明卡。
  const explore = modules.length > 0 && h.explore && <section className="home-explore" data-home-section="explore"><h2 className="home-h2">{h.explore.title}</h2>{h.explore.description && <p className="home-lead">{h.explore.description}</p>}<div className="guide-chips">{modules.map(module => <a className="guide-chip" href={"#module-" + module.order} key={module.order}>{module.name}</a>)}</div><div className="mod-list">{modules.map(module => <ModuleCard key={module.order} module={module} readLabel={m.ui.readFullGuide} copyLabel={h.explore?.copyLabel ?? "Copy"} copiedLabel={h.explore?.copiedLabel ?? "Copied"} L={L} />)}</div></section>; // 答案预览前移到文章目录与长介绍之前，模块锚点数量仍来自实际数据。
  const directory = topics.length > 0 && <section className="guide-directory latest-panel" data-home-section="guides"><h2>{m.shared.allGuidesLabel}</h2><div className="latest-list">{topics.map((topic: Topic) => <Link className="latest-item" href={topic.href} key={topic.id}><span className="latest-meta"><span className="tag">{topic.tag}</span></span><span className="latest-title">{topic.title}</span></Link>)}</div><Link className="btn latest-all" href={L("/guides/")}>{m.shared.allGuidesLabel}</Link></section>; // 保留旧列表类名供套站/验收复用，改成单一中性目录，不伪造热门或发布日期。
  const prose = <section className="prose-stack" data-home-section="prose"><p className="home-lead">{h.intro}</p>{h.sections.map((section: { id: string; title: string; body?: string; items: string[]; ordered: boolean; questions: { question: string; answer: string }[] }) => <div className="tips" id={section.id} key={section.id}><h2>{section.title}</h2>{section.body && <p>{section.body}</p>}{section.questions.map(question => <p key={question.question}><strong>{question.question}</strong>{" "}{question.answer}</p>)}{section.items.length > 0 && <ul>{section.items.map(item => <li key={item}><Check size={16} aria-hidden="true" /><span>{item}</span></li>)}</ul>}</div>)}<div className="notice"><p><strong>{m.shared.betaTitle}</strong>{m.shared.betaNotice}</p></div><p className="prose-links"><Link href={L(h.startHref)}>{h.readBeginner}</Link>{" · "}<Link href={L("/guides/")}>{h.readIndex}</Link></p></section>; // 原有sections问答/清单与正文链接继续工作。
  const cta = <section className="cta-band"><h2 className="home-h2">{m.ui.ctaTitle}</h2><p>{m.ui.ctaLead}</p><div className="cta-actions"><Link className="btn btn-invert" href={L(h.startHref)}>{h.start}<ArrowRight size={16} aria-hidden="true" /></Link><a className="btn" href={m.shared.playUrl} rel="nofollow noopener" target="_blank">{m.shared.play}</a></div></section>; // 原有底部操作与站外游戏入口保留。
  return <div className="page-grid"><div className="home-main">{hero}{journey}<AdSlot ad={ads.nativeBreak} className="ad-slot-mobile" />{explore}<AdSlot ad={ads.native} />{directory}{h.aboutGame && <AboutGameSection about={h.aboutGame} href={L("/guides/")} />}{prose}{h.faq && <FaqAccordion faq={h.faq} />}{cta}</div><SiteSidebar /></div>; // 真实阅读顺序为身份→任务→答案→单目录→原介绍/正文/FAQ，侧栏能力不变。
} // 不读取新的必填字段，也不影响文章或分类路由。
