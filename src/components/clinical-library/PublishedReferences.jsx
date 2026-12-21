import {libraryRelations,canFollowModule} from '@/lib/clinical-relations/server';
import styles from './PublishedReferences.module.css';

const labels = {module:'Learning Library',sign:'Clinical Signs',symptom:'Symptoms',condition:'Conditions Library'};
export default async function PublishedReferences({from,exclude = []}) {
  let items=libraryRelations().related(from,{member:true}).filter(item=>!exclude.includes(item.href));
  if(items.some(item=>item.kind==='module') && !await canFollowModule()) items=items.filter(item=>item.kind!=='module');
  if(!items.length) return null;
  return <nav className={'nas-shell '+styles.related} aria-label="Also in the library">
    <h2>Also in the library</h2>
    <ul>{items.map(item=><li key={item.href}><a href={item.href}>
      <small>{labels[item.kind]}</small>{item.name}
    </a></li>)}</ul>
  </nav>;
}
