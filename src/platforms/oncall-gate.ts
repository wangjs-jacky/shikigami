// What the user set for a chat also holds for a session that writes there with `shikigami wechat|dingtalk|slack|whatsapp send`: a pause,
// their own words a moment ago, and "show me first". Lark's groups have the same in lark/party/cli.ts.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { ChatApp, Locale } from "../i18n.ts";
import { deniesAi, unmark } from "../mark.ts";
import { handedTo, platformDir, readState } from "../wake.ts";
import { whoAmI } from "../wake-cli.ts";
import { takenBy } from "./take.ts";
import { commitmentHits } from "./lark/commitment.ts";
import { hold } from "./lark/oncall-ask.ts";
import { pausedChats } from "./lark/oncall-controls.ts";
import { atClock, untilText } from "./lark/away.ts";
import { awayAll, reviewed } from "./lark/know.ts";
import { Desk, home, receiverRunning } from "./lark/oncall.ts";
import { appOf } from "./lark/people.ts";
import { REST_MS } from "./lark/routing.ts";
import { recordSent, textHash } from "./lark/sent-log.ts";
import type { ChatPlatform, CliRun } from "./types.ts";
import { splitChat } from "./wechat/accounts.ts";

/** Where a send command goes and what it says. No chat: only the person is known. */
export interface Goes { chat?: string; person?: string; name?: string; text: string }
type Read = (run: CliRun, kind: "send" | "reply", args: readonly string[]) => Promise<Goes>;
/** How each app's own flags are read. An app that on-call answers in and that is missing here does not compile. */
const GOES: Record<Exclude<ChatApp, "lark">, () => Promise<Read>> = {
  wechat: async () => (await import("./wechat/cli.ts")).goes,
  dingtalk: async () => (await import("./dingtalk/cli.ts")).goes,
  slack: async () => (await import("./slack/cli.ts")).goes,
  telegram: async () => (await import("./telegram/cli.ts")).goes,
  whatsapp: async () => (await import("./whatsapp/cli.ts")).goes,
};

const words: Record<Locale, { paused: string; rests: (until: string) => string; held: (id: string) => string; off: string; which: string; promise: (what: string) => string; denies: string; away: (name: string, until: string, keep: string) => string }> = {
  en: {
    paused: "Not sent: the user paused this chat. They start it again in the Shikigami app. If they told you in this session to send exactly this now, run the same command with --now before the --.",
    rests: (t) => "Not sent: the user wrote in this chat just now, so it is theirs until " + t + ". Look at what they said before you write. If they told you in this session to send exactly this now, run the same command with --now before the --.",
    held: (id) => "Not sent yet: the user wants to see messages to this chat first. It is with them now (" + id + "). The answer wakes you. After a yes, run exactly this command again. Go on with other work, and do not send it in another way.",
    off: "Not sent: the user wants to see messages to this chat first, and on-call is not running. Show it to them in this session.",
    promise: (w) => "Not sent: it promises something for the user (" + w + "). Say it without that, or ask them. If they agreed to exactly this in this session, run the same command with --now before the --.",
    denies: "Not sent: never deny that an AI is writing. Ask the user what to say.",
    which: "Not sent: the user paused some chats or wants to see some first, and it is not clear which chat this goes to. Give the chat by its id.",
    away: (n, u, c) => "Not sent: " + n + " is " + u + ". Leave them alone. Keep what can wait; the user is reminded on the day they are back: " + c + ". If the user told you in this session to send exactly this now, run the same command with --now before the --.",
  },
  zh: {
    paused: "没发出去：用户暂停了这个聊天，在式神 App 里可以恢复。用户在这个会话里让你现在就发这一条，就在同一条命令的 -- 前面加 --now。",
    rests: (t) => "没发出去：用户刚在这个聊天里说了话，" + t + " 前由用户自己来。发之前先看用户说了什么。用户在这个会话里让你现在就发这一条，就在同一条命令的 -- 前面加 --now。",
    held: (id) => "还没发：发到这个聊天的消息，用户要先看。已经交给用户（" + id + "），答复会叫醒你。同意后原样再运行一次这条命令。先做别的，别换别的方式发。",
    off: "没发出去：发到这个聊天的消息，用户要先看，但值班没在运行。请在这个会话里给用户看。",
    promise: (w) => "没发出去：这句替用户答应了事情（" + w + "）。去掉再发，或者先问用户。用户在这个会话里同意了这一句，就在同一条命令的 -- 前面加 --now。",
    denies: "没发出去：不许否认是 AI 在写。先问用户怎么说。",
    which: "没发出去：用户暂停了一些聊天，或者有些聊天要先看，这条发给哪个聊天认不出来。请用聊天的编号指定。",
    away: (n, u, c) => "没发出去：" + n + " " + u + "，别打扰 TA。不急的事先记下，TA 回来那天会提醒用户：" + c + "。用户在这个会话里让你现在就发这一条，就在同一条命令的 -- 前面加 --now。",
  },
  ja: {
    paused: "送信していません。ユーザーがこのチャットを一時停止しています。式神アプリで再開できます。このセッションで今すぐ送るよう言われた場合は、同じコマンドの -- の前に --now を付けてください。",
    rests: (t) => "送信していません。ユーザーが今このチャットで発言したため、" + t + " までは本人が対応します。書く前に内容を確認してください。このセッションで今すぐ送るよう言われた場合は、同じコマンドの -- の前に --now を付けてください。",
    held: (id) => "まだ送信していません。このチャットへのメッセージは先にユーザーが確認します（" + id + "）。返事があると起こされます。承認されたら同じコマンドをもう一度実行してください。別の方法では送らないでください。",
    off: "送信していません。このチャットへのメッセージは先にユーザーの確認が必要ですが、当番が動いていません。このセッションで見せてください。",
    promise: (w) => "送信していません。ユーザーに代わって約束する内容が含まれています（" + w + "）。その部分を外すか、先にユーザーに確認してください。このセッションでこの文面に同意を得ている場合は、同じコマンドの -- の前に --now を付けてください。",
    denies: "送信していません。AI が書いていることを否定してはいけません。どう答えるかユーザーに確認してください。",
    which: "送信していません。一時停止中、または先に確認するチャットがあり、宛先を特定できません。チャットの ID で指定してください。",
    away: (n, u, c) => "送信していません。" + n + " さんは" + u + "です。連絡しないでください。急がない用件は控えておくと、復帰日にユーザーへ知らせます: " + c + "。このセッションで今すぐ送るよう言われた場合は、同じコマンドの -- の前に --now を付けてください。",
  },
  es: {
    paused: "No enviado: el usuario ha pausado este chat. Puede reanudarlo en la app Shikigami. Si en esta sesión te dijo que lo envíes ya, repite el comando con --now antes de --.",
    rests: (t) => "No enviado: el usuario acaba de escribir en este chat y lo lleva él hasta las " + t + ". Mira qué dijo antes de escribir. Si en esta sesión te dijo que lo envíes ya, repite el comando con --now antes de --.",
    held: (id) => "Aún no enviado: el usuario quiere ver antes los mensajes a este chat. Ya lo tiene (" + id + "). Su respuesta te despierta. Tras un sí, repite exactamente este comando. No lo envíes de otra forma.",
    off: "No enviado: el usuario quiere ver antes los mensajes a este chat y la guardia no está en marcha. Enséñaselo en esta sesión.",
    promise: (w) => "No enviado: promete algo en nombre del usuario (" + w + "). Dilo sin eso o pregúntale antes. Si en esta sesión aceptó justo esto, repite el comando con --now antes de --.",
    denies: "No enviado: nunca niegues que escribe una IA. Pregunta al usuario qué decir.",
    which: "No enviado: hay chats en pausa o que el usuario quiere ver antes, y no está claro a cuál va este. Indica el chat por su id.",
    away: (n, u, c) => "No enviado: " + n + " está " + u + ". No le molestes. Guarda lo que pueda esperar; el día que vuelva se le recuerda al usuario: " + c + ". Si en esta sesión te dijo que lo envíes ya, repite el comando con --now antes de --.",
  },
};

/** What sessions wrote through here, so that it is not taken for the user's own words. */
const wrotePath = (env: NodeJS.ProcessEnv, app: string) => join(platformDir(env, app), "wrote.json");
function wrote(env: NodeJS.ProcessEnv, app: string): string[] {
  try { const x: unknown = JSON.parse(readFileSync(wrotePath(env, app), "utf8")); return Array.isArray(x) ? x.filter((v): v is string => typeof v === "string") : []; } catch { return []; }
}
const print = (text: string) => textHash(text.replace(/\s+/g, ""));
/** Did a session write this through here? */
export const wroteHere = (env: NodeJS.ProcessEnv, app: string, text: string): boolean => wrote(env, app).includes(print(text));
function noteWrote(env: NodeJS.ProcessEnv, app: string, text: string): void {
  mkdirSync(platformDir(env, app), { recursive: true, mode: 0o700 });
  writeFileSync(wrotePath(env, app), JSON.stringify([print(text), ...wrote(env, app)].slice(0, 50)), { mode: 0o600 });
}

/** Under the user's account it looks like their own word: the daily report tells it apart by this. */
export const sessionSent = (app: ChatApp, sent: { id: string; chat: string; direct?: true }, env: NodeJS.ProcessEnv): void => recordSent(env, { ids: [sent.id], ...(sent.direct ? { to: app + ":" + sent.chat } : {}) });

/** When the user last wrote there themselves, within the time a chat stays theirs. */
async function spoke(P: ChatPlatform, run: CliRun, me: readonly string[], chat: string, ours: (id: string, text: string) => boolean, env: NodeJS.ProcessEnv, now: number): Promise<number | undefined> {
  const r = await P.source(run).listChat("user", chat, new Date(now - REST_MS).toISOString());
  if (!r.ok) return undefined; // then the send fails by itself, or it goes out as it did before
  const known = new Set(wrote(env, P.id));
  const own = r.value.messages.filter((m) => m.sender?.id !== undefined && me.includes(m.sender.id) && m.deleted !== true && m.msg_type !== "system");
  const at = own.filter((m) => { const text = String(m.content ?? ""); return unmark(text) === text && !known.has(print(text)) && !ours(String(m.message_id), text); }).map((m) => Number((m as { time?: number }).time ?? m.message_position)).filter((t) => t > now - REST_MS);
  return at.length > 0 ? Math.max(...at) : undefined;
}

/** Do they write there themselves, although they are on leave? Then they may be answered. */
async function writes(g: Gate, chat: string, id: string, since: number): Promise<boolean> {
  const r = await g.P.source(g.run).listChat("user", chat, new Date(since).toISOString());
  return r.ok && r.value.messages.some((m) => m.sender?.id === id && m.deleted !== true && Number((m as { time?: number }).time ?? m.message_position) >= since);
}

export interface Gate { P: ChatPlatform; lang: Locale; run: CliRun; kind: "send" | "reply"; args: readonly string[]; owner: string; me: () => Promise<readonly string[]>; now?: boolean; /** Of two accounts the one that is not the first. */ account?: string; /** The addresses of the session that runs this. */ self?: (env: NodeJS.ProcessEnv) => string[] }
/** Why this may not go out now; undefined: it may. */
export async function gate(g: Gate, env: NodeJS.ProcessEnv = process.env, main: () => Desk = () => new Desk(), running: () => boolean = receiverRunning, at = Date.now()): Promise<string | undefined> {
  const app = g.P.id as keyof typeof GOES, mine = g.account ?? "", dir = join(home(), mine ? app + "~" + mine : app), w = words[g.lang];
  if (!Object.hasOwn(GOES, app) || g.args.includes("--dry-run")) return undefined;
  // Another session has the whole chat. That holds without on-call too, and also for one sent with --now.
  let where: Goes | undefined;
  if (readState(env, g.P).watches.some((x) => x.sole !== undefined)) {
    where = await (await GOES[app]())(g.run, g.kind, g.args);
    const taken = takenBy(env, g.P, where, () => (g.self ?? whoAmI)(env), g.lang, at);
    if (taken !== undefined) return taken;
    // Having the whole chat gives no more rights: what on-call may not say there, its session may not either.
    if (where.chat !== undefined && handedTo(readState(env, g.P), where.chat, at) !== undefined) {
      if (deniesAi(where.text)) return w.denies;
      const hits = g.now ? [] : commitmentHits(where.text);
      if (hits.length > 0) return w.promise(hits.join(", "));
    }
  }
  if (!existsSync(join(dir, "desk.sqlite"))) return undefined;
  const desk = new Desk(undefined, dir);
  try {
    const p = desk.plan();
    if (!p) return undefined;
    const first = reviewed(desk), stopped = (desk.get("paused") ?? null) !== null, holds = (chat: string) => (desk.get("hold:" + chat) ?? null) !== null;
    const to = where ?? await (await GOES[app]())(g.run, g.kind, g.args);
    const known = [...Object.values(p.targets), ...desk.rooms().map((r) => r.target)], chat = to.chat ?? known.find((t) => to.person !== undefined && t.peer === to.person)?.chat;
    const resting = g.now ? [] : awayAll(env).filter((l) => appOf(l.who) === app && (app !== "wechat" || splitChat(l.who.slice(app.length + 1)).account === mine)), who = [to.person, known.find((t) => t.chat === chat && t.scope === "person")?.peer, chat];
    for (const l of resting) {
      const id = l.who.slice(app.length + 1);
      if (!(who.includes(id) || g.args.some((a) => a.includes(mine ? splitChat(id).chat : id))) || (chat !== undefined && (await writes(g, chat, id, Math.max(atClock(l.from), at - 86_400_000))))) continue;
      return w.away(l.name, untilText(l, g.lang), "shikigami " + app + " oncall away '" + l.name.replace(/'/g, "") + "' later '…'");
    }
    if (chat === undefined) {
      if (first.length > 0 || (!g.now && (stopped || p.excluded.some(holds)))) return w.which;
    } else {
      if (!g.now && (stopped || holds(chat) || (pausedChats(desk).includes(chat) && handedTo(readState(env, g.P), chat, at) !== undefined))) return w.paused;
      const texts = new Set(desk.get<string[] | null>("ours") ?? []), ids = new Set((desk.get<{ id: string }[] | null>("sent") ?? []).map((x) => x.id));
      const last = g.now ? undefined : await spoke(g.P, g.run, await g.me(), chat, (id, text) => ids.has(id) || texts.has(String(Bun.hash(text.replace(/\s+/g, "")))), env, at);
      if (last !== undefined) return w.rests(new Date(last + REST_MS).toTimeString().slice(0, 5));
      // In a trial nothing goes out unseen, also from a session that has the whole chat. One that nobody ever ended or chose does not count.
      if (first.includes(chat) || (desk.trial() && desk.get("untried") !== true && handedTo(readState(env, g.P), chat, at) !== undefined)) {
        if (!running()) return w.off;
        const got = await hold(main(), g.owner, { chat, title: known.find((t) => t.chat === chat)?.name || to.name || chat, text: to.text }, at);
        if (got !== "go") return w.held(got.id);
      }
    }
    noteWrote(env, g.P.id, to.text);
    return undefined;
  } finally { desk.db.close(); }
}
