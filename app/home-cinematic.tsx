'use client';

import {useEffect, useRef, useState} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {upazilaNames} from '../lib/areas';
import cine from './home-cinematic.module.css';
import styles from './portal.module.css';

const scenes = [
  {img: '/march-image', width: 1536, height: 1009, alt: 'দাউদকান্দিতে স্থানীয় জনসমাগম ও কার্যক্রমের দৃশ্য', kicker: 'দাউদকান্দি ও মেঘনা', title: 'মানুষ · সম্প্রদায় · এলাকা', text: 'দাউদকান্দি ও মেঘনার সংবাদ, নেতৃত্ব, কর্মসূচি ও এলাকার আপডেট — এক জায়গায়।'},
  {img: '/leaders-image', width: 1536, height: 1152, alt: 'স্থানীয় নেতৃত্বের দলীয় ছবি', kicker: 'পরিচিতি', title: 'স্থানীয় নেতৃত্ব', text: 'দায়িত্বশীল ও নেতৃবৃন্দের পরিচিতি।'},
];

export function ScrollJourney() {
  const wrapRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0;
    const update = () => {
      raf = 0;
      const total = el.offsetHeight - window.innerHeight;
      const progress = total > 0 ? Math.max(0, -el.getBoundingClientRect().top / total) : 0;
      setActive(Math.min(scenes.length - 1, Math.floor(progress * scenes.length)));
    };
    const onScroll = () => {
      if (!motion.matches && !raf) raf = requestAnimationFrame(update);
    };
    const onMotion = () => {
      setOn(!motion.matches);
      onScroll();
    };
    onMotion();
    motion.addEventListener('change', onMotion);
    window.addEventListener('scroll', onScroll, {passive: true});
    window.addEventListener('resize', onScroll);
    return () => {
      motion.removeEventListener('change', onMotion);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return <section ref={wrapRef} className={`${cine.journey} ${on ? cine.journeyOn : ''}`} aria-label="কুমিল্লা–১ পরিচিতি">
    <div className={cine.journeySticky}>
      {scenes.map((scene, index) => <figure key={scene.img} className={`${cine.scene} ${index === active ? cine.sceneActive : ''}`} aria-hidden={on && index !== active}>
        <Image src={scene.img} alt={scene.alt} width={scene.width} height={scene.height} sizes="100vw"/>
        <figcaption className={cine.sceneCopy}><span>{scene.kicker}</span><h2>{scene.title}</h2><p>{scene.text}</p></figcaption>
      </figure>)}
      <div className={cine.journeyHud} aria-hidden="true">
        <div className={cine.journeyProgress}><i style={{width: `${(active + 1) / scenes.length * 100}%`}}/></div>
      </div>
    </div>
  </section>;
}

type AreaCard = {id: string; upazila: string; slug: string; name: string; kind: string};

export function AreasExplorer({areas}: {areas: AreaCard[]}) {
  const [upazila, setUpazila] = useState('');
  const [query, setQuery] = useState('');
  const search = query.trim().normalize().toLowerCase();
  const shown = areas.filter(area => (!upazila || area.upazila === upazila) &&
    (area.name.normalize().includes(search) || area.slug.includes(search)));
  return <>
    <div className={styles.areaControls}>
      <label className={styles.areaSearch}>এলাকার নাম
        <input type="search" value={query} onChange={event => setQuery(event.target.value)} maxLength={100}/>
      </label>
      <div className={styles.filters} role="group" aria-label="উপজেলা অনুযায়ী এলাকা বাছুন">
        {[['', 'সব এলাকা'], ...Object.entries(upazilaNames)].map(([value, label]) =>
          <button key={value} type="button" aria-pressed={upazila === value} onClick={() => setUpazila(value)}>{label}</button>)}
      </div>
    </div>
    <p className={styles.areaCount} role="status">{shown.length.toLocaleString('bn-BD')} প্রকাশিত এলাকা</p>
    {shown.length ? <ul className={styles.areaGrid}>
      {shown.map(area => <li key={area.id}>
        <Link className={styles.areaCard} href={`/areas/${area.upazila}/${area.slug}`} prefetch={false}>
          <div><small>{upazilaNames[area.upazila]} · {area.kind === 'municipality' ? 'পৌরসভা' : 'ইউনিয়ন'}</small>
            <strong>{area.name}</strong></div>
          <span aria-hidden="true">→</span>
        </Link>
      </li>)}
    </ul> : <p className={styles.empty}>প্রকাশিত তালিকায় কোনো এলাকা পাওয়া যায়নি।</p>}
  </>;
}
