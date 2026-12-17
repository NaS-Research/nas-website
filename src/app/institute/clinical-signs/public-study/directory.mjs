
import {clinicalCase} from './case.mjs';
export function initDirectory(root){
const records=Object.freeze([clinicalCase]);
const base='/institute/clinical-signs';
const $=s=>root.querySelector(s);
const form=$('#directory-filters'), search=$('#search'),area=$('#area'),type=$('#type'),results=$('#results');
for(const [picker,key] of [[area,'region'],[type,'type']]){
 for(const value of [...new Set(records.map(x=>x[key]))].sort())picker.add(new Option(value,value));
}
const params=new URL(location.href).searchParams;
const tabSearchKey='nas-clinical-signs-search-v1';
try{if(!search.value)search.value=(sessionStorage.getItem(tabSearchKey)??'').slice(0,120);}catch{}
search.maxLength=120;
area.value=params.get('area')??'';type.value=params.get('type')??'';
const normalized=s=>s.toLocaleLowerCase().normalize('NFKD').replace(/\p{Mark}/gu,'');
function current(){
 const next=new URLSearchParams();
 if(area.value)next.set('area',area.value);if(type.value)next.set('type',type.value);
 return next;
}
function makeCard(item,next){
 const link=document.createElement('a');link.className='result-card';
 const url=new URLSearchParams(next);url.set('case',item.id);link.href=base+'?'+url;
 const body=document.createElement('div'), meta=document.createElement('div'),h=document.createElement('h2'),p=document.createElement('p'),cta=document.createElement('span');
 meta.className='result-meta';meta.textContent=item.region+' · '+item.type;
 h.textContent=item.title;p.textContent=item.summary;cta.className='result-action';cta.textContent=item.media.type==='motion'?'Compare movement ↗':'View example ↗';
 body.append(meta,h,p,cta);link.append(body);return link;
}
function render(){
 const next=current(), query=normalized(search.value.trim());
 try{sessionStorage.setItem(tabSearchKey,search.value);}catch{}
 history.replaceState(history.state,'',base+(next.size?'?'+next:''));
 const matches=records.filter(r=>(!area.value||r.region===area.value)&&(!type.value||r.type===type.value)&&query.split(/\s+/).every(q=>normalized([r.title,r.region,r.type,r.system,r.definition,...r.aliases].join(' ')).includes(q)));
 results.replaceChildren(...matches.map(r=>makeCard(r,next)));
 $('#result-status').textContent=matches.length+' '+(matches.length===1?'example':'examples');
 $('#empty').hidden=matches.length!==0;
}
form.addEventListener('submit',e=>{e.preventDefault();render();});
form.addEventListener('input',render);
$('#clear').addEventListener('click',()=>{search.value='';area.selectedIndex=0;type.selectedIndex=0;search.focus();render();});
render();


}
