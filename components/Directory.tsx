"use client";
import {useEffect,useRef,useState} from "react";
import {usePathname} from "next/navigation";
import Link from "next/link";
import {UiText} from "./UiText";

export default function Directory({study}:{study:string}){
 const groups=[
 [["今日案头","/"],["园中闲事","/life"],["诗囊","/desk"],["今日签","/desk?tab=verse"],["水墨滤镜","/desk?tab=ink"],["岁时历","/seasons"],["设置","/settings"]],
 [["写一封信","/write"],["信匣","/mail"],["笔友与鸿雁簿","/friends"],["尺牍集","/letterbooks"],["花笺","/flower-paper"],["邮票册","/stamps"]],
 [["万象谱","/fengya"],["文渊阁","/fengya?tab=read"],["古籍与典故","/fengya?tab=books"],["随身书卷","/pocket/read.html"],["翰墨台","/fengya?tab=write"],["私人文集","/volumes"],["我的书斋",study],["布置书斋","/study/edit"],["拜帖与赠答","/visits"],["博古架","/pastimes?tab=shelf"]],
 [["赴雅集","/gatherings"],["曲水流觞","/lanting"],["公共书页","/letters"],["同题","/topics"],["唱和卷","/literature"],["共读","/reading"],["季刊","/journal"]],
 [["品茗","/life?tab=tea"],["焚香","/life?tab=scent"],["制印题画","/life"],["雅戏馆","/pastimes/hall"],["故人游","/pastimes/hall#su"],["云游","/travel"],["围棋","/go"],["雪夜访戴","/snow"],["同在一处","/quiet"],["雅戏与收藏","/pastimes"]]
 ];
 const [open,set]=useState(-1), nav=useRef<HTMLElement>(null);
 const path=usePathname();
 useEffect(()=>set(-1),[path]);
 useEffect(()=>{
 function outside(e:Event){if(!nav.current?.contains(e.target as Node))set(-1)}
 document.addEventListener("pointerdown",outside);
 return ()=>document.removeEventListener("pointerdown",outside)
 },[]);
 return <nav ref={nav} className="directory" aria-label="全站导航" onBlur={e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))set(-1)}} onKeyDown={e=>{if(e.key==="Escape"&&open>=0){nav.current?.querySelectorAll("button")[open]?.focus();set(-1)}}}>
 {["案头","尺牍","书斋","雅集","闲游"].map((name,i)=><div key={name}>
 <button type="button" aria-expanded={open===i} onClick={()=>set(open===i?-1:i)}><UiText text={name}/></button>
 {open===i&&<div className="index-sheet">{groups[i].map(([label,url])=><Link key={label} href={url} onClick={()=>set(-1)}><UiText text={label}/></Link>)}</div>}
 </div>)}
 </nav>
}
