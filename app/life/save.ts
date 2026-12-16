"use server";
import { db, waitDb } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { valid, type Item } from "./room";
export async function saveRoom(room: Item[]) {
  await waitDb();
  const me = await getSession();
  if (!me || !valid(room)) return false;
  await db.execute({
    sql: "INSERT INTO pastime_posts(id,kind,owner,body,created,hidden) VALUES(?,'room60',?,?,?,1) ON CONFLICT(id) DO UPDATE SET body=excluded.body,created=excluded.created WHERE owner=excluded.owner AND kind='room60'",
    args: ["room60:" + me.uid, me.uid, JSON.stringify(room), Date.now()],
  });
  return true;
}
