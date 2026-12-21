import {conditions,searchConditions} from './catalog.mjs';
import {getClinicalExample} from '../clinical-signs/public-study/directory.mjs';

export const categories = [...new Set(conditions.map(c=>c.category))].sort();
const signMap = new Map();
const associations = new Map();
for (const c of conditions) {
  const ids = new Set();
  for (const item of [...c.signs,c.association]) {
    if (!item?.href) continue;
    const id = new URLSearchParams(item.href.split('?')[1]).get('case');
    const sign = getClinicalExample(id);
    if (!sign) continue;
    ids.add(id);
    signMap.set(id,sign.title);
  }
  associations.set(c.slug,ids);
}
export const signNames = [...signMap.values()].sort();
export const orderOptions = [['title','Alphabetical (A–Z)'],['title-desc','Alphabetical (Z–A)'],['category','Category (A–Z)']];
const valid = (v,options,fallback='')=>options.includes(v)?v:fallback;
export function readFilters(params={}) {
  return {
    q:typeof params.q==='string'?params.q.slice(0,100):'',
    category:valid(params.category,categories),
    sign:valid(params.sign,signNames),
    sort:valid(params.sort,orderOptions.map(([id])=>id),'title'),
    view:valid(params.view,['grid','compact','preview'],'grid'),
  };
}
export function resultsFor(state) {
  const {q,category,sign,sort}=readFilters(state);
  const found=searchConditions(q).filter(c=>
    (!category||category===c.category) &&
    (!sign||[...associations.get(c.slug)].some(id=>signMap.get(id)===sign)));
  if (sort==='title-desc') found.reverse();
  if (sort==='category') found.sort((a,b)=>a.category.localeCompare(b.category)||a.name.localeCompare(b.name));
  return found;
}
