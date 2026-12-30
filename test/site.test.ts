// The bare address of the website is Chinese. Others are sent to their own language or English, crawlers are not, and a choice stays.
import { expect, test } from "bun:test";
import site, { wanted } from "../site/worker.ts";

const ask = async (path: string, headers: Record<string, string>) => {
  const r = await site.fetch(new Request("https://site.test" + path, { headers, redirect: "manual" }), { ASSETS: { fetch: async () => new Response("page", { headers: { ETag: "x" } }) } });
  return [r.status, r.headers.get("Location"), r.headers.get("Vary") !== null];
};

test("the language a browser asks for", () => {
  const of = (accept: string | null, cookie: string | null = null) => wanted(cookie, accept);
  expect(["zh-CN,zh;q=0.9,en;q=0.8", "zh-TW", "en;q=0.5, zh;q=0.9", "fr,zh;q=0.5"].map((x) => of(x))).toEqual(["zh", "zh", "zh", "zh"]);
  expect(["en-US,en;q=0.9,zh-CN;q=0.8", "fr,en;q=0.9", "fr", "zh;q=0,en"].map((x) => of(x))).toEqual(["en", "en", "en", "en"]);
  expect(["ja,en;q=0.9", "es-MX,es;q=0.9,en;q=0.8", "en;q=0.3,ja-JP", "ko-KR,ko;q=0.9,en-US;q=0.8"].map((x) => of(x))).toEqual(["ja", "es", "ja", "ko"]);
  expect([of(null), of(""), of("*")]).toEqual([undefined, undefined, undefined]);
  expect([of("en-US", "a=1; lang=zh"), of("zh-CN", "lang=en; b=2"), of("en", "lang=ja"), of("en", "lang=xx"), of("en", "slang=zh")]).toEqual(["zh", "en", "ja", "en", "en"]);
});

test("only the bare address moves, and never back from a click", async () => {
  expect(await ask("/", { "Accept-Language": "en-US,en;q=0.9" })).toEqual([302, "/en/", true]);
  expect(await ask("/?utm=x", { "Accept-Language": "ja" })).toEqual([302, "/ja/?utm=x", true]);
  expect(await ask("/", { "Accept-Language": "es-ES" })).toEqual([302, "/es/", true]);
  expect(await ask("/", { "Accept-Language": "ko" })).toEqual([302, "/ko/", true]);
  expect(await ask("/", { "Accept-Language": "zh-CN" })).toEqual([200, null, true]);
  expect(await ask("/", {})).toEqual([200, null, true]); // a crawler
  expect(await ask("/", { "Accept-Language": "en-US", Cookie: "lang=zh" })).toEqual([200, null, true]);
  expect(await ask("/", { "Accept-Language": "zh-CN", Cookie: "lang=en" })).toEqual([302, "/en/", true]);
  expect(await ask("/", { "Accept-Language": "en-US", Referer: "https://site.test/en/" })).toEqual([200, null, true]);
  expect(await ask("/", { "Accept-Language": "en-US", Referer: "https://search.test/" })).toEqual([302, "/en/", true]);
});
