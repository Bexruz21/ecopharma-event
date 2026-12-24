import test from "node:test";
import assert from "node:assert/strict";
import { message, notify } from "../lib/telegram.ts";
import { normalize, validName, eventStart, eventEnd } from "../lib/rsvp.ts";
const row = {
  name: "G‘ayrat O‘ktamov",
  attending: 1,
  updatedAt: Date.parse("2026-12-24T08:01:00Z"),
  lease: 1,
  receipt: "private",
  messageId: null,
};
test("Uzbek names and time window", () => {
  assert.equal(normalize("  O‘tkir    Xo‘jayev "), "O‘tkir Xo‘jayev");
  for (const name of [row.name, "Азиза Холматова", "Oʻgʻiloy", "Ra'no"])
    assert.ok(validName(name));
  for (const name of ["", "  ", "<b>Bob</b>", "=cmd", "1234"])
    assert.ok(!validName(name));
  assert.equal(eventEnd - eventStart, 5 * 3600000);
  assert.equal(new Date(eventStart).toISOString(), "2026-12-30T05:00:00.000Z");
});
test("Post formatted message in Tashkent time without exposing receipt", async () => {
  const res = await notify(row, "-100test", async (method, b) => {
    assert.equal(method, "sendMessage");
    assert.equal(b.chat_id, "-100test");
    assert.equal(b.parse_mode, "HTML");
    assert.match(b.text, /✅ <b>Kelaman/);
    assert.match(b.text, /24.12.2026, 13:01/);
    assert.ok(!b.text.includes(row.receipt));
    return { ok: true, result: { message_id: 31 } };
  });
  assert.equal(res.id, 31);
  assert.match(message({ ...row, name: "<b>X</b>" }), /&lt;b&gt;X/);
});
test("Change the original post when attendance changes", async () => {
  const res = await notify(
    { ...row, messageId: 42, attending: 0 },
    "channel",
    async (method, b) => {
      assert.equal(method, "editMessageText");
      assert.equal(b.message_id, 42);
      assert.match(b.text, /Kela olmayman/);
      return { ok: true, result: { message_id: 42 } };
    },
  );
  assert.equal(res.id, 42);
});
test("No duplicate after identical edit and respect Telegram retry hint", async () => {
  const unchanged = await notify({ ...row, messageId: 5 }, "x", async () => ({
    ok: false,
    description: "message is not modified",
  }));
  assert.equal(unchanged.id, 5);
  const delayed = await notify(row, "x", async () => ({
    ok: false,
    parameters: { retry_after: 61 },
  }));
  assert.equal(delayed.delay, 61);
});
test("Recreate a removed channel post just once", async () => {
  const calls = [];
  const res = await notify({ ...row, messageId: 5 }, "x", async (method) => {
    calls.push(method);
    return calls.length === 1
      ? { ok: false, description: "message to edit not found" }
      : { ok: true, result: { message_id: 99 } };
  });
  assert.deepEqual(calls, ["editMessageText", "sendMessage"]);
  assert.equal(res.id, 99);
});
