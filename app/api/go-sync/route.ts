import { waitDb, db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { readGame } from "@/lib/go-service";

export async function POST(req: Request) {
  const headers = { "Cache-Control": "private, no-store" };
  const reply = (status: number) => new Response(null, { status, headers });
  if (
    req.headers.get("sec-fetch-site") === "cross-site" ||
    !req.headers.get("content-type")?.startsWith("application/json")
  )
    return reply(403);
  const data = await req.json().catch(() => null);
  if (
    typeof data?.id !== "string" ||
    data.id.length > 100 ||
    !data.id ||
    !Number.isSafeInteger(data.revision)
  )
    return reply(400);
  await waitDb();
  const user = await getSession();
  const game = user && (await readGame(db, data.id, user.uid));
  if (!game) return reply(404);
  return reply(Number(game.revision) === data.revision ? 204 : 200);
}
