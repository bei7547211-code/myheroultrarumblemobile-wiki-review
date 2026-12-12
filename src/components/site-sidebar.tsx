"use client"; // 侧栏的搜索、分类折叠都需要浏览器交互。
import Link from "next/link"; // 分类和文章都是真实站内链接。
import { useState, type FormEvent } from "react"; // 记录搜索词和展开的分类。
import { usePathname } from "next/navigation"; // 高亮当前文章，并默认展开它所在的分类。
import { useLocale, useMessages } from "next-intl"; // 当前语言和文案。
import { ChevronDown, ChevronRight, Search } from "lucide-react";
import { localePath } from "@/i18n/routing"; // 链接留在当前语言。
import AdSlot from "./ad-slot"; // 侧栏广告。
import { ads } from "@/lib/ads";
import { SEARCH_OPEN_EVENT } from "./site-search"; // 侧栏搜索框用同一个搜索弹层。
import type { Messages, NavGroup } from "@/types/messages";

const CODES_SHOWN = 2; // 侧栏最多展示的兑换码数量。
const plain = (href: string) => href.replace(/^\/(?:en|es|fr|ja)(?=\/|$)/, "").replace(/\/$/, ""); // 比较时去掉语言前缀和结尾斜杠。

export default function SiteSidebar() {
  const m = useMessages() as unknown as Messages;
  const locale = useLocale();
  const pathname = plain(usePathname());
  const L = (path: string) => localePath(locale, path);
  const groups: NavGroup[] = m.nav.groups;
  const activeGroup = groups.findIndex(group => plain(group.href) === pathname || group.links.some(link => plain(link.href) === pathname));
  const [open, setOpen] = useState(activeGroup); // 当前页所在分类默认展开，其余收起。
  const [query, setQuery] = useState("");
  const submit = (event: FormEvent) => { event.preventDefault(); window.dispatchEvent(new CustomEvent(SEARCH_OPEN_EVENT, { detail: query })); };
  const codesModule = m.home.explore?.modules.find(module => module.displayType === "code-cards");
  const codes = (codesModule?.highlights ?? []).filter(item => !/expired/i.test(item.badge ?? "")).slice(0, CODES_SHOWN);
  return <aside className="site-sidebar" aria-label={m.ui.wikiNavigation}>
    <form className="side-card side-search" role="search" onSubmit={submit}><div className="side-search-field"><Search size={16} aria-hidden="true" /><input type="search" aria-label={m.shared.searchLabel} placeholder={m.ui.searchShort} autoComplete="off" value={query} onChange={event => setQuery(event.target.value)} /></div><button type="submit">{m.shared.searchLabel}</button></form>
    <nav className="side-card side-nav" aria-label={m.ui.wikiNavigation}><h2>{m.ui.wikiNavigation}</h2>{groups.map((group, index) => <div className="side-group" data-open={open === index} key={group.href}><button type="button" aria-expanded={open === index} aria-controls={"side-group-" + index} onClick={() => setOpen(open === index ? -1 : index)}><span className="side-letter" aria-hidden="true">{group.label.charAt(0).toUpperCase()}</span><span>{group.label}</span><span className="side-count">({group.links.length})</span><ChevronDown className="chev" size={16} aria-hidden="true" /></button><div className="side-links" id={"side-group-" + index} hidden={open !== index}><Link href={L(group.href)} data-active={plain(group.href) === pathname}>{m.ui.overview}</Link>{group.links.map(link => <Link href={L(link.href)} data-active={plain(link.href) === pathname} aria-current={plain(link.href) === pathname ? "page" : undefined} key={link.href}>{link.label}</Link>)}</div></div>)}</nav>
    {codesModule && codes.length > 0 && <section className="side-card side-codes"><h2>{m.ui.activeCodes}</h2>{codes.map(item => <div className="side-code" key={item.label}><code>{item.label}</code><p>{item.detail}</p></div>)}<Link className="side-more" href={codesModule.href ? L(codesModule.href) : L("/") + "#module-" + codesModule.order}>{m.ui.viewAllCodes}<ChevronRight size={16} aria-hidden="true" /></Link></section>}
    <AdSlot ad={ads.nativeSidebar} className="ad-slot-sidebar" />
  </aside>;
}
