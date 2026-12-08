import Link from "next/link";
import { redirect } from "next/navigation";
import { db, waitDb } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { dailyVerse } from "@/lib/desk-poems";
import { UiText, UiTextarea } from "@/components/UiText";
import { giveVerse, pouchAction } from "./actions";
import Ink from "./ink";

export default async function Desk({searchParams}:{searchParams:Promise<{tab?:string;draw?:string;status?:string}>}) {
  await waitDb();
  const me=await getSession();
  if (!me) redirect("/login");
  const query=await searchParams;
  const tab=query.tab==="verse"||query.tab==="ink"?query.tab:"pouch";
  const [line,source]=dailyVerse();
  const items=tab==="pouch"?(await db.execute({
    sql:"SELECT id,body FROM verse_pouch WHERE owner_id=? ORDER BY created_at DESC,id LIMIT 200",
    args:[me.uid],
  })).rows:[];
  const drawn=tab==="pouch"&&query.draw==="1"?(await db.execute({
    sql:"SELECT id,body FROM verse_pouch WHERE owner_id=? ORDER BY random() LIMIT 3",
    args:[me.uid],
  })).rows:[];
  const seed=drawn.map(row=>String(row.id)).join(",");
  return <section className="mx-auto max-w-3xl space-y-7">
    <nav className="flex flex-wrap gap-5">
      {([["pouch","诗囊"],["verse","今日签"],["ink","水墨滤镜"]] as const).map(([id,label])=><Link href={"/desk?tab="+id} key={id} aria-current={tab===id?"page":undefined} className={tab===id?"underline underline-offset-4":""}><UiText text={label}/></Link>)}
    </nav>
    <h1 className="text-3xl"><UiText text={tab==="pouch"?"诗囊":tab==="verse"?"今日签":"水墨滤镜"}/></h1>
    {query.status&&<p role="status"><UiText text={query.status==="ok"?(tab==="verse"?"今日签已赠出。":"已保存。"):"操作未完成，请核对所填内容或对方的赠答设置。"}/></p>}
    {tab==="pouch"&&<>
      <form action={pouchAction} className="card space-y-4 p-6">
        <input type="hidden" name="op" value="add"/>
        <label className="block"><UiText text="仅本人可见的碎句"/><UiTextarea name="body" required maxLength={300} rows={3} className="input mt-2 block w-full"/></label>
        <button className="btn"><UiText text="收进诗囊"/></button>
      </form>
      {items.length>0&&<form method="get"><input type="hidden" name="draw" value="1"/><button className="btn-ghost"><UiText text="抽三句"/></button></form>}
      {drawn.length>0&&<article className="card space-y-4 p-6">
        {drawn.map(row=><p key={String(row.id)} className="whitespace-pre-wrap break-words">{String(row.body)}</p>)}
        <Link href={"/literature/new?pouch="+encodeURIComponent(seed)} className="underline"><UiText text="带入唱和卷"/></Link>
      </article>}
      {items.map(row=><article key={String(row.id)} className="space-y-3 border-b pb-4">
        <p className="whitespace-pre-wrap break-words">{String(row.body)}</p>
        <form action={pouchAction}>
          <input type="hidden" name="op" value="remove"/><input type="hidden" name="id" value={String(row.id)}/>
          <button className="btn-ghost text-sm"><UiText text="移除这句"/></button>
        </form>
      </article>)}
    </>}
    {tab==="verse"&&<>
      <blockquote className="card space-y-4 p-8"><p className="text-2xl">{line}</p><footer className="text-sm text-ink-soft">{source}</footer></blockquote>
      <form action={giveVerse} className="space-y-4">
        <input type="hidden" name="send_key" value={crypto.randomUUID()}/>
        <label className="block"><UiText text="笔友雅号"/> <input name="peer" className="input" maxLength={40} required/></label>
        <button className="btn"><UiText text="把今日签夹在落叶里相赠"/></button>
      </form>
    </>}
    {tab==="ink"&&<Ink/>}
  </section>;
}
