// `shikigami whatsapp …`: message wake for WhatsApp on the shared command layer (src/wake-cli.ts), as one of the user's
// linked devices.
import { detectLang, type Locale } from "../../i18n.ts";
import { sendMessages } from "../../i18n-send.ts";
import { wakeMessages } from "../../i18n-wake.ts";
import { sentAt } from "../../local-time.ts";
import { WAKE_SPEC, wakeCommand, wakeCommands, type Sent, type WakeCli } from "../../wake-cli.ts";
import type { Goes } from "../oncall-gate.ts";
import { closedSessions } from "../side-faults.ts";
import type { CliRun } from "../types.ts";
import { ME, splitWhatsappId, WHATSAPP_CHAT, WHATSAPP_CHAT_RE, WHATSAPP_GROUP_RE, whatsappChatSource } from "./chat.ts";
import { whatsappSetup } from "./connect.ts";
import { listenWhatsapp } from "./listen.ts";
import { PER_DAY, PER_HOUR, SAME_TEXT, type Hold } from "./pace.ts";
import { post } from "./send.ts";
import { linkedOnce, wacliPath, wacliRunner } from "./wacli.ts";

export const WHATSAPP_SPEC = WAKE_SPEC;

const names = {
  id: "whatsapp", name: { en: "WhatsApp", zh: "WhatsApp", ja: "WhatsApp", es: "WhatsApp" }, cli: "wacli",
  install: {
    en: "connect WhatsApp in a terminal of your own: shikigami whatsapp connect (docs/platforms.md, \"WhatsApp\")",
    zh: "先在你自己的终端里连接：shikigami whatsapp connect，见 docs/platforms.zh-CN.md 的 WhatsApp 一节",
    ja: "自分のターミナルで接続してください: shikigami whatsapp connect。docs/platforms.md の WhatsApp を参照",
    es: "conecta WhatsApp en tu propia terminal: shikigami whatsapp connect; ver WhatsApp en docs/platforms.md",
  },
  login: { en: "shikigami whatsapp connect", zh: "shikigami whatsapp connect", ja: "shikigami whatsapp connect", es: "shikigami whatsapp connect" },
  idHint: {
    en: "a WhatsApp message id: <chat>/<id>, e.g. 15550100001@s.whatsapp.net/3EB0A1B2C3",
    zh: " WhatsApp 消息号（<chat>/<id>，例如 15550100001@s.whatsapp.net/3EB0A1B2C3）",
    ja: "WhatsApp のメッセージ ID（<chat>/<id>、例: 15550100001@s.whatsapp.net/3EB0A1B2C3）",
    es: "un identificador de mensaje de WhatsApp (<chat>/<id>, p. ej. 15550100001@s.whatsapp.net/3EB0A1B2C3)",
  },
  passThrough: "--chat <id> --text <text>  (reply: --reply-to <chat>/<id> --text <text>)",
};

interface Why { stranger: string; hour(at: string): string; day(at: string): string; same: string }
const why: Record<Locale, Why> = {
  en: {
    stranger: "not sent: there is no earlier conversation with this chat, and Shikigami does not write to strangers in WhatsApp. Tell your user, who can write first",
    hour: (at) => "not sent: " + PER_HOUR + " messages went out within an hour, and more could get the account restricted. Keep the text, tell your user, and send it after " + at,
    day: (at) => "not sent: " + PER_DAY + " messages went out within a day, and more could get the account restricted. Keep the text, tell your user, and send it after " + at,
    same: "not sent: the same text already went to " + SAME_TEXT + " chats today, and circulars get accounts banned. Show the text to your user, who can send it by hand",
  },
  zh: {
    stranger: "没有发出：和这个会话以前没聊过，式神不在 WhatsApp 里主动发给陌生人。请告诉用户，由本人先发",
    hour: (at) => "没有发出：一小时内已发 " + PER_HOUR + " 条，再多账号可能被限制。留着这段话，告诉用户，" + at + " 之后再发",
    day: (at) => "没有发出：一天内已发 " + PER_DAY + " 条，再多账号可能被限制。留着这段话，告诉用户，" + at + " 之后再发",
    same: "没有发出：同一段话今天已经发给 " + SAME_TEXT + " 个会话，群发容易被封号。把这段话给用户看，由本人手动发",
  },
  ja: {
    stranger: "送信していません: このチャットとは以前のやり取りがなく、Shikigami は WhatsApp で知らない相手には送りません。ユーザーに伝え、本人から先に送ってもらってください",
    hour: (at) => "送信していません: 1 時間に " + PER_HOUR + " 件送っており、これ以上はアカウントが制限されるおそれがあります。文面を残してユーザーに伝え、" + at + " 以降に送ってください",
    day: (at) => "送信していません: 1 日に " + PER_DAY + " 件送っており、これ以上はアカウントが制限されるおそれがあります。文面を残してユーザーに伝え、" + at + " 以降に送ってください",
    same: "送信していません: 同じ文面を今日すでに " + SAME_TEXT + " 件のチャットに送りました。一斉送信はアカウント停止の原因になります。文面をユーザーに見せ、本人が手で送ってください",
  },
  es: {
    stranger: "no se ha enviado: no hay conversación anterior con este chat y Shikigami no escribe a desconocidos en WhatsApp. Díselo a tu usuario, que puede escribir primero",
    hour: (at) => "no se ha enviado: ya salieron " + PER_HOUR + " mensajes en una hora y más podrían restringir la cuenta. Guarda el texto, díselo a tu usuario y envíalo después de " + at,
    day: (at) => "no se ha enviado: ya salieron " + PER_DAY + " mensajes en un día y más podrían restringir la cuenta. Guarda el texto, díselo a tu usuario y envíalo después de " + at,
    same: "no se ha enviado: el mismo texto ya fue hoy a " + SAME_TEXT + " chats, y los envíos masivos hacen que bloqueen cuentas. Enseña el texto a tu usuario, que puede enviarlo a mano",
  },
};
export const sayStranger = (lang: Locale): string => why[lang].stranger;
/** Why a text was kept back, for whoever wrote it. */
export const sayHold = (h: Hold, lang: Locale): string => (h.why === "same" ? why[lang].same : why[lang][h.why](sentAt(h.until ?? 0).trim().slice(1, -1)));

export function sendFlags(args: string[], T = sendMessages(detectLang())): { ok: true; flags: Map<string, string>; dryRun: boolean } | { ok: false; error: string } {
  const flags = new Map<string, string>();
  let dryRun = false;
  for (let i = 0; i < args.length; i++) {
    const a = args[i]!;
    if (a === "--dry-run") { dryRun = true; continue; }
    if (!["--chat", "--text", "--reply-to"].includes(a)) return { ok: false, error: T.unknownFlag(a) };
    const v = args[i + 1];
    if (v === undefined) return { ok: false, error: T.needsValue(a) };
    flags.set(a.slice(2), v);
    i++;
  }
  return { ok: true, flags, dryRun };
}

/** Where a send or a reply goes, without sending. */
export async function goes(_run: CliRun, kind: "send" | "reply", args: readonly string[]): Promise<Goes> {
  const parsed = sendFlags([...args]), flags = parsed.ok ? parsed.flags : new Map<string, string>(), text = flags.get("text") ?? "";
  const chat = kind === "reply" ? splitWhatsappId(flags.get("reply-to") ?? "")?.chat : flags.get("chat");
  return { ...(chat !== undefined && WHATSAPP_CHAT_RE.test(chat) ? { chat, ...(WHATSAPP_GROUP_RE.test(chat) ? {} : { person: chat }) } : {}), text };
}

/** Send as you; reply quotes the message. No retry: one without a clear answer may have gone out. Exit 4: kept back. */
export async function send(run: CliRun, kind: "send" | "reply", args: string[], lang: Locale = detectLang(), env: NodeJS.ProcessEnv = process.env, sleep?: (ms: number) => Promise<void>): Promise<Sent | null> {
  const T = sendMessages(lang), parsed = sendFlags(args, T);
  const fail = (message: string, code = 2) => { console.error("shikigami whatsapp: " + message); process.exitCode = code; return null; };
  if (!parsed.ok) return fail(parsed.error);
  const { flags, dryRun } = parsed, text = flags.get("text"), given = flags.get("chat");
  if (text === undefined || text.trim() === "") return fail(T.required("--text"));
  const target = kind === "reply" ? splitWhatsappId(flags.get("reply-to") ?? "") : null;
  if (kind === "reply" && target === null) return fail(T.requiredReply("--reply-to <chat>/<id>"));
  if (kind === "reply" && given !== undefined) return fail(T.replyChat);
  if (kind === "send" && flags.has("reply-to")) return fail(T.useReply);
  if (kind === "send" && (given === undefined || !WHATSAPP_CHAT_RE.test(given))) return fail(T.required("--chat <id>"));
  const chat = target?.chat ?? given!;
  if (dryRun) { console.log(JSON.stringify({ dry_run: true, chat, reply_to: target?.id ?? null, text })); return null; }
  let reply: { id: string; sender?: string } | undefined;
  if (target) {
    // In a group WhatsApp wants to know whose message is quoted.
    const r = await whatsappChatSource(run).lookup!("user", [flags.get("reply-to")!]);
    if (!r.ok) return fail(T.failed("reply", r.error.message), 1);
    if (r.value[0] === undefined) return fail(T.unreadable(flags.get("reply-to")!, "?"), 1);
    reply = { id: target.id, sender: r.value[0].sender?.id };
  }
  const r = await post(run, { chat, text, reply }, env, sleep);
  if (!r.ok) {
    if ("held" in r) return fail(sayHold(r.held, lang), 4);
    if ("stranger" in r) return fail(sayStranger(lang), 4);
    if ("unsent" in r) return fail(T.failed(kind, r.unsent.message), 1);
    return fail(T.noAnswer("WhatsApp", r.unclear.message || "timeout", "shikigami whatsapp watch <chat>/<id>"), 3);
  }
  console.log(JSON.stringify({ ok: true, chat, id: r.id, reply_to: target?.id ?? null }));
  return { id: r.id, chat, as: "user", position: null, thread: null, ...(WHATSAPP_GROUP_RE.test(chat) ? {} : { direct: true as const }) };
}

export function whatsappWake(lang: Locale): WakeCli {
  return {
    platform: WHATSAPP_CHAT,
    L: wakeMessages(lang, names),
    // Not connected counts as not there: installing wacli alone is not enough.
    binary: (env) => (linkedOnce(env) ? wacliPath(env) : null),
    runner: (bin, env) => wacliRunner(bin, env),
    selfIds: async () => ({ user: ME }),
    ...closedSessions("whatsapp", lang, async () => ({ user: ME })),
    sent: async (sent, env) => (await import("../oncall-gate.ts")).sessionSent("whatsapp", sent, env),
    may: async ({ env, ...c }) => (await import("../oncall-gate.ts")).gate({ ...c, P: WHATSAPP_CHAT, lang, me: async () => [ME] }, env),
    listen: (c) => listenWhatsapp(c),
    send: (run, kind, args, env) => send(run, kind, args, lang, env),
  };
}

export async function cmdWhatsapp(parsed: { positional: string[]; flags: Map<string, string | true> }, lang: Locale, env: NodeJS.ProcessEnv = process.env): Promise<void> {
  if (["connect", "disconnect", "chats", "read"].includes(parsed.positional[0] ?? "") && parsed.flags.size === 0) return whatsappSetup(parsed.positional, lang, env);
  if (parsed.positional[0] === "oncall" && parsed.flags.size === 0) return (await import("../oncall-whatsapp.ts")).whatsappOncall(parsed.positional.slice(1), (explicit) => { const cli = whatsappWake(lang); return wakeCommands(cli).resolveOwner(explicit, cli.L, env); });
  return wakeCommand(whatsappWake(lang), parsed, env);
}
