
export function isSafeStudioSourceHref(href){
 if(typeof href!=='string'||href.length>700||!href.startsWith('https://')||/[\s\\\x00-\x1f\x7f]/u.test(href))return false;
 try{
  const url=new URL(href);
  return url.protocol==='https:'&&!url.username&&!url.password&&!url.port
   && /^(?:[a-z0-9-]+\.)+[a-z]{2,}$/i.test(url.hostname)
   && !/\.(?:localhost|local|internal|test|invalid|example|onion)$/i.test(url.hostname);
 }catch{return false;}
}

const text=(value,max)=>typeof value==='string'&&value.trim().length>0&&value===value.trim()&&value.length<=max&&!/[\x00-\x1f\x7f]/u.test(value);
const fields=(value,names)=>value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).sort().join(',')===[...names].sort().join(',');
const normal=s=>s.normalize('NFKC').toLowerCase().replace(/\s+/gu,' ').trim();
const shape=['subtitle','watchFor','facts','observed','illustrated','sources'];

export function validateStudioModelInformation(entries,expectedIds){
 if(!Array.isArray(entries))throw new TypeError('Studio information uses keyed entries.');
 const records=Object.create(null);
 for(const tuple of entries){
  if(!Array.isArray(tuple)||tuple.length!==2)throw new TypeError('Malformed Studio model information entry.');
  const [id,record]=tuple;
  if(typeof id!=='string'||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)||Object.hasOwn(records,id))throw new TypeError(`Invalid or duplicate Studio model information ID: ${id}`);
  if(!fields(record,shape)||!text(record.subtitle,180)||!text(record.watchFor,260)||!text(record.observed,650)||!text(record.illustrated,650)
    ||normal(record.observed)===normal(record.illustrated))throw new TypeError(`${id}: invalid model information scopes`);
  if(!Array.isArray(record.facts)||record.facts.length<3||record.facts.length>4)throw new TypeError(`${id}: expected 3–4 cited facts`);
  const labels=new Set(),values=new Set();
  const frozenFacts=record.facts.map(fact=>{
   if(!fields(fact,['label','value','sourceHref'])||!text(fact.label,85)||!text(fact.value,170)||!isSafeStudioSourceHref(fact.sourceHref))throw new TypeError(`${id}: invalid fact or source URL`);
   const label=normal(fact.label),value=normal(fact.value);
   if(labels.has(label)||values.has(value))throw new TypeError(`${id}: duplicate fact: ${fact.label}`);
   labels.add(label);
   values.add(value);
   return Object.freeze({...fact});
  });
  if(!Array.isArray(record.sources)||!record.sources.length||record.sources.length>8)throw new TypeError(`${id}: expected 1–8 source links`);
  const urls=new Set();
  const frozenSources=record.sources.map(source=>{
   if(!fields(source,['label','href'])||!text(source.label,145)||!isSafeStudioSourceHref(source.href))throw new TypeError(`${id}: invalid source row`);
   const href=new URL(source.href).href;
   if(urls.has(href))throw new TypeError(`${id}: duplicate source URL: ${source.href}`);
   urls.add(href);
   return Object.freeze({...source});
  });
  if(frozenFacts.some(fact=>!urls.has(new URL(fact.sourceHref).href)))throw new TypeError(`${id}: fact citation omitted from sources`);
  records[id]=Object.freeze({...record,facts:Object.freeze(frozenFacts),sources:Object.freeze(frozenSources)});
 }
 if(expectedIds!==undefined){
  if(!Array.isArray(expectedIds)||new Set(expectedIds).size!==expectedIds.length)throw new TypeError('Published Studio registry IDs must be unique.');
  const actual=Object.keys(records),expected=new Set(expectedIds);
  const missing=expectedIds.filter(id=>!Object.hasOwn(records,id));
  const unexpected=actual.filter(id=>!expected.has(id));
  if(missing.length||unexpected.length)throw new TypeError(`Studio model info coverage: missing [${missing.join(', ')}]; extra [${unexpected.join(', ')}]`);
 }
 return Object.freeze(records);
}
