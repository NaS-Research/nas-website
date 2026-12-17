"use client";

import {useEffect,useState} from "react";
import {createPortal} from "react-dom";
import ArticleBookmarkButton from "@/components/member/ArticleBookmarkButton";
import {useArticleDockVisibility} from "@/components/research/ArticleDockVisibility";

const key="nas:unlisted-article-bookmark:the-milky-way-collection";
export default function UnlistedArticleBookmark(){
 const dock=useArticleDockVisibility();
 const [ready,setReady]=useState(false),[saved,setSaved]=useState(false),[message,setMessage]=useState("");
 useEffect(()=>{
  try{setSaved(localStorage.getItem(key)==="1");}catch{}
  setReady(true);
  function sync(event){if(event.key===key)setSaved(event.newValue==="1");}
  window.addEventListener("storage",sync);
  return ()=>window.removeEventListener("storage",sync);
 },[]);
 if(!ready)return null;
 const hidden=dock.active&&!dock.visible;
 function toggle(){
  const next=!saved;
  try{
   if(next)localStorage.setItem(key,"1");else localStorage.removeItem(key);
   setMessage(next?"Article bookmarked in this browser.":"Article bookmark removed.");
  }catch{setMessage("Browser storage is unavailable. This bookmark is only for this visit.");}
  setSaved(next);
 }
 return createPortal(<aside className="personal-tools personal-tools--article" data-unlisted-article-bookmark
  data-reading-dock-visible={dock.active?dock.visible:undefined} inert={hidden} aria-hidden={hidden} aria-label="Article bookmark">
   <ArticleBookmarkButton saved={saved} onClick={toggle} privatePreview/>
   <span className="sr-only" role="status">{message}</span>
 </aside>,document.body);
}
