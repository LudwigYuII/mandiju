import { room } from "../../pastimes/hall/room";
export async function POST(req: Request) {
  const headers = { "Cache-Control": "private, no-store" };
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    req.headers.get("sec-fetch-site") === "cross-site"
  )
    return new Response(null, { status: 403, headers });
  const data = await req.json().catch(() => null);
  if (
    typeof data?.code !== "string" ||
    !/^[a-f0-9]{18}$/.test(data.code) ||
    !Number.isSafeInteger(data.rev)
  )
    return new Response(null, { status: 400, headers });
  const next = await room("read", data.code, -1, data.rev);
  return next === "unchanged"
    ? new Response(null, { status: 204, headers })
    : Response.json(next, { headers });
}
