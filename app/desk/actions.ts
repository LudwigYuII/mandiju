"use server";

import { redirect } from "next/navigation";
import { db, waitDb } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { plainText } from "@/lib/study-policy";
import { studyMutation } from "@/lib/study-service";
import { dailyVerse } from "@/lib/desk-poems";
import { rateLimit } from "@/lib/rate-limit";

export async function pouchAction(form: FormData) {
  await waitDb();
  const me = await getSession();
  if (!me) redirect("/login");
  const op = form.get("op");
  let success = false;
  try {
    if (op === "remove") {
      const removed = await db.execute({
        sql: "DELETE FROM verse_pouch WHERE id=? AND owner_id=?",
        args: [String(form.get("id") || ""), me.uid],
      });
      success = removed.rowsAffected === 1;
    } else if (op === "add") {
      const body = plainText(form.get("body"), 300, 1);
      const saved = await db.execute({
        sql: "INSERT INTO verse_pouch SELECT ?,?,?,? WHERE (SELECT count(*) FROM verse_pouch WHERE owner_id=?)<200",
        args: [crypto.randomUUID(), me.uid, body, Date.now(), me.uid],
      });
      success = saved.rowsAffected === 1;
    }
  } catch {}
  redirect("/desk?tab=pouch&status=" + (success ? "ok" : "invalid"));
}

export async function giveVerse(form: FormData) {
  await waitDb();
  const me = await getSession();
  if (!me) redirect("/login");
  let success = false;
  if ((await rateLimit("verse-gift:" + me.uid, 12, 60000)).ok) {
    try {
      const pen = plainText(form.get("peer"), 40, 1);
      const peer = (await db.execute({ sql: "SELECT id FROM public_users WHERE pen_name=? AND banned=0", args: [pen] })).rows[0];
      if (peer) {
        const [line, source] = dailyVerse();
        await studyMutation(db, me.uid, "gift", {
          target: String(peer.id), kind: "leaf", note: "今日签 · " + line + " " + source,
          send_key: String(form.get("send_key") || ""),
        });
        success = true;
      }
    } catch {}
  }
  redirect("/desk?tab=verse&status=" + (success ? "ok" : "invalid"));
}
