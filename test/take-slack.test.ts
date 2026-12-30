// A session has a whole Slack chat, with its threads, against a Slack that is made up (slack-server.ts).
import { afterEach, beforeEach, expect, setSystemTime, test } from "bun:test";
import { wakeMessages } from "../src/i18n-wake.ts";
import { handed } from "../src/platforms/lark/absent-holder.ts";
import { OncallApi } from "../src/platforms/lark/oncall-api.ts";
import { AppSession, type Deps } from "../src/platforms/lark/oncall-app.ts";
import { Desk } from "../src/platforms/lark/oncall.ts";
import { gate } from "../src/platforms/oncall-gate.ts";
import { slackDesk, type SlackDesk } from "../src/platforms/oncall-slack.ts";
import { coveredSince } from "../src/platforms/side-faults.ts";
import { SLACK_CHAT, slackId, slackRunner } from "../src/platforms/slack/chat.ts";
import { connectSlack, userTokenFile } from "../src/platforms/slack/connect.ts";
import { slackSetup } from "../src/platforms/slack/setup.ts";
import { giveBack, take, takenRound, type TakeDeps } from "../src/platforms/take.ts";
import { pollOnce, readState } from "../src/wake.ts";
import { ANN, BOB, DM, FakeSlack, GENERAL, ME, USER_TOKEN, WIDE, type Row } from "./slack-server.ts";
import { autoCleanupTempDirs, tempDir } from "./tmp";
autoCleanupTempDirs();

const saved = { OCS_HOME: process.env.OCS_HOME, SHIKIGAMI_HOME: process.env.SHIKIGAMI_HOME }, S = 1000, ONE = "claude-aaaa0001", AT = "<@" + ME + "> ";
let slack: FakeSlack, env: NodeJS.ProcessEnv, desk: SlackDesk, main: Desk, woken: string[], told: string[][], drafts: number;
const id = (r: Row, chat = GENERAL) => slackId(chat, r.ts), later = (ms: number) => setSystemTime(Date.now() + ms), state = () => readState(process.env, SLACK_CHAT);
const sends = () => slack.of("chat.postMessage").map((c) => c.args);
const deps = (): TakeDeps & { said: string[] } => { const said: string[] = []; return { env: process.env, P: SLACK_CHAT, lang: "en", run: slackRunner(userTokenFile(env), slack.fetch), self: async () => [ME], me: [ONE], live: async () => new Map([[ONE, ONE]]), deliver: async (_o, t) => { woken.push(t); return 0; }, find: async () => undefined, say: (x) => { said.push(x); }, said }; };
/** The poller, with the session running or not. */
const poll = async (on = true, ms = 61 * S) => {
  later(ms);
  const d = deps(), logged: string[] = [];
  const r = await pollOnce({ env: process.env, platform: SLACK_CHAT, run: d.run, now: Date.now, log: (x: string) => { logged.push(x); }, text: wakeMessages("en", { id: "slack", name: { en: "Slack", zh: "Slack", ja: "Slack", es: "Slack" }, cli: "x", install: { en: "", zh: "", ja: "", es: "" }, login: { en: "", zh: "", ja: "", es: "" }, idHint: { en: "", zh: "", ja: "", es: "" }, passThrough: { en: "", zh: "", ja: "", es: "" } } as never), selfIds: { user: ME }, deliver: async (_o: string, t: string) => { woken.push(t); return 0; } } as never);
  await takenRound({ env: process.env, log: () => {}, deliver: d.deliver }, SLACK_CHAT, "en", async () => new Map(on ? [[ONE, ONE]] : []), { covers: (_s, chat) => coveredSince(desk, chat, chat === GENERAL), tellUser: async (_c, _n, ids) => { told.push(ids); return true; } });
  return r;
};
const rounds = async (k = 6, ms = 11 * S) => { for (let i = 0; i < k; i++) { await desk.round(main); later(ms); } };
beforeEach(async () => {
  process.env.OCS_HOME = tempDir("take-slack-ocs-"); process.env.SHIKIGAMI_HOME = tempDir("take-slack-home-");
  setSystemTime(new Date("2026-12-30T02:00:00Z"));
  slack = new FakeSlack(); slack.scopes = WIDE; env = { HOME: tempDir("take-slack-user-") }; woken = []; told = []; drafts = 0;
  expect(await connectSlack(USER_TOKEN, env, undefined, slack.fetch, true)).toMatchObject({ ok: true });
  const api = new OncallApi("ou_me"); api.identity = () => "ou_me";
  main = new Desk(api, tempDir("take-slack-main-"));
  main.set("plan", { owner: "ou_me", epoch: "one", allSince: 0, targets: {}, excluded: [] }); main.set("locale", "en");
  desk = slackDesk(env, slack.fetch);
  let run = "";
  desk.agent = (...a: string[]): Record<string, unknown> => {
    if (a[0] === "result") return { id: run, state: "ended", code: 0, residual: false, reply: JSON.stringify({ reply: "Answer " + drafts, why: "" }) };
    if (a[0] === "spawn" || a[0] === "resume") { drafts++; run = a[a.indexOf("--run-id") + 1]!; return { id: run }; }
    return {};
  };
});
afterEach(async () => { await desk.stop(); desk.db.close(); main.db.close(); await slack.stop(); setSystemTime(); for (const [k, v] of Object.entries(saved)) if (v === undefined) delete process.env[k]; else process.env[k] = v; });

test("a channel: what mentions the user or follows them in a thread wakes the session, the rest does not", async () => {
  const mine = slack.add("I start the build", ME, GENERAL), other = slack.add("Lunch?", BOB, GENERAL);
  later(5 * S);
  const d = deps();
  await take(d, GENERAL);
  expect(d.said[0]).toContain("Nothing there waits for an answer");
  expect(d.said[0]).toContain("answer in the thread");
  later(5 * S);
  slack.add("At noon", ANN, GENERAL);
  slack.add("<!channel> all hands", ANN, GENERAL);
  slack.add("At one", ANN, GENERAL, { thread_ts: other.ts });
  await poll();
  expect(woken).toEqual([]);
  const top = slack.add(AT + "is it out?", ANN, GENERAL), under = slack.add("Which branch?", BOB, GENERAL, { thread_ts: mine.ts }), named = slack.add(AT + "coming?", ANN, GENERAL, { thread_ts: other.ts });
  await poll(); await poll(); await poll();
  expect(woken).toHaveLength(3);
  for (const r of [top, under, named]) expect(woken.filter((w) => w.includes("--reply-to '" + id(r) + "'") || w.includes("--reply-to " + id(r)))).toHaveLength(1);
  // The session answered under the mention: what follows there is for it as well.
  slack.add("Yes", ME, GENERAL, { thread_ts: top.ts });
  later(S);
  slack.add("Thanks!", ANN, GENERAL, { thread_ts: top.ts });
  await poll();
  expect(woken).toHaveLength(4);
  expect(woken[3]).toContain("Thanks!");
});

test("--all in a channel also brings every reply in its threads, once", async () => {
  const other = slack.add("Lunch?", BOB, GENERAL);
  await take(deps(), GENERAL, { all: true });
  later(5 * S);
  slack.add("At one", ANN, GENERAL, { thread_ts: other.ts }); slack.add("Fine", ANN, GENERAL);
  await poll(); await poll(); await poll();
  expect(woken).toHaveLength(2);
});

test("a thread in a direct chat reaches the session, and on-call stays out of it until the chat is given back", async () => {
  await desk.command("cover Ann"); desk.setTrial(false);
  const root = slack.add("Morning", ME);
  later(5 * S);
  await take(deps(), DM);
  later(5 * S);
  const q = slack.add("Is the build out?", ANN, DM, { thread_ts: root.ts });
  await rounds(); await poll();
  expect(sends()).toEqual([]);
  expect(woken).toHaveLength(1);
  expect(woken[0]).toContain("Is the build out?");
  const d = deps();
  await giveBack(d, DM);
  expect(d.said.join()).toContain(id(q, DM));
  expect(handed(state())).toEqual([]);
});

test("taking over lists open messages in threads, and leaves out a mention that was answered in its thread", async () => {
  const done = slack.add(AT + "one", ANN, GENERAL); slack.add("Answered", ME, GENERAL, { thread_ts: done.ts });
  const open = slack.add(AT + "two", ANN, GENERAL), root = slack.add("Release", BOB, GENERAL), inside = slack.add(AT + "three", ANN, GENERAL, { thread_ts: root.ts });
  later(S);
  const d = deps();
  await take(d, GENERAL);
  expect(d.said[0]).toContain("Still without an answer: " + id(open) + ", " + id(inside));
  expect(d.said[0]).not.toContain(id(done));
  await poll(); await poll();
  expect(woken).toEqual([]); // it has read of them
});

test("closed session: on-call answers a covered channel's thread once; back again, the session hears that it was answered", async () => {
  await desk.command("cover group #general"); desk.setTrial(false);
  slack.add("Hello", BOB, GENERAL);
  later(5 * S);
  await take(deps(), GENERAL);
  await poll();
  await poll(false, 21 * S); await poll(false, 21 * S);
  expect(handed(state())[0]!.sole.gone).toBeDefined();
  const q = slack.add(AT + "is it out?", ANN, GENERAL);
  await poll(false); // the poller sees it first
  await rounds(10);
  expect(sends()).toHaveLength(1);
  expect(sends()[0]).toMatchObject({ channel: GENERAL, thread_ts: q.ts });
  for (let i = 0; i < 5; i++) await poll(false);
  expect(told).toEqual([]);
  await poll(true);
  expect(woken.at(-1)).toContain("do not answer them again: " + id(q));
  await rounds(4);
  expect(sends()).toHaveLength(1);
});

test("closed session in a channel nobody covers: the user is told of a mention in a thread", async () => {
  const root = slack.add("Release", BOB, GENERAL);
  later(5 * S);
  await take(deps(), GENERAL);
  await poll(); await poll(false, 21 * S); await poll(false, 21 * S);
  const q = slack.add(AT + "well?", ANN, GENERAL, { thread_ts: root.ts });
  await poll(false); await poll(false);
  expect(told).toEqual([[id(q)]]);
  expect(woken).toEqual([]);
});

test("without the permission to read channels the command says how the user allows it", async () => {
  slack.over["conversations.info"] = () => ({ ok: false, error: "missing_scope" });
  await expect(take(deps(), GENERAL)).rejects.toThrow("shikigami slack connect channels");
  expect(state().watches).toEqual([]);
});

test("slack read shows a thread by the id of any message in it", async () => {
  const root = slack.add("Release", BOB, GENERAL), reply = slack.add("When?", ANN, GENERAL, { thread_ts: root.ts }), out: string[] = [], log = console.log;
  console.log = (x: string) => { out.push(x); };
  try { await slackSetup(["read", id(root)], "en", env, slack.fetch); } finally { console.log = log; }
  expect((JSON.parse(out[0]!) as { id: string }[]).map((m) => m.id)).toEqual([id(root), id(reply)]);
});

test("the App shows which session has a chat, pauses it, and takes it back after a question", async () => {
  await desk.command("cover Ann"); desk.setTrial(false);
  slack.add("Morning", ME);
  await take(deps(), DM);
  const d = { now: Date.now, mayAct: async () => true, run: async () => "", running: () => true, touched: () => {}, tabs: () => ({}), hasRex: () => true, others: [desk] } as unknown as Deps;
  main.others = [desk];
  const s = new AppSession(main, d), send = async (m: object) => (await s.handle(JSON.stringify(m))) as { ok?: any; ask?: { question: string }; error?: string };
  await send({ id: 1, do: "hello", protocol: 1, apps: ["lark", "wechat", "slack"] });
  const chat = () => (s.state() as { chats: Record<string, unknown>[] }).chats.find((c) => c.id === DM);
  const act = (what: string) => send({ id: 2, do: "act", act: { do: what, id: DM, app: "slack" } });
  expect(chat()).toMatchObject({ state: "covered", with: ONE, followed: true });
  const go = () => gate({ P: SLACK_CHAT, lang: "en", run: deps().run, kind: "send", args: ["--channel", DM, "--text", "hello"], owner: ONE, me: async () => [ME], self: () => [ONE] }, process.env, undefined, () => false);
  expect(await act("hold")).toMatchObject({ ok: {} });
  expect(chat()).toMatchObject({ state: "held", with: ONE });
  expect(await go()).toContain("paused this chat");
  expect(handed(state())).toHaveLength(1);
  expect(await act("cover")).toMatchObject({ ok: {} });
  expect(chat()).toMatchObject({ state: "covered", with: ONE });
  expect(desk.plan().targets[DM]).toBeDefined();
  const { ask } = await act("give-back");
  expect(handed(state())).toHaveLength(1);
  expect(await send({ id: 3, do: "confirm", question: ask!.question })).toMatchObject({ ok: {} });
  expect(handed(state())).toEqual([]);
  expect(chat()).toMatchObject({ state: "covered" });
  expect(chat()).not.toHaveProperty("with");
  await poll();
  expect(woken.at(-1)).toContain("is no longer yours");
});
