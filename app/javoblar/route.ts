export function GET() {
  const store = process.env.RSVP_STORE_URL;
  if (!store) return new Response(null, { status: 404 });
  return Response.redirect(new URL("/javoblar", store), 307);
}
