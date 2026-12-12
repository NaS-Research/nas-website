'use client';
import {useState} from 'react';
import Link from 'next/link';
import MemberHome from './MemberHome';
import {MemberPreviewProvider} from './MemberProvider';
const examples=[
 {path:'/research/pam50-technical-repeatability',item:{title:'PAM50 technical repeatability',type:'paper',sections:[]},saved:true,progress:{},notes:{},practices:{}},
 {path:'/learn/pharmacy/atlas',item:{title:'Human Atlas',type:'tool',sections:[]},saved:true,progress:{},notes:{},practices:{}},
];
export default function MemberPreview({learningIndex,readingIndex,learningRecommendations,watchSection,anatomyPreview,sampleLearning=[]}){
 const [empty,setEmpty]=useState(false);
 const [items,setItems]=useState(() => [
  ...sampleLearning.map((item, index) => {
   const firstSection = item.sections[0];
   return {path:item.path,item,saved:true,progress:index === 0 && firstSection
    ? {lastSection:firstSection,visited:[firstSection]} : {},notes:{},practices:{}};
  }),
  ...examples,
 ]);return <MemberPreviewProvider value={{status:'ready',items:empty?[]:items,message:'',saving:false,retry:()=>{},save:async(path,action,data)=>{if(action==='save')setItems(old=>old.map(i=>i.path===path?{...i,saved:data.saved}:i));return true;}}}><div className="workspace-preview-controls"><span>Design preview · Sample account</span><div><button aria-pressed={!empty} onClick={()=>setEmpty(false)}>With activity</button><button aria-pressed={empty} onClick={()=>setEmpty(true)}>New account</button></div></div><MemberHome watchSection={watchSection} anatomyPreview={anatomyPreview} learningIndex={learningIndex} readingIndex={readingIndex} learningRecommendations={learningRecommendations} displayName="Dalron" accountControls={<><span>Sample account</span><Link href="/workspace">About the workspace ↗</Link></>}/></MemberPreviewProvider>}