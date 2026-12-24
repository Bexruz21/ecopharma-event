import { after } from "next/server";
import { normalize, validName, eventEnd } from "@/lib/rsvp";
import { flush, storeRequest } from "@/lib/dispatch";
export const maxDuration = 60;
export const runtime = "nodejs";
function answer(body: object, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}
export async function POST(request: Request) {
  const fail = (status: number) =>
    answer(
      { error: "Javob yuborilmadi. Birozdan so‘ng qayta urinib ko‘ring." },
      status,
    );
  const origin = request.headers.get("origin");
  if (
    (origin && origin !== new URL(request.url).origin) ||
    request.headers.get("sec-fetch-site") === "cross-site"
  )
    return fail(403);
  if (
    !request.headers.get("content-type")?.startsWith("application/json") ||
    Number(request.headers.get("content-length")) > 2048
  )
    return fail(400);
  const body = await request.json().catch(() => null);
  if (
    typeof body?.token !== "string" ||
    !/^[0-9a-f]{64}$/.test(body.token) ||
    body.website
  )
    return fail(400);
  const { token, action } = body;
  if (action !== "answer" && action !== "check") return fail(400);
  const query: {
    token: string;
    action: string;
    name?: string;
    attending?: boolean;
  } = { token, action };
  if (action === "answer") {
    if (Date.now() >= eventEnd)
      return answer({ error: "Javob berish muddati tugadi." }, 409);
    if (
      typeof body.name !== "string" ||
      !validName(normalize(body.name)) ||
      typeof body.attending !== "boolean"
    )
      return fail(400);
    query.name = normalize(body.name);
    query.attending = body.attending;
  }
  try {
    const res = await storeRequest("javob", query);
    if (!res.ok) return fail(503);
    const data = await res.json();
    if (action === "answer" && !data.response) return fail(503);
    if (action === "answer") after(() => flush(true));
    return answer({
      response: data.response
        ? { name: data.response.name, attending: data.response.attending }
        : null,
    });
  } catch {
    return fail(503);
  }
}
