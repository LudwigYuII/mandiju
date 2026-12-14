import Link from "next/link";
import Seal from "./Seal";
import NotificationBell from "./NotificationBell";
import {UiText} from "./UiText";
import Directory from "./Directory";
import {getSession} from "@/lib/auth";
import {waitDb} from "@/lib/db";

export default async function Header(){
 await waitDb();
 const me=await getSession();
 return <header className="station">
  <div className="station-bar">
   <Link href="/" className="flex items-center gap-2 tracking-widest"><Seal char="慢" size={32}/><UiText text="慢递局"/></Link>
   <Directory study={me?"/study/"+encodeURIComponent(me.pen):"/login"}/>
   <div className="flex items-center gap-3">{me&&<NotificationBell/>}<Link className="ink-button" href={me?"/write":"/login"}><UiText text={me?"写信":"登录"}/></Link></div>
  </div>
 </header>
}
