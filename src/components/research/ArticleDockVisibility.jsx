"use client";
import {createContext,useContext,useEffect,useState} from 'react';
import {usePathname} from 'next/navigation';
import {observeArticleDocks} from '@/lib/articleDockVisibility.mjs';
import './article-docks.css';
import {PATH as respiratoryPath} from '@/app/learn/respiratory/catalog.mjs';
import {PATH as albuterolPath} from '@/app/learn/albuterol/catalog.mjs';
const Context=createContext({active:false,visible:true});
export const useArticleDockVisibility=()=>useContext(Context);
export default function ArticleDockVisibility({children}){
 const path=usePathname();
 const pending=path.startsWith('/research/')||path==="/institute/heart"||path===respiratoryPath||path===albuterolPath||path==="/institute/withdrawal-reflex"||path.startsWith('/institute/pharmacy/');
 const [state,setState]=useState({path,active:pending,visible:!pending});
 useEffect(()=>{
  if(!pending){setState({path,active:false,visible:true});return;}
  return observeArticleDocks(window,document,next=>setState(old=>old.path===path&&old.active===next.active&&old.visible===next.visible?old:{path,...next}));
 },[path,pending]);
 const value=state.path===path?state:{active:pending,visible:!pending};
 return <Context.Provider value={value}>{children}</Context.Provider>;
}
