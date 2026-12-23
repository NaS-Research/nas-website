'use client';

import Link from 'next/link';
import {useLearningRows} from '@/components/learn/LearningSession';
import {useMember} from '@/components/member/MemberProvider';
import {workspaceLists} from '@/lib/member/presentation.mjs';
import styles from './account.module.css';

export default function SavedItems({userId,learningModules}) {
  const member = useMember();
  const [learning] = useLearningRows();

  if (member?.status === 'loading' || !learning) return <p role="status">Loading saved items…</p>;
  if (!member?.authenticated || member.userId!==userId) return <p role="status">Sign in to see your saved items.</p>;
  const bookmarks = workspaceLists(member.items).saved.map(({item,path}) => ({href:path,title:item.title}));
  const lessons = (learning.userId===userId ? learning.rows ?? [] : []).filter(row=>row.saved).flatMap(row=>{
    const module = learningModules.find(item=>item.href==='/institute/'+row.module);
    return module ? [{href:row.href,title:module.title}] : [];
  });
  const items = [...new Map([...bookmarks,...lessons].map(item=>[item.href.split(/[?#]/,1)[0],item])).values()];
  const unavailable = member.status === 'error' || learning.error;
  return <>
    {unavailable && <p role="status">Some saved items are unavailable. Refresh to try again.</p>}
    {items.length ? <ul className={styles.items}>{items.map(({href,title})=><li key={href}><Link href={href}>{title}</Link></li>)}</ul>
      : !unavailable && <p>Save research or a lesson to find it here.</p>}
  </>;
}
