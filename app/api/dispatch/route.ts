import { after } from "next/server";
import { flush } from "@/lib/dispatch";
export const maxDuration = 60;
export async function POST(request: Request) {
  const key = process.env.RSVP_SYNC_SECRET;
  if (!key || request.headers.get("authorization") !== "Bearer " + key)
    return new Response(null, { status: 403 });
  after(() => flush(true));
  return new Response(null, { status: 202 });
}
