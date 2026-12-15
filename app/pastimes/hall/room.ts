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
  chosen = -1,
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
      args: ["hall:" + code, uid, JSON.stringify(fresh(index, chosen)), now],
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
  if (game.id === 3) game.previous = state.playerShots?.[seat] ?? null;
  if (!ready || seat !== game.turn) {
    game.buttons = [];
    if (game.id === 4) game.detail = "";
  }
  return { code, seat, ready, rev, game };
}

// Never enumerate other people's open invitations. Re-check membership on read and play.
export async function recentRooms(id: number) {
  await waitDb();
  const user = await getSession();
  if (!user || !Number.isInteger(id) || id < 0 || id > 9) return [];
  const uid = user.uid;
  const result = await db.execute({
    sql: `SELECT p.id,p.created,p.parent,p.owner,
json_extract(p.body,'$.turn') AS turn, json_extract(p.body,'$.over') AS result
FROM pastime_posts p
WHERE p.kind='hall37' AND p.hidden=1 AND p.created>?
AND (p.owner=? OR p.parent=?) AND json_extract(p.body,'$.id')=?
AND NOT EXISTS(SELECT 1 FROM user_blocks x WHERE
(x.blocker_id=p.owner AND x.blocked_id=p.parent) OR
(x.blocker_id=p.parent AND x.blocked_id=p.owner))
AND NOT EXISTS(SELECT 1 FROM public_users u WHERE u.id IN (p.owner,p.parent) AND u.banned<>0)
ORDER BY p.created DESC LIMIT 8`,
    args: [Date.now() - 86400000, uid, uid, id],
  });
  return result.rows.map((r) => ({
    code: String(r.id).slice(5),
    expires: Number(r.created) + 86400000,
    status: r.result
      ? "已结束"
      : !r.parent
        ? "待客入席"
        : Number(r.turn) === Number(r.owner !== uid)
          ? "轮到你"
          : "等对方落手",
  }));
}
