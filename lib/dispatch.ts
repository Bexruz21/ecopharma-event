import { notify, telegram, type Entry } from "./telegram.ts";

export async function storeRequest(path: "javob" | "outbox", data: object) {
  const url = process.env.RSVP_STORE_URL?.trim();
  const key = process.env.RSVP_SYNC_SECRET?.trim();
  if (!url || !key) throw new Error("RSVP storage unavailable");
  const endpoint = new URL("/api/" + path, url);
  if (endpoint.protocol !== "https:" && endpoint.hostname !== "127.0.0.1")
    throw new Error("Invalid storage connection");
  return fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + key,
    },
    cache: "no-store",
    body: JSON.stringify(data),
    redirect: "error",
    signal: AbortSignal.timeout(8000),
  });
}
async function outbox(data: object) {
  const res = await storeRequest("outbox", data);
  if (!res.ok) throw new Error("Outbox unavailable");
  return res.json() as Promise<{ row?: Entry; done?: boolean }>;
}
let running: Promise<void> | null = null,
  lastRun = 0;
export async function flush(force = false) {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const channel = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !channel || !process.env.RSVP_SYNC_SECRET) return;
  if (running) {
    await running;
    if (!force) return;
  }
  if (!force && Date.now() - lastRun < 60000) return;
  if (running) return running;
  lastRun = Date.now();
  const drain = async () => {
    const post = telegram(token),
      start = Date.now();
    for (let i = 0; i < 12 && Date.now() - start < 26500; i++) {
      const { row } = await outbox({ action: "claim" });
      if (!row) break;
      const ref = {
        receipt: row.receipt,
        lease: row.lease,
        updatedAt: row.updatedAt,
      };
      const result = await notify(row, channel, post);
      if (!result.id) {
        await outbox({ ...ref, action: "release", delay: result.delay });
        console.warn(
          "RSVP notification deferred. Check bot access to the channel.",
        );
        break;
      }
      await outbox({ ...ref, action: "ack", messageId: result.id });
      await new Promise((resolve) => setTimeout(resolve, 1050));
    }
  };
  running = drain()
    .catch(() => {
      console.warn("RSVP delivery deferred. The outbox retains the response.");
    })
    .finally(() => {
      running = null;
    });
  return running;
}
