// A session has a whole chat in WeChat, DingTalk, Slack, Telegram and WhatsApp. Made-up people; nothing was tried with a real account.
import { afterEach, beforeEach, expect, setSystemTime, test } from "bun:test";
import { join } from "node:path";
import type { ChatApp } from "../src/i18n.ts";
import { handed } from "../src/platforms/lark/absent-holder.ts";
import { NotSent } from "../src/platforms/lark/oncall-api.ts";
import type { LarkMessage } from "../src/platforms/lark/chat.ts";
import { permitted, type Target } from "../src/platforms/lark/oncall-policy.ts";
import type { SideDesk } from "../src/platforms/oncall-apps.ts";
import { DingtalkApi, DingtalkDesk } from "../src/platforms/oncall-dingtalk.ts";
import { gate } from "../src/platforms/oncall-gate.ts";
import { SlackApi, SlackDesk } from "../src/platforms/oncall-slack.ts";
import { TelegramApi, TelegramDesk } from "../src/platforms/oncall-telegram.ts";
import { WechatApi, WechatDesk } from "../src/platforms/oncall-wechat.ts";
import { WhatsappApi, WhatsappDesk } from "../src/platforms/oncall-whatsapp.ts";
import { CHATS } from "../src/platforms/side-faults.ts";
import { giveBack, take, takenBy, takenRound, type TakeDeps } from "../src/platforms/take.ts";
import { toMessage } from "../src/platforms/dingtalk/normalize.ts";
import { toTelegramMessage } from "../src/platforms/telegram/chat.ts";
import { wechatToMe } from "../src/platforms/wechat/chat.ts";
import type { ChatPlatform, Message } from "../src/platforms/types.ts";
import { wakeMessages } from "../src/i18n-wake.ts";
import { pollOnce, readState, type Delivered } from "../src/wake.ts";
import { autoCleanupTempDirs, tempDir } from "./tmp";
autoCleanupTempDirs();

type App = Exclude<ChatApp, "lark">;
const NOON = new Date(2026, 11, 30, 12).getTime(), S = 1000, DAY = 86_400_000, ME = "me0001", LEE = "lee0001", ONE = "claude-aaaa0001", TWO = "claude-bbbb0002", before = process.env.OCS_HOME;
const no = async (): Promise<never> => { throw Error("The app was called"); };
const dir = (app: App) => join(process.env.SHIKIGAMI_HOME!, "oncall", app);
const MAKE: Record<App, () => SideDesk> = {
  wechat: () => new WechatDesk(new WechatApi("wechat-use", no, no as never, 1), dir("wechat")),
  dingtalk: () => new DingtalkDesk(new DingtalkApi(no, no as never), dir("dingtalk")),
  slack: () => new SlackDesk(new SlackApi(no, no as never), dir("slack")),
  telegram: () => new TelegramDesk(new TelegramApi(no, no as never), dir("telegram")),
  whatsapp: () => new WhatsappDesk(new WhatsappApi(no, no as never), dir("whatsapp")),
};
const APPS = Object.keys(MAKE) as App[], GROUPS = APPS.filter((x) => x !== "slack");
/** A direct chat, a group and how a message is numbered, as each app writes its ids. */
const IDS: Record<App, [string, string, (chat: string, n: number) => string]> = {
  wechat: ["wxid_zhou1", "123456@chatroom", (_c, n) => String(1000000000 + n)], dingtalk: ["cidZhou0123456789==", "cidTeam0123456789==", (_c, n) => "msg000" + (1000 + n)],
  slack: ["D0123ABCD", "C0123ABCD", (c, n) => c + "/1712345678." + (100000 + n)], telegram: ["700000001", "-1001234567890", (c, n) => c + "/" + n],
  whatsapp: ["15550100001@s.whatsapp.net", "120363000000000001@g.us", (c, n) => c + "/3EB0A1" + (1000 + n)],
};
const old = process.env.SHIKIGAMI_HOME;
let app: App, kim = "", CHAT = "", P: ChatPlatform, desk: SideDesk, rows: Message[], n: number, sent: string[], drafts: number, woken: { owner: string; text: string }[], codes: Delivered[], userTold: string[][], fail: Error | undefined, lost: boolean, between: () => void | Promise<void>, epochStart: number;
const add = (by: string, content: string, more: Partial<Message> = {}) => { const id = IDS[app][2](CHAT, ++n); rows.push({ chat_id: CHAT, message_id: id, msg_type: "text", content, create_time: String(Date.now()), time: Date.now(), message_position: n, sender: { id: by, name: by === kim ? "Kim" : by, sender_type: "user" }, reply_to: null, thread_id: null, ...more }); return id; };
const state = () => readState(process.env, P), sole = () => handed(state())[0]!.sole;
const deliver = async (owner: string, text: string): Promise<Delivered> => { woken.push({ owner, text }); return codes.shift() ?? 0; };
const roster = (...ids: string[]) => new Map(ids.map((x) => [x, x]));
const words = (owner: string) => woken.filter((w) => w.owner === owner).map((w) => w.text).join("\n");
const as = (me: string, live = roster(ONE, TWO)): TakeDeps & { said: string[] } => { const said: string[] = []; return { env: process.env, P, lang: "en", run: no, self: async () => [ME], me: me ? [me] : [], live: async () => live, deliver, find: async (name) => (name === "Kim" ? { chat: CHAT, name: "Kim", peer: kim } : undefined), say: (x) => { said.push(x); }, said }; };
/** The poller: the chat, then the sessions. */
const poll = async (live: Map<string, string> | null, ms = 20 * S) => {
  setSystemTime(Date.now() + ms);
  await pollOnce({ env: process.env, platform: P, run: no, now: Date.now, log: () => {}, text: wakeMessages("en", { id: app, name: { en: "App", zh: "App", ja: "App", es: "App" }, cli: "x", install: { en: "", zh: "", ja: "", es: "" }, login: { en: "", zh: "", ja: "", es: "" }, idHint: { en: "", zh: "", ja: "", es: "" }, passThrough: "" } as never) as never, selfIds: { user: ME }, deliver });
  await takenRound({ env: process.env, log: () => {}, deliver }, P, "en", async () => live, { covers: (_s, chat) => { const p = desk.plan(); return p && permitted(p, { chat, scope: "person", name: "", since: 0 }) ? p.targets[chat]?.since : undefined; }, tellUser: async (_c, _n, ids) => { userTold.push(ids); return true; } });
};
/** On-call. */
const rounds = async (k = 4, ms = 1 * S) => { for (let i = 0; i < k; i++) { await desk.tick().catch(() => {}); setSystemTime(Date.now() + ms); } };
function open(cover = true, again = false): void {
  desk = MAKE[app]();
  const api = desk.api as unknown as Record<string, unknown>;
  Object.assign(api, { identity: () => ME, membership: async () => {}, check: () => {}, talked: async () => true, discover: async () => [] });
  api.read = async (t: Target) => ({ messages: rows.filter((m) => m.time! >= t.since).reverse() as LarkMessage[], has_more: false });
  api.deliver = async (_chat: string, ...rest: unknown[]) => { await between(); if (fail) throw fail; const text = String(rest.find((x) => typeof x === "string" && x.startsWith("Answer"))); sent.push(text); if (!lost) add(ME, text); return null; };
  if (app === "whatsapp") { api.turn = async () => ({ ok: true, wait: 0, undo: () => {} }); api.out = api.deliver; }
  desk.ready();
  if (!again) desk.setTrial(false);
  desk.agent = ((...a: string[]) => {
    if (a[0] === "cancel") return {};
    const id = a[0] === "result" || a[0] === "status" ? a[1]! : a[a.indexOf("--run-id") + 1]!;
    if (a[0] === "spawn" || a[0] === "resume") { drafts++; return { id }; }
    return { id, host: "codex", session: "s", state: "ended", code: 0, residual: false, cancel: 0, reply: JSON.stringify({ reply: "Answer " + drafts }) };
  }) as never;
  desk.exec = async () => null;
  desk.set("locale", "en");
  if (cover) desk.set("plan", { ...desk.plan(), targets: { [CHAT]: { chat: CHAT, scope: "person", peer: kim, name: "Kim", since: epochStart } } });
}
function start(which: App, group = false): void {
  app = which; CHAT = IDS[which][group ? 1 : 0]; kim = which === "whatsapp" ? IDS.whatsapp[0] : "kim0001";
  P = { ...CHATS[which], source: () => ({ lookup: async (_a, ids) => ({ ok: true, value: rows.filter((m) => ids.includes(m.message_id!)) }), chatMode: async () => ({ ok: true, value: group ? "group" : "p2p" }), listChat: async (_a, _c, from) => ({ ok: true, value: { messages: rows.filter((m) => m.time! >= Date.parse(from)), hasMore: false } }), listThread: async () => ({ ok: true, value: [] }) }) };
}
beforeEach(() => { setSystemTime(NOON); process.env.OCS_HOME = tempDir("take-ocs-"); process.env.SHIKIGAMI_HOME = tempDir("take-home-"); epochStart = NOON - 60 * S; rows = []; sent = []; woken = []; codes = []; userTold = []; drafts = n = 0; fail = undefined; lost = false; between = () => {}; desk = undefined as never; });
afterEach(() => { desk?.db.close(); setSystemTime(); for (const [k, v] of [["OCS_HOME", before], ["SHIKIGAMI_HOME", old]] as const) if (v === undefined) delete process.env[k]; else process.env[k] = v; });

for (const which of APPS) {
  test(which + ": taken before on-call sends: the session has the message, on-call sends nothing", async () => {
    start(which); open();
    const id = add(kim, "Is the build out?"), d = as(ONE);
    let first = true;
    const send = (desk.api as any).send.bind(desk.api);
    (desk.api as any).send = (t: unknown, m: unknown, b: unknown, i: unknown, guard: () => Promise<void>, mark: () => void) => send(t, m, b, i, async () => { await guard(); if (first) { first = false; await take(d, CHAT); } }, mark);
    await rounds(8);
    expect(sent).toEqual([]);
    expect(d.said[0]).toContain("Still without an answer: " + id);
    expect(d.said[0]).toContain("is yours now (beta)");
    await poll(roster(ONE));
    expect(woken).toEqual([]); // it has read of it already
    const next = add(kim, "And on the phone?");
    await poll(roster(ONE)); await rounds(4);
    expect(woken).toHaveLength(1);
    expect(words(ONE)).toContain("And on the phone?");
    expect(words(ONE)).toContain("wrote in the chat you have taken over");
    expect(words(ONE)).toContain(" give-back ");
    expect(words(ONE)).not.toContain(" unwatch ");
    expect(state().handled).toContain(next);
    expect(sent).toEqual([]);
  });

  test(which + ": on-call was first: its answer goes out once, and the session is told not to answer", async () => {
    start(which); open();
    const id = add(kim, "Is the build out?"), d = as(ONE);
    between = async () => { between = () => {}; await take(d, "Kim"); };
    await rounds(8);
    expect(sent).toEqual(["Answer 1"]);
    expect(d.said[0]).toContain("already began to answer these");
    expect(d.said[0]).toContain(id);
    await poll(roster(ONE));
    expect(words(ONE)).toContain("on-call answered this one. Do not answer it again: " + id);
    await poll(roster(ONE));
    expect(woken).toHaveLength(1);
  });

  test(which + ": on-call's answer was refused after the chat was taken: it is the session's", async () => {
    start(which); open();
    const id = add(kim, "Is the build out?");
    between = async () => { between = () => {}; await take(as(ONE), CHAT); fail = new NotSent("refused"); };
    await rounds(4);
    fail = undefined;
    await rounds(8, 30 * S);
    await poll(roster(ONE));
    expect(sent).toEqual([]);
    expect(words(ONE)).toContain("did NOT answer this one after all. It is yours: " + id);
  });

  test(which + ": it may be out, also after a restart: nobody sends it again, the session and the user are told", async () => {
    start(which); open();
    const id = add(kim, "Is the build out?");
    between = async () => { between = () => {}; await take(as(ONE), CHAT); fail = Error("Timed out"); };
    await rounds(2);
    fail = undefined;
    desk.db.close(); open(false, true);
    await rounds(8, 30 * S);
    await poll(roster(ONE));
    expect(sent).toEqual([]);
    expect(desk.get<{ why?: string }>("alert:" + CHAT)).toMatchObject({ why: "sent" });
    expect(words(ONE)).toContain("not known whether on-call's answer to this one went out");
    expect(words(ONE)).toContain(id);
  });

  test(which + ": the session closes: on-call answers once; back again, it hears which are answered", async () => {
    start(which); open();
    add(kim, "hello");
    await take(as(ONE), CHAT);
    add(ME, "hello Kim"); // the session's own
    await poll(roster(ONE)); await poll(roster(ONE), 200 * S);
    const id = add(kim, "Is the build out?");
    await poll(roster(TWO)); await rounds(2);
    expect(sent).toEqual([]); // one miss is not enough
    await poll(null); await poll(roster(TWO)); await poll(roster(TWO));
    await rounds(6);
    expect(sent).toHaveLength(1);
    await poll(roster(TWO)); await rounds(6, 30 * S);
    expect(sent).toHaveLength(1);
    expect(userTold).toEqual([]);
    const open2 = add(kim, "And on the phone?");
    await poll(roster(ONE)); await rounds(6);
    await poll(roster(ONE));
    expect(sent).toHaveLength(1);
    expect(words(ONE)).toContain(id);
    expect(words(ONE)).toContain(open2);
    expect(words(ONE)).toContain("do not answer them again: " + id);
  });

  test(which + ": the session is back while on-call writes: the draft is dropped", async () => {
    start(which); open();
    add(ME, "hi");
    await take(as(ONE), CHAT);
    await poll(roster(ONE));
    for (let i = 0; i < 3; i++) await poll(roster(TWO));
    const id = add(kim, "Is the build out?");
    await poll(roster(TWO));
    await rounds(1);
    expect(drafts).toBe(1);
    await poll(roster(ONE));
    await rounds(6);
    expect(sent).toEqual([]);
    expect(words(ONE)).toContain("Nobody has written since these: " + id);
  });

  test(which + ": closed, on-call does not cover the chat: who gave it is told, else the user, once", async () => {
    start(which); open(false);
    add(ME, "hi");
    await take(as(ONE), CHAT, { to: TWO, brief: "She waits for the build." });
    expect(words(TWO)).toContain("She waits for the build.");
    expect(words(TWO)).toContain("Report to " + ONE);
    await poll(roster(ONE, TWO));
    for (let i = 0; i < 3; i++) await poll(roster(ONE));
    const id = add(kim, "Is the build out?");
    for (let i = 0; i < 3; i++) await poll(roster(ONE));
    expect(words(ONE).split(id)).toHaveLength(2);
    expect(userTold).toEqual([]);
    const more = add(kim, "Anybody?");
    for (let i = 0; i < 3; i++) await poll(roster("claude-cccc0003"));
    expect(userTold).toEqual([[more]]);
  });

  test(which + ": only its session writes there; another one hears who has it", async () => {
    start(which);
    add(ME, "hi");
    await take(as(ONE), CHAT);
    const blocked = (to: object, me: string) => takenBy(process.env, P, to, () => [me], "en");
    expect(blocked({ chat: CHAT }, ONE)).toBeUndefined();
    expect(blocked({ chat: CHAT }, TWO)).toContain(ONE + " has this whole chat");
    expect(blocked({}, TWO)).toContain("not clear which chat");
    expect(blocked({ chat: IDS[which][1] }, TWO)).toBeUndefined();
    await expect(take(as(TWO), CHAT)).rejects.toThrow("nothing changed: " + ONE);
    await expect(giveBack(as(TWO), CHAT)).rejects.toThrow("only that session gives it back");
    await expect(take(as(""), CHAT)).rejects.toThrow("agent session");
    await expect(take(as(ONE), CHAT, { to: "claude-gone0009" })).rejects.toThrow("Nothing changed");
    expect(handed(state())[0]!.owner).toBe(ONE);
    // The user told the other one to take it over.
    await take(as(TWO), CHAT, { to: TWO });
    expect(handed(state()).map((w) => w.owner)).toEqual([TWO]);
    expect(words(ONE)).toContain("now belongs to " + TWO);
    // The wake that did not arrive changes nothing.
    codes = [1];
    await expect(take(as(TWO), CHAT, { to: ONE })).rejects.toThrow("back to where it was");
    expect(handed(state()).map((w) => w.owner)).toEqual([TWO]);
  });

  test(which + ": given back: what is open is said, and on-call goes on with what comes next", async () => {
    start(which); open();
    add(ME, "hi");
    await take(as(ONE), CHAT);
    const id = add(kim, "Is the build out?");
    await poll(roster(ONE));
    const d = as(ONE);
    await giveBack(d, CHAT);
    expect(d.said.join("\n")).toContain("Tell your user: " + id);
    expect(state().watches).toEqual([]);
    expect(state().tell).toEqual([]);
    setSystemTime(Date.now() + 6 * 60 * S);
    add(kim, "And on the phone?");
    await rounds(6);
    expect(sent).toHaveLength(1);
  });

  test(which + ": the user takes everything back: the session's chats too, and it hears of it", async () => {
    start(which); open();
    add(ME, "hi");
    await take(as(ONE), CHAT);
    const id = add(kim, "Is the build out?");
    await poll(roster(ONE));
    woken = [];
    await desk.command("take back");
    expect(handed(state())).toEqual([]);
    await poll(roster(ONE));
    expect(woken).toHaveLength(1);
    expect(words(ONE)).toContain("is no longer yours");
    expect(words(ONE)).toContain(id);
    await rounds(4);
    expect(sent).toEqual([]);
  });

  test(which + ": ended in the App: the session hears of it", async () => {
    start(which); open();
    add(ME, "hi");
    await take(as(ONE), CHAT);
    expect(desk.leaveChat(CHAT, ONE)).toBe(true);
    expect(state().watches).toEqual([]);
    await poll(roster(ONE));
    expect(woken).toHaveLength(1);
    expect(words(ONE)).toContain("is no longer yours");
  });

  test(which + ": seven quiet days: the session is told the day before, then the chat goes back", async () => {
    start(which);
    add(ME, "hi");
    await take(as(ONE), CHAT);
    await poll(roster(ONE), 5 * DAY);
    expect(woken).toEqual([]);
    await poll(roster(ONE), 1 * DAY + 60 * S); await poll(roster(ONE));
    expect(woken).toHaveLength(1);
    expect(woken[0]!.text).toContain("goes back to your user tomorrow");
    await poll(roster(ONE), 1 * DAY - 5 * 60 * S); await poll(roster(ONE));
    expect(handed(state())).toEqual([]);
    expect(woken).toHaveLength(2);
    expect(woken[1]!.text).toContain("quiet for seven days");
  });
}

for (const which of GROUPS) {
  test(which + " group: only what mentions the user or answers them wakes the session; --all is everything, and says so", async () => {
    start(which, true);
    const mine = add(ME, "the build is out");
    const d = as(ONE);
    await take(d, CHAT);
    expect(d.said[0]).toContain("Only what mentions your user or answers them");
    if (which === "whatsapp") expect(d.said[0]).toContain("does not say here who is mentioned");
    const chatter = add(LEE, "lunch?"), named = add(kim, "@Me and on the phone?", { to_me: true }), byId = add(LEE, "@Me hello", { to_ids: [ME] }), answer = add(LEE, "thanks", { reply_to: mine }), other = add(LEE, "me too", { reply_to: chatter });
    await poll(roster(ONE));
    for (const id of [named, byId, answer]) expect(state().handled).toContain(id);
    for (const id of [chatter, other]) expect(state().handled).not.toContain(id);
    expect(woken).toHaveLength(3);
    // An answer to something older than what is read now.
    setSystemTime(Date.now() + 2 * 3_600_000);
    await poll(roster(ONE));
    const late = add(kim, "about this one", { reply_to: mine });
    await poll(roster(ONE));
    expect(woken).toHaveLength(4);
    expect(state().handled).toContain(late);
    const all = as(ONE);
    await take(all, CHAT, { all: true });
    expect(all.said[0]).toContain("EVERYTHING anybody writes in this group is read");
    add(LEE, "lunch now?");
    await poll(roster(ONE));
    expect(woken).toHaveLength(5);
  });
}

test("a Slack channel cannot be taken over yet, and that is said", async () => {
  start("slack", true);
  add(kim, "hello");
  await expect(take(as(ONE), CHAT)).rejects.toThrow("Slack channel cannot be taken over yet");
});

test("the apps say who is meant", () => {
  expect(wechatToMe({ is_mentioned: true }, "")).toBe(true);
  expect(wechatToMe({ refer: { chat_user: "wxid_me" } }, "wxid_me")).toBe(true);
  expect(wechatToMe({ refer: { chat_user: "wxid_kim" } }, "wxid_me")).toBe(false);
  expect(wechatToMe({ refer: {} }, "")).toBe(false);
  expect(toMessage({ messageId: "msg0000001", atOpenDingTalkIds: ["me1"] })!.to_ids).toEqual(["me1"]);
  const row = { id: 1, date: 1, text: "x", out: false, sender: {}, reply_to: null, service: false };
  expect(toTelegramMessage({ ...row, to_me: true }, "-1001").to_me).toBe(true);
  expect(toTelegramMessage(row, "-1001").to_me).toBeUndefined();
});

for (const which of ["telegram", "whatsapp"] as const) {
  test(which + ": the send command holds a session with the whole chat to the user's rules", async () => {
    start(which);
    add(ME, "hi");
    await take(as(ONE), CHAT);
    const go = (text: string, who: string, more: object = {}) => gate({ P, lang: "en", run: no, kind: "send", args: ["--chat", CHAT, "--text", text], owner: who, me: async () => [ME], self: () => [who], ...more }, process.env, undefined, () => false);
    expect(await go("The build is out", ONE)).toBeUndefined();
    expect(await go("The build is out", TWO)).toContain(ONE + " has this whole chat");
    expect(await go("The build is out", TWO, { now: true })).toContain(ONE + " has this whole chat");
    expect(await go("I promise it will be done by tomorrow", ONE)).toContain("promises something for the user");
    expect(await go("I promise it will be done by tomorrow", ONE, { now: true })).toBeUndefined();
    expect(await go("I am not an AI", ONE, { now: true })).toContain("never deny");
    // Pause and trial, as the user set them for on-call.
    open();
    setSystemTime(Date.now() + 10 * 60 * S);
    desk.set("hold:" + CHAT, { since: 1, count: 0 });
    expect(await go("The build is out", ONE)).toContain("paused this chat");
    desk.set("hold:" + CHAT, null);
    expect(await go("The build is out", ONE)).toBeUndefined();
    desk.set("trial", true);
    expect(await go("The build is out", ONE)).toContain("wants to see messages");
  });
}
