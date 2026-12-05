import { describe, expect, it } from "vitest";
import { CITY_NOTICE_COOKIE } from "@/constants/cities";
import { AREA_COOKIE } from "@/constants/site";
import { anonCacheHeaders, isCacheablePage, visitorVariant } from "./anon-cache";

const jar = (c: Record<string, string>) => (n: string) => c[n];

describe("isCacheablePage", () => {
  it("缓存公开页面", () => {
    for (const p of ["/", "/provider/abc", "/ask", "/ask/123", "/season/freeze", "/privacy", "/terms"]) expect(isCacheablePage(p)).toBe(true);
  });
  it("不缓存要登录、要提交或个人的页面", () => {
    for (const p of ["/ask/new", "/recommend", "/login", "/me", "/merchant", "/merchant/register", "/admin", "/api/favorites", "/season/freeze/poster.png", "/provider/a/b"])
      expect(isCacheablePage(p)).toBe(false);
  });
});

describe("visitorVariant", () => {
  it("cookie 名字和 lib/location.ts 读的一致", () => {
    expect(AREA_COOKIE).toBe("lrb_area");
    expect(CITY_NOTICE_COOKIE).toBe("lrb_notice_off");
  });
  it("没设 Zip 和设成空的不一样（会不会弹 Zip 框）", () => {
    expect(visitorVariant(jar({}))).toBe("~||");
    expect(visitorVariant(jar({ lrb_zip: "" }))).toBe("||");
  });
  it("Zip、片区、关掉的提示都进 key；提示只有和当前 Zip 一致才算", () => {
    expect(visitorVariant(jar({ lrb_zip: "77494", lrb_area: "Katy" }))).toBe("77494|Katy|");
    expect(visitorVariant(jar({ lrb_zip: "10001", lrb_notice_off: "10001" }))).toBe("10001||1");
    expect(visitorVariant(jar({ lrb_zip: "10001", lrb_notice_off: "60601" }))).toBe("10001||");
  });
});

describe("anonCacheHeaders", () => {
  it("没配 Supabase 就不加缓存头", () => {
    expect(anonCacheHeaders(undefined)).toEqual([]);
  });
  it("只给没有登录 cookie 的请求加，cookie 名按 Supabase 项目 ref", () => {
    const rules = anonCacheHeaders("https://abcd1234.supabase.co");
    expect(rules.map((r) => r.source)).toContain("/provider/:id");
    expect(rules[0].missing.map((m) => m.key)).toEqual(expect.arrayContaining(["sb-abcd1234-auth-token", "sb-abcd1234-auth-token.0"]));
    expect(rules[0].headers[0].key).toBe("Vercel-CDN-Cache-Control");
  });
});
