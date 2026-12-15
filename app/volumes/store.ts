import { db } from "@/lib/db";
import { randomUUID } from "node:crypto";
// Separate, hidden record kinds. No draft or private letter is ever imported.
const access = `b.kind='volume50' AND b.hidden=1 AND
(b.owner=? OR EXISTS(SELECT 1 FROM pastime_posts m
 WHERE m.kind='scribe50' AND m.parent=b.id AND m.hidden=1 AND m.owner=? AND m.marked=1))
AND (b.owner=? OR NOT EXISTS(SELECT 1 FROM user_blocks x JOIN pastime_posts m ON m.parent=b.id AND m.kind='scribe50' AND m.marked=1
WHERE (x.blocker_id=? AND x.blocked_id=m.owner) OR (x.blocked_id=? AND x.blocker_id=m.owner)))
AND NOT EXISTS(SELECT 1 FROM user_blocks x WHERE (x.blocker_id=? AND x.blocked_id=b.owner) OR (x.blocked_id=? AND x.blocker_id=b.owner))
AND EXISTS(SELECT 1 FROM public_users u WHERE u.id=b.owner AND u.banned=0)
AND EXISTS(SELECT 1 FROM public_users u WHERE u.id=? AND u.banned=0)`;
const ids = (uid: string) => Array<string>(8).fill(uid);
export async function shelf(uid: string, id: string) {
  const books = (
    await db.execute({
      sql: `SELECT b.id,b.title,b.owner,b.answer FROM pastime_posts b WHERE ${access} ORDER BY b.created DESC`,
      args: ids(uid),
    })
  ).rows;
  const invites = (
    await db.execute({
      sql: `SELECT b.id,b.title,u.pen_name FROM pastime_posts b JOIN pastime_posts m ON b.id=m.parent JOIN public_users u ON u.id=b.owner WHERE m.owner=? AND m.kind='scribe50' AND m.marked=0 AND m.hidden=1 AND b.kind='volume50' AND b.hidden=1 AND u.banned=0 AND NOT EXISTS(SELECT 1 FROM user_blocks WHERE (blocker_id=? AND blocked_id=b.owner) OR (blocked_id=? AND blocker_id=b.owner))`,
      args: [uid, uid, uid],
    })
  ).rows;
  const book = books.find((b) => b.id === id);
  const pages = book
    ? (
        await db.execute({
          sql: `SELECT p.id,p.title,p.body,p.owner,p.answer,u.pen_name FROM pastime_posts p JOIN public_users u ON u.id=p.owner JOIN pastime_posts b ON b.id=p.parent WHERE p.kind='page50' AND p.hidden=1 AND p.marked=0 AND b.id=? AND u.banned=0 AND ${access} ORDER BY CASE p.answer WHEN '序' THEN 0 WHEN '题跋' THEN 2 ELSE 1 END,p.created,p.id`,
          args: [id, ...ids(uid)],
        })
      ).rows
    : [];
  return { books, invites, book, pages };
}
export async function amend(uid: string, fd: FormData) {
  const val = (k: string) => String(fd.get(k) ?? "").trim();
  const op = val("op"),
    title = val("title"),
    body = val("body"),
    kind = val("kind"),
    id = val("id");
  if (title.length > 60 || body.length > 12000 || id.length > 64) return null;
  const uuid = randomUUID(),
    now = Date.now();
  if (op === "create" && title && ["松烟", "朱砂", "青瓷"].includes(kind)) {
    const r = await db.execute({
      sql: "INSERT INTO pastime_posts(id,kind,owner,title,body,answer,hidden,created) SELECT ?,'volume50',?,?,'',?,1,? WHERE EXISTS(SELECT 1 FROM public_users WHERE id=? AND banned=0)",
      args: [uuid, uid, title, kind, now, uid],
    });
    return r.rowsAffected ? uuid : null;
  }
  if (!id) return null;
  if (op === "invite" && title) {
    const r = await db.execute({
      sql: `INSERT OR IGNORE INTO pastime_posts(id,kind,owner,parent,body,created,hidden)
 SELECT 'scribe:'||b.id||':'||u.id,'scribe50',u.id,b.id,'',?,1 FROM pastime_posts b JOIN public_users u ON u.pen_name=? AND u.banned=0
 WHERE b.id=? AND b.owner=? AND u.id<>? AND ${access} AND EXISTS(SELECT 1 FROM friends f WHERE f.status='accepted' AND ((f.requester_id=b.owner AND f.addressee_id=u.id) OR (f.requester_id=u.id AND f.addressee_id=b.owner))) AND NOT EXISTS(SELECT 1 FROM user_blocks x WHERE (x.blocker_id=b.owner AND x.blocked_id=u.id) OR (x.blocked_id=b.owner AND x.blocker_id=u.id))`,
      args: [now, title, id, uid, uid, ...ids(uid)],
    });
    return r.rowsAffected ? id : null;
  }
  if (op === "accept" || op === "decline") {
    const r = await db.execute({
      sql: `UPDATE pastime_posts SET marked=? WHERE kind='scribe50' AND hidden=1 AND owner=? AND parent=? AND marked=0 AND EXISTS(SELECT 1 FROM pastime_posts b WHERE b.id=? AND b.kind='volume50' AND b.hidden=1 AND NOT EXISTS(SELECT 1 FROM user_blocks x WHERE (x.blocker_id=b.owner AND x.blocked_id=?) OR (x.blocked_id=b.owner AND x.blocker_id=?)))`,
      args: [op === "accept" ? 1 : 2, uid, id, id, uid, uid],
    });
    return r.rowsAffected ? (op === "accept" ? id : "") : null;
  }
  if (
    op === "append" &&
    body &&
    title &&
    ["序", "诗词", "连载", "随笔", "游记", "题跋"].includes(kind)
  ) {
    const r = await db.execute({
      sql: `INSERT INTO pastime_posts(id,kind,owner,parent,title,body,answer,created,hidden) SELECT ?,'page50',?,b.id,?,?,?,?,1 FROM pastime_posts b WHERE b.id=? AND ${access}`,
      args: [uuid, uid, title, body, kind, now, id, ...ids(uid)],
    });
    return r.rowsAffected ? id : null;
  }
  if (op === "withdraw") {
    const r = await db.execute({
      sql: "UPDATE pastime_posts SET marked=1 WHERE id=? AND kind='page50' AND owner=? AND parent=? AND hidden=1 AND marked=0",
      args: [val("page"), uid, id],
    });
    return r.rowsAffected ? id : null;
  }
  return null;
}
