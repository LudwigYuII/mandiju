"use server";
import { randomBytes } from "node:crypto";
import { db, waitDb } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { fresh, view, advance, type Display } from "./engine";

export type Snapshot = {
  code: string;
  seat: number;
  ready: boolean;
  rev: number;
  game: Display;
};
export async function room(
  op: "create" | "join" | "read" | "play",
  code: string,
  index = -1,
  version = -1,
  power = 0,
  angle = 0,
): Promise<Snapshot | null> {
  await waitDb();
  const me = await getSession();
  if (!me || typeof code !== "string" || !Number.isInteger(index)) return null;
  const uid = me.uid,
    now = Date.now(),
    cutoff = now - 86400000;
  if (
    op !== "read" &&
    !(
      await rateLimit("hall:" + op + ":" + uid, op === "create" ? 5 : 50, 60000)
    ).ok
  )
    return null;
  if (op === "create") {
    if (index < 0 || index > 9) return null;
    code = randomBytes(9).toString("hex");
    await db.execute({
      sql: "DELETE FROM pastime_posts WHERE kind='hall37' AND hidden=1 AND created<?",
      args: [cutoff],
    });
    await db.execute({
      sql: "INSERT INTO pastime_posts(id,kind,owner,body,created,hidden) VALUES(?,'hall37',?,?,?,1)",
      args: ["hall:" + code, uid, JSON.stringify(fresh(index)), now],
    });
  }
  if (!/^[a-f0-9]{18}$/.test(code)) return null;
  const id = "hall:" + code;
  const permitted = `NOT EXISTS(SELECT 1 FROM user_blocks WHERE (blocker_id=? AND blocked_id=?) OR (blocker_id=? AND blocked_id=?))`;
  if (op === "join") {
    await db.execute({
      sql: `UPDATE pastime_posts SET parent=?,marked=marked+1 WHERE id=? AND kind='hall37' AND hidden=1 AND parent='' AND json_extract(body,'$.id')=? AND owner<>? AND created>=? AND NOT EXISTS(SELECT 1 FROM user_blocks x WHERE (x.blocker_id=pastime_posts.owner AND x.blocked_id=?) OR (x.blocked_id=pastime_posts.owner AND x.blocker_id=?)) AND EXISTS(SELECT 1 FROM public_users u WHERE u.id=pastime_posts.owner AND u.banned=0)`,
      args: [uid, id, index, uid, cutoff, uid, uid],
    });
  }
  const row = (
    await db.execute({
      sql: "SELECT owner,parent,body,marked FROM pastime_posts WHERE id=? AND kind='hall37' AND hidden=1 AND created>=? AND (owner=? OR parent=?)",
      args: [id, cutoff, uid, uid],
    })
  ).rows[0];
  if (!row) return null;
  const seat = row.owner === uid ? 0 : 1,
    peer = String(seat ? row.owner : row.parent),
    ready = !!peer;
  if (
    ready &&
    !(
      await db.execute({
        sql:
          "SELECT 1 FROM public_users WHERE id=? AND banned=0 AND " + permitted,
        args: [peer, uid, peer, peer, uid],
      })
    ).rows.length
  )
    return null;
  let state: ReturnType<typeof fresh> = JSON.parse(String(row.body)),
    rev = Number(row.marked);
  if (op === "play" && ready && seat === state.turn && rev === version) {
    try {
      state = advance(state, index, power, angle);
    } catch {
      return null;
    }
    const update = await db.execute({
      sql:
        "UPDATE pastime_posts SET body=?,marked=marked+1 WHERE id=? AND kind='hall37' AND marked=? AND " +
        permitted,
      args: [JSON.stringify(state), id, rev, uid, peer, peer, uid],
    });
    if (!update.rowsAffected) return null;
    rev++;
  }
  const game = view(state);
  if (!ready || seat !== game.turn) {
    game.buttons = [];
    if (game.id === 4) game.detail = "";
  }
  return { code, seat, ready, rev, game };
}
