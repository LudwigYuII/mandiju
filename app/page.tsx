import {UiText} from "@/components/UiText";
import Link from "next/link";
import {db,waitDb} from "@/lib/db";
import {gateOnboard} from "@/lib/onboard";
import {dailyVerse} from "@/lib/desk-poems";
import {seasonalTheme} from "@/lib/seasonal-service";
import {siteDateKey,SITE_TIME_ZONE} from "@/lib/time";
export const dynamic="force-dynamic";

export default async function Home(){
 await waitDb();
 const me=await gateOnboard();
 const [line,source]=dailyVerse();
 const season=seasonalTheme();
 const draft=me&&(await db.execute({sql:"SELECT 1 FROM drafts WHERE user_id=? LIMIT 1",args:[me.uid]})).rows.length>0;
 const links=me?[
 ["信匣","展读来信，翻看往来","/mail"],
 ["鸿雁簿","读一篇小序，认识新笔友","/friends"],
 ["我的书斋","整理门庭，安放清玩","/study/"+encodeURIComponent(me.pen)]
 ]:[
 ["公共书页","读一封作者愿意分享的信","/letters"],
 ["岁时历","循节气，看看时令风物","/seasons"],
 ["初来此地","了解邀请与通信规则","/rules"]
 ];
 return <div className="folio">
 <section className="scroll-art">
 <Link href="/seasons" className="text-sm tracking-widest" title={SITE_TIME_ZONE}>{siteDateKey().replaceAll("-"," · ")}　<UiText text={season.term}/></Link>
 <h1><UiText text={me?"今日案头":"慢递局"}/></h1>
 <p>{me?<>{me.pen}<UiText text={draft?"，上回的草稿还在。":"，展信佳。"}/></>:<UiText text="一处凭邀请加入的中文书信雅集。"/>}</p>
 <div className="mt-7 flex items-center gap-6 text-sm">
 <Link className="ink-button" href={me?"/write":"/login"}><UiText text={me?(draft?"续写草稿":"提笔写信"):"登录入席"}/>　→</Link>
 <Link className="underline underline-offset-8" href={me?"/desk":"/letters"}><UiText text={me?"拾句入囊":"先读一封信"}/></Link>
 </div>
 </section>
 <div className="folio-links">{links.map(([title,caption,url])=><Link key={url} href={url}><h2><UiText text={title}/><span>↗</span></h2><p><UiText text={caption}/></p></Link>)}</div>
 <section className="verse-leaf"><div><small><UiText text="今日一签"/></small><p><UiText text={line}/></p><small><UiText text={source}/></small></div>
 <Link href={me?"/desk?tab=verse":"/about"}><UiText text={me?"夹叶赠友":"关于慢递局"}/> →</Link></section>
 <div className="flex flex-wrap justify-center gap-7 text-sm">{[["共读一页","/reading"],["赴一场雅集","/gatherings"],["手谈一局","/go"],["循墨云游","/travel"]].map(([label,url])=><Link key={url} href={url}><UiText text={label}/></Link>)}</div>
 </div>
}
