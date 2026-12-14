import type {Client} from "@libsql/client";
export async function openStudies(db:Pick<Client,"execute">,uid:string,now=Date.now()){
 return (await db.execute({
 sql:`SELECT u.pen_name,p.public_intro FROM study_profiles p
 JOIN public_users u ON u.id=p.owner_id
 WHERE u.id<>? AND u.banned=0 AND COALESCE(u.retreat_until,0)<=?
 AND p.visits_closed=0 AND p.directory_open=1
 AND NOT EXISTS(SELECT 1 FROM user_blocks b WHERE
 (b.blocker_id=? AND b.blocked_id=u.id) OR (b.blocked_id=? AND b.blocker_id=u.id))
 ORDER BY random() LIMIT 6`,
 args:[uid,now,uid,uid]
 })).rows;
}
