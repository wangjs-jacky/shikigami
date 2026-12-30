// A Slack that is made up: the Web API and Socket Mode, on this computer. It follows Slack's reference, not a real workspace.
import type { Server, ServerWebSocket } from "bun";

export interface Row { ts: string; user?: string; bot_id?: string; text: string; type: "message"; subtype?: string; thread_ts?: string; files?: object[] }
export const TEAM = "T0FAKETEAM", ME = "U0FAKEME01", ANN = "U0FAKEANN1", BOB = "U0FAKEBOB1", BOT = "U0FAKEBOT1", DM = "D0FAKEANN1", DM2 = "D0FAKEBOB1", DM3 = "D0FAKEBOT1", OWN = "D0FAKEOWN1", GENERAL = "C0FAKEGEN1", QA = "G0FAKEQA01";
export const USER_TOKEN = "xoxp-1111111111-fake-user", APP_TOKEN = "xapp-1-A0FAKE-fake-app", BOT_TOKEN = "xoxb-1111111111-fake-bot";
const SCOPES = "identify,im:history,im:read,im:write,users:read,chat:write";
export const WIDE = SCOPES + ",channels:history,channels:read,groups:history,groups:read";

export class FakeSlack {
  rows: Record<string, Row[]> = { [DM]: [], [DM2]: [], [DM3]: [], [OWN]: [], [GENERAL]: [], [QA]: [] };
  calls: { method: string; args: Record<string, string>; token: string; at: number }[] = [];
  users = [{ id: ME, name: "me", profile: { display_name: "Me" } }, { id: ANN, name: "ann", profile: { display_name: "Ann", real_name: "Ann Lee" } }, { id: BOB, name: "bob", profile: { display_name: "", real_name: "Bob" } }, { id: BOT, name: "helper", is_bot: true, profile: { display_name: "Helper" } }];
  scopes: string | null = SCOPES;
  revoked = false;
  down = false;
  /** One page of 15 messages a minute, for all chats together. */
  rationed = false;
  private page = -Infinity;
  /** Instead of the usual answer. */
  over: Record<string, (a: Record<string, string>) => object | "hang" | undefined> = {};
  now: () => number = Date.now;
  acks: string[] = [];
  lines = new Set<ServerWebSocket<unknown>>();
  opened = 0;
  private n = 0;
  readonly server: Server<undefined>;
  constructor() {
    const self = this;
    this.server = Bun.serve({
      port: 0, hostname: "127.0.0.1",
      async fetch(req, server) {
        if (server.upgrade(req, { data: undefined })) return undefined;
        const body = new URLSearchParams(await req.text()), method = new URL(req.url).pathname.replace("/api/", "");
        const args = Object.fromEntries(body), token = (req.headers.get("authorization") ?? "").replace("Bearer ", "");
        self.calls.push({ method, args, token, at: self.now() });
        const r = self.answer(method, args, token);
        if (r === "hang") { await Bun.sleep(400); return new Response("", { status: 504 }); }
        if (r === 429) return new Response("", { status: 429, headers: { "retry-after": "60" } });
        return Response.json(r, { headers: self.scopes === null ? {} : { "x-oauth-scopes": self.scopes } });
      },
      websocket: {
        open(ws) { self.lines.add(ws); self.opened++; ws.send(JSON.stringify({ type: "hello", num_connections: 1, connection_info: { app_id: "A0FAKE" } })); },
        close(ws) { self.lines.delete(ws); },
        message(_, m) { self.acks.push((JSON.parse(String(m)) as { envelope_id: string }).envelope_id); },
      },
    });
  }
  /** For the client: Slack's address leads here. */
  fetch = ((url: string, init?: RequestInit) => {
    if (this.down) return Promise.reject(Error("offline"));
    return fetch(String(url).replace("https://slack.com", "http://127.0.0.1:" + this.server.port), init);
  }) as unknown as typeof fetch;
  of(method: string) { return this.calls.filter((c) => c.method === method); }
  private answer(method: string, a: Record<string, string>, token: string): object | "hang" | 429 {
    const over = this.over[method]?.(a);
    if (over !== undefined) return over;
    const ok = (x: object) => ({ ok: true, ...x }), no = (error: string) => ({ ok: false, error });
    if (method === "apps.connections.open") return token === APP_TOKEN ? ok({ url: "ws://127.0.0.1:" + this.server.port + "/link" }) : no("invalid_auth");
    if (token !== USER_TOKEN || this.revoked) return no(this.revoked ? "token_revoked" : "invalid_auth");
    if (method === "auth.test") return ok({ team_id: TEAM, user_id: ME, team: "Fake Inc", user: "me" });
    if (method === "auth.revoke") { this.revoked = true; return ok({ revoked: true }); }
    if (method === "conversations.history") {
      if (this.rationed) { if (this.now() - this.page < 60_000) return 429; this.page = this.now(); }
      const all = this.rows[a.channel!];
      if (!all) return no("channel_not_found");
      const from = Number(a.cursor || 0), size = Math.min(Number(a.limit), this.rationed ? 15 : 1000), top = all.filter((m) => (!m.thread_ts || m.thread_ts === m.ts) && !(Number(m.ts) < Number(a.oldest ?? 0)) && !(Number(m.ts) > Number(a.latest ?? Infinity))).toReversed();
      const more = from + size < top.length;
      const last = (m: Row) => { const r = all.filter((x) => x.thread_ts === m.ts && x.ts !== m.ts); return r.length > 0 ? { ...m, thread_ts: m.ts, reply_count: r.length, latest_reply: r.at(-1)!.ts } : m; };
      return ok({ messages: top.slice(from, from + size).map(last), has_more: more, response_metadata: { next_cursor: more ? String(from + size) : "" } });
    }
    if (method === "conversations.info") return ok({ channel: { id: a.channel, is_im: a.channel!.startsWith("D"), latest: this.rows[a.channel!]?.at(-1) } });
    if (method === "conversations.replies") {
      const all = this.rows[a.channel!] ?? [], root = all.find((m) => m.ts === a.ts);
      if (!root) return no("thread_not_found");
      return ok({ messages: [root, ...all.filter((m) => m.thread_ts === a.ts && m.ts !== a.ts && Number(m.ts) >= Number(a.oldest ?? 0) && Number(m.ts) <= Number(a.latest ?? Infinity))], has_more: false });
    }
    if (method === "users.conversations" && a.types !== "types=im" && a.types !== "im") return this.scopes === WIDE ? ok({ channels: [{ id: GENERAL, name: "general", updated: 5 }, { id: QA, name: "qa", updated: 9 }] }) : no("missing_scope");
    if (method === "users.conversations") return ok({ channels: [{ id: DM, user: ANN, updated: 3 }, { id: DM2, user: BOB, updated: 2 }, { id: DM3, user: BOT, updated: 1 }] });
    if (method === "users.list") return ok({ members: this.users, response_metadata: { next_cursor: "" } });
    if (method === "users.info") { const u = this.users.find((x) => x.id === a.user); return u ? ok({ user: u }) : no("user_not_found"); }
    if (method === "conversations.open") { const c = { [ANN]: DM, [BOB]: DM2, [ME]: OWN }[a.users!]; return c ? ok({ channel: { id: c } }) : no("channel_not_found"); }
    if (method === "chat.postMessage") { const m = this.add(a.text!, ME, a.channel, { bot_id: "B0FAKE", ...(a.thread_ts ? { thread_ts: a.thread_ts } : {}) }); return ok({ channel: a.channel, ts: m.ts, message: m }); }
    return no("unknown_method");
  }
  /** Something is written, and told on the line. */
  add(text: string, user: string | undefined = ANN, chat = DM, more: Partial<Row> = {}, told = true): Row {
    const m: Row = { type: "message", ts: (this.now() / 1000).toFixed(3) + String(++this.n % 1000).padStart(3, "0"), user, text, ...more };
    (this.rows[chat] ??= []).push(m);
    if (told) this.tell({ ...m, channel: chat, channel_type: chat.startsWith("D") ? "im" : "channel" });
    return m;
  }
  tell(event: object, team = TEAM): string {
    const envelope_id = "e" + ++this.n;
    for (const ws of this.lines) { ws.send(JSON.stringify({ type: "events_api", envelope_id, payload: { team_id: team, event: { type: "message", ...event } } })); break; }
    return envelope_id;
  }
  async stop() { await this.server.stop(true); }
}
