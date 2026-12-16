"use server";
import { randomBytes } from "node:crypto";
import { db, waitDb } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { start, step, type Scroll } from "./stream";
export type Seat = { game: Scroll; seat: number; rev: number; code: string };
export async function stream(
  op: string,
  code: string,
  rev = -1,
  text = "",
): Promise<Seat | null | "same" | "retry"> {
  if (
    !["start", "join", "read", "write", "page", "pass", "close"].includes(op) ||
    typeof code !== "string" ||
    typeof text !== "string" ||
    text.length > 120 ||
    !Number.isSafeInteger(rev)
  )
    return null;
  await waitDb();
  const user = await getSession();
  if (!user) return null;
  const uid = user.uid,
    now = Date.now(),
    expiry = now - 86400000;
  if (
    op !== "read" &&
    !(
      await rateLimit(
        "stream:" + op + ":" + uid,
        op === "start" ? 5 : 40,
        60000,
      )
    ).ok
  )
    return null;
  if (op === "start") {
    code = randomBytes(12).toString("hex");
    const game = start();
    await db.execute({
      sql: "DELETE FROM pastime_posts WHERE kind='stream80' AND hidden=1 AND created<?",
      args: [expiry],
    });
    await db.execute({
      sql: "INSERT INTO pastime_posts(id,kind,owner,body,created,hidden) VALUES(?,'stream80',?,?,?,1)",
      args: [
        "stream:" + code,
        uid,
        JSON.stringify({ users: [uid], game }),
        now,
      ],
    });
    return { game, seat: 0, rev: 0, code };
  }
  if (!/^[a-f0-9]{24}$/.test(code)) return null;
  const id = "stream:" + code;
  if (op === "close") {
    const r = await db.execute({
      sql: "DELETE FROM pastime_posts WHERE id=? AND kind='stream80' AND owner=? AND hidden=1",
      args: [id, uid],
    });
    return r.rowsAffected ? "same" : null;
  }
  const safe = `NOT EXISTS (SELECT 1 FROM json_each(body,'$.users') u LEFT JOIN public_users a ON a.id=u.value WHERE a.id IS NULL OR a.banned<>0)
 AND NOT EXISTS(SELECT 1 FROM user_blocks WHERE blocker_id IN (SELECT value FROM json_each(body,'$.users') UNION SELECT ?) AND blocked_id IN (SELECT value FROM json_each(body,'$.users') UNION SELECT ?))`;
  const row = (
    await db.execute({
      sql: `SELECT body,marked FROM pastime_posts WHERE id=? AND kind='stream80' AND hidden=1 AND created>=? AND ${safe}`,
      args: [id, expiry, uid, uid],
    })
  ).rows[0];
  if (!row) return null;
  let { users, game }: { users: string[]; game: Scroll } = JSON.parse(
    String(row.body),
  );
  const n = Number(row.marked);
  let seat = users.indexOf(uid);
  if (seat < 0) {
    if (op !== "join" || users.length >= 6 || game.turn > 0) return null;
    seat = users.length;
    users.push(uid);
    game.seats = users.length;
  } else {
    if (op === "read" || op === "join")
      return op === "read" && n === rev ? "same" : { game, seat, rev: n, code };
    if (rev !== n) return "retry";
    const next = step(game, seat, op, text);
    if (!next || game.seats < 2) return null;
    game = next;
  }
  const r = await db.execute({
    sql: `UPDATE pastime_posts SET body=?,marked=marked+1 WHERE id=? AND kind='stream80' AND hidden=1 AND marked=? AND created>=? AND ${safe}`,
    args: [JSON.stringify({ users, game }), id, n, expiry, uid, uid],
  });
  return r.rowsAffected ? { game, seat, rev: n + 1, code } : "retry";
}
