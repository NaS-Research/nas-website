'use client';

import Image from 'next/image';
import Link from 'next/link';
import {useEffect, useRef, useState} from 'react';
import styles from './ConditionsIndex.module.css';

export default function ConditionsIndex({items:initialItems, libraryHref}) {
  // Preserve this page's order if another part of the workspace refreshes.
  const [items] = useState(initialItems);
  const [view, setView] = useState(() => ({
    current:items[0]?.slug,
    previous:null
  }));
  const wanted = useRef(view.current);
  const ready = useRef(new Set());
  const hover = useRef(null);
  useEffect(()=>()=>clearTimeout(hover.current),[]);
  const [missing, setMissing] = useState({});
  const controls = useRef([]);
  if (!items.length) return null;
  const current = items.find(item=>item.slug===view.current) || items[0];

  // The caption, destination, and image change together after the cover decodes.
  function display(slug) {
    setView(old=>old.current===slug ? old : {current:slug, previous:old.current});
  }
  function select(slug) {
    clearTimeout(hover.current);
    wanted.current = slug;
    if (ready.current.has(slug)) display(slug);
  }
  function loaded(slug) {
    ready.current.add(slug);
    if (wanted.current===slug) display(slug);
  }
  function preview(event, slug) {
    if (event.pointerType!=='mouse') return;
    clearTimeout(hover.current);
    hover.current = setTimeout(()=>select(slug),110);
  }

  function navigate(event, i) {
    const n = items.length;
    const next = {ArrowDown:(i+1)%n, ArrowRight:(i+1)%n, ArrowUp:(i+n-1)%n,
      ArrowLeft:(i+n-1)%n, Home:0, End:n-1}[event.key];
    if (next === undefined || event.ctrlKey || event.altKey || event.metaKey) return;
    event.preventDefault();
    controls.current[next].focus({preventScroll:true});
    controls.current[next].scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
    select(items[next].slug);
  }

  return <section className={styles.atlas} id="conditions-library" aria-labelledby="conditions-library-heading">
    <h2 id="conditions-library-heading">Conditions Library</h2>
    <Link className={styles.explore} href={libraryHref} prefetch={false}>Explore Conditions Library</Link>

    <ul className={styles.index} aria-label="Preview a condition">
      {items.map(({slug, name, href, cover},i) =>
        <li key={slug} data-current={slug===current.slug}
          onPointerEnter={event=>preview(event,slug)} onPointerLeave={()=>clearTimeout(hover.current)}>
          <button type="button" aria-label={'Preview '+name} aria-pressed={slug===current.slug}
            aria-controls="conditions-illustration" ref={el=>{controls.current[i]=el}}
            onClick={()=>select(slug)} onKeyDown={event=>navigate(event,i)}>
            <span className={styles.mini} aria-hidden="true">
              {missing[slug] ? name[0] : <Image src={cover} width={80} height={80} unoptimized alt=""/>}
            </span>
          </button>
          <Link href={href} prefetch={false} onFocus={()=>select(slug)}>{name}</Link>
        </li>)}
    </ul>

    <Link className={styles.study} id="conditions-illustration" href={current.href}
      prefetch={false} aria-label={'Open '+current.name}>
      <span className={styles.plate} aria-hidden="true">
        {items.map(({slug, cover, category})=>
          <span key={slug} className={styles.layer} data-active={slug===current.slug} data-previous={slug===view.previous}>
            {missing[slug] ? <span className={styles.fallback}>{category}</span> :
              <Image alt="" src={cover} fill unoptimized
                onLoad={()=>loaded(slug)}
                onError={()=>{setMissing(old=>({...old,[slug]:true}));loaded(slug)}}/>}
          </span>)}
      </span>
      <span className={styles.captions} aria-live="polite" aria-atomic="true">
        {items.map(({slug, name, summary})=>
          <span key={slug} className={styles.caption} aria-hidden={slug!==current.slug}>
            <strong>{name}</strong>
            <span>{summary}</span>
          </span>)}
      </span>
    </Link>
  </section>;
}
