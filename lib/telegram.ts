import { request } from "node:https";
export type Entry = {
  receipt: string;
  name: string;
  attending: 0 | 1 | boolean;
  updatedAt: number;
  lease: number;
  messageId: number | null;
};
export type BotReply = {
  ok: boolean;
  result?: { message_id: number };
  description?: string;
  parameters?: { retry_after?: number };
};
type Post = (
  method: "sendMessage" | "editMessageText",
  body: Record<string, unknown>,
) => Promise<BotReply>;
export function message(row: Entry) {
  const name = row.name
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
  const status = row.attending
    ? "✅ <b>Kelaman</b>"
    : "❌ <b>Kela olmayman</b>";
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Tashkent",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  })
    .format(new Date(row.updatedAt))
    .replaceAll("/", ".");
  return [
    "🎄 <b>Eco Pharma · Yangi yil 2027</b>",
    "",
    "👤 <b>" + name + "</b>",
    status,
    "",
    "📅 30-dekabr 2026  ·  10:00–15:00",
    "📍 Dolce Vita  ·  eski Qamishbar",
    "",
    "<i>" +
      (row.messageId ? "✏️ Javob yangilandi" : "💌 Yangi javob") +
      "  ·  " +
      time +
      " (Toshkent)</i>",
  ].join("\n");
}
export function telegram(token: string): Post {
  return (method, body) =>
    new Promise((resolve, reject) => {
      const data = JSON.stringify(body);
      // Keep the token-bearing path out of fetch traces and log messages.
      const req = request(
        {
          hostname: "api.telegram.org",
          method: "POST",
          path: "/bot" + token + "/" + method,
          headers: {
            "Content-Type": "application/json",
            "Content-Length": Buffer.byteLength(data),
          },
          signal: AbortSignal.timeout(7000),
        },
        (res) => {
          let raw = "";
          res.setEncoding("utf8");
          res.on("data", (data) => (raw += data));
          res.on("error", () => reject(new Error("Telegram unavailable")));
          res.on("end", () => {
            try {
              resolve(JSON.parse(raw));
            } catch {
              reject(new Error("Telegram did not return JSON"));
            }
          });
        },
      );
      req.on("error", () => reject(new Error("Telegram unavailable")));
      req.end(data);
    });
}
export async function notify(row: Entry, channel: string, post: Post) {
  const body = {
    chat_id: channel,
    text: message(row),
    parse_mode: "HTML",
    link_preview_options: { is_disabled: true },
  };
  let result = row.messageId
    ? await post("editMessageText", { ...body, message_id: row.messageId })
    : await post("sendMessage", body);
  if (!result.ok && row.messageId) {
    if (result.description?.includes("message is not modified"))
      return { id: row.messageId };
    if (result.description?.includes("message to edit not found"))
      result = await post("sendMessage", body);
  }
  if (result.ok && result.result?.message_id)
    return { id: result.result.message_id };
  return { delay: result.parameters?.retry_after || 30 };
}
