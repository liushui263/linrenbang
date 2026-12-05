/**
 * 没登录的访客看到的页面，只取决于网址和这三个 cookie（Zip、片区、关掉的“没开通”提示）。
 * 把它们编进网址里一个内部参数，同样的组合就是同一份页面，可以让 Vercel CDN 缓存：
 * 第一次有人打开才在服务器上渲染，之后 5 分钟内的访客（包括所有爬虫）都直接拿缓存，不再花 CPU。
 * 登录用户（页面上有“我的”、我的店）永远不走缓存。
 */
export const VARIANT_PARAM = "_v";
/** 新数据（新推荐、新商家）最多晚 5 分钟出现；过期后第一个访客先拿旧页面，后台重新渲染 */
export const ANON_CDN_CACHE = "public, max-age=300, stale-while-revalidate=600";

/** 可以缓存的公开页面：首页、商家页、求推荐列表和详情、季节提醒、隐私/条款。发帖、推荐、登录、商家后台都不在这里 */
const CACHEABLE_PAGE = /^\/(?:|provider\/[^/]+|ask|ask\/(?!new$)[^/]+|season\/[^/]+|privacy|terms)$/;

export function isCacheablePage(pathname: string) {
  return CACHEABLE_PAGE.test(pathname);
}

/** 和 lib/location.ts 读的 cookie 一一对应：没设 Zip 用 ~，设成空也算“选过” */
export function visitorVariant(get: (name: string) => string | undefined) {
  const zip = get("lrb_zip");
  const area = get("lrb_area") ?? "";
  const noticeOff = zip !== undefined && get("lrb_notice_off") === zip ? "1" : "";
  return `${zip ?? "~"}|${area}|${noticeOff}`;
}
