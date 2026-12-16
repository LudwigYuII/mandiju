import Park from "./life/Park";
import {readFileSync} from "node:fs"
import {Day} from "./fengya/Day";
import {classics} from "./fengya/atlas";
import "./fengya/fy.css";
import VersePaper from "@/components/VersePaper";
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
 const day=siteDateKey()
 const ordinal=Math.floor(Date.parse(day)/86400000)
 let poem=classics[10+ordinal%8]
 try{
   const calendar:string[][]=JSON.parse(readFileSync(process.cwd()+"/.canghai/daily.json","utf8"))
   if(calendar.length)poem=calendar[ordinal%calendar.length]
 }catch{/* Local dev without the corpus uses the original daily selection. */}
 const personal=me?(await db.execute({sql:`SELECT
 EXISTS(SELECT 1 FROM letters WHERE recipient_id=? AND deliver_at<=?) mail,
 EXISTS(SELECT 1 FROM literary_members WHERE user_id=? AND status='invited') invitation,
 EXISTS(SELECT 1 FROM pastime_posts WHERE owner=? AND kind='scribe50' AND hidden=1 AND marked=0) books,
 (SELECT json_extract(body,'$.id') FROM pastime_posts WHERE kind='hall37' AND hidden=1 AND (owner=? OR parent=?) AND created>? AND json_extract(body,'$.over')='' ORDER BY created DESC LIMIT 1) game`,
 args:[me.uid,Date.now(),me.uid,me.uid,me.uid,me.uid,Date.now()-86400000]})).rows[0]:null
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
 <Park study={me?"/study/"+encodeURIComponent(me.pen)+"#inner":"/login"} month={Number(day.slice(5,7))}/>
 {personal&&<div className="fy"><div className="ribbon">
 {!!personal.mail&&<Link href="/mail"><UiText text="展读来信"/></Link>}
 {!!personal.invitation&&<Link href="/literature"><UiText text="查看唱和邀约"/></Link>}
 {!!personal.books&&<Link href="/volumes"><UiText text="合著邀请"/></Link>}
 {personal.game!=null&&<Link href={"/pastimes/hall#resume"+Number(personal.game)}><UiText text="回到未完的棋局与雅戏"/></Link>}
 </div></div>}
 <Day day={day} term={season.term} quote={poem}/>
 <div className="fy"><div className="ribbon">{[["万象谱","/fengya"],["文渊阁","/fengya?tab=read"],["翰墨台","/fengya?tab=write"],["私人文集","/volumes"],["雅戏馆","/pastimes/hall"]].map(([label,url])=><Link key={url} href={url}><UiText text={label}/></Link>)}</div></div>
 <div className="folio-links">{links.map(([title,caption,url])=><Link key={url} href={url}><h2><UiText text={title}/><span>↗</span></h2><p><UiText text={caption}/></p></Link>)}</div>
 <VersePaper line={line} source={source} signedIn={!!me}/>
 <div className="desk-paths">{[["共读一页","/reading"],["赴一场雅集","/gatherings"],["手谈一局","/go"],["循墨云游","/travel"]].map(([label,url])=><Link key={url} href={url}><UiText text={label}/></Link>)}</div>
 </div>
}
