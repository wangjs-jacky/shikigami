// Runs for "/" only: Chinese is there, the others under /en/, /ja/, /es/ and /ko/. Whoever reads no Chinese goes to their own, unless
// they chose. A crawler sends no Accept-Language and gets the page at the address it asked for, so every language stays findable.
type Env = { ASSETS: { fetch(request: Request): Promise<Response> } };
export type Lang = "zh" | "en" | "ja" | "es" | "ko";

/** What was picked with the link in the header, or else what the browser likes best of the five. Undefined: it does not say. */
export function wanted(cookie: string | null, accept: string | null): Lang | undefined {
  const chosen = /(?:^|;\s*)lang=(zh|en|ja|es|ko)(?:;|$)/.exec(cookie ?? "")?.[1];
  if (chosen) return chosen as Lang;
  const tags = (accept ?? "").split(",").map((x) => {
    const [tag = "", ...rest] = x.trim().toLowerCase().split(/\s*;\s*/), q = Number(rest.find((r) => r.startsWith("q="))?.slice(2) ?? 1);
    return { tag, q: Number.isFinite(q) ? q : 0 };
  }).filter((x) => x.tag !== "" && x.tag !== "*" && x.q > 0).sort((a, b) => b.q - a.q);
  if (tags.length === 0) return undefined;
  // None of them, such as French: English.
  return (tags.find((x) => /^(?:zh|en|ja|es|ko)(?:-|$)/.test(x.tag))?.tag.slice(0, 2) ?? "en") as Lang;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url), from = request.headers.get("Referer");
    // From a page of this site it was the link to Chinese, also where scripts and cookies are off.
    const here = from !== null && URL.canParse(from) && new URL(from).origin === url.origin;
    const vary = "Accept-Language, Cookie, Referer";
    const lang = url.pathname === "/" && !here ? wanted(request.headers.get("Cookie"), request.headers.get("Accept-Language")) : undefined;
    if (lang !== undefined && lang !== "zh")
      return new Response(null, { status: 302, headers: { Location: `/${lang}/` + url.search, Vary: vary, "Cache-Control": "private, no-store" } });
    const page = await env.ASSETS.fetch(request), out = new Response(page.body, page);
    out.headers.set("Vary", vary);
    return out;
  },
};
