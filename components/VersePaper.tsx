"use client";
import {useState} from "react";
import Link from "next/link";
import {UiText} from "./UiText";

export default function VersePaper({line,source,signedIn}:{line:string;source:string;signedIn:boolean}){
 const [turned,turn]=useState(false);
 return <section className="paper-stage">
  <button className="leaf-turn" type="button" aria-pressed={turned} onClick={()=>turn(!turned)}>
   <span className="leaf-sheet">
    <span className="leaf-side" aria-hidden={turned}>
     <small><UiText text="今日一签"/></small>
     <span className="leaf-line"><UiText text={line}/></span>
     <span className="leaf-hint"><UiText text="翻看出处"/>　↷</span>
    </span>
    <span className="leaf-side leaf-back" aria-hidden={!turned}>
     <small><UiText text="诗句出处"/></small>
     <span className="leaf-line"><UiText text={source}/></span>
     <span className="leaf-hint">↶　<UiText text="翻回诗句"/></span>
    </span>
   </span>
  </button>
  <Link className="leaf-gift" href={signedIn?"/desk?tab=verse":"/about"}><UiText text={signedIn?"夹叶赠友":"关于慢递局"}/>　→</Link>
 </section>
}
