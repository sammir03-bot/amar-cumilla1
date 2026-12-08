'use client';
import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import cine from './home-cinematic.module.css';
import modern from './home-modern.module.css';

const bnDigits='০১২৩৪৫৬৭৮৯';
const bnPad=(n:number)=>String(n).padStart(2,'0').replace(/\d/g,d=>bnDigits[+d]);

/* Mounts the homepage's cinematic effects:
   - reveal-on-scroll for elements marked data-cine-reveal (visible by default if JS is off)
   - animated counters for elements marked data-cine-count (final value is server-rendered) */
export function CineEffects(){
  useEffect(()=>{
    const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targets=document.querySelectorAll<HTMLElement>('[data-cine-reveal]');
    if(reduce||!('IntersectionObserver' in window)){
      targets.forEach(el=>el.classList.add(cine.cineIn));
    }else{
      const io=new IntersectionObserver(entries=>{
        entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add(cine.cineIn);io.unobserve(entry.target);}});
      },{threshold:.1,rootMargin:'0px 0px -6% 0px'});
      targets.forEach(el=>{el.classList.add(cine.cineArmed);io.observe(el);});
    }
    const counters=document.querySelectorAll<HTMLElement>('[data-cine-count]');
    if(reduce||!('IntersectionObserver' in window))return;
    const cio=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(!entry.isIntersecting)return;
        const el=entry.target as HTMLElement;
        cio.unobserve(el);
        const target=parseInt(el.dataset.cineCount||'0',10);
        if(!target)return;
        const start=performance.now();
        const duration=1200;
        const step=(now:number)=>{
          const p=Math.min(1,(now-start)/duration);
          const value=Math.round(target*(1-Math.pow(1-p,3)));
          el.textContent=value.toLocaleString('bn-BD');
          if(p<1)requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    },{threshold:.4});
    counters.forEach(el=>cio.observe(el));
  },[]);
  return null;
}

const scenes=[
  {img:'/home-hero-image',alt:'কুমিল্লা-১ এলাকার মানুষের সঙ্গে স্থানীয় কার্যক্রম',kicker:'দাউদকান্দি ও মেঘনা',title:'মানুষ · সম্প্রদায় · এলাকা',text:'দাউদকান্দি ও মেঘনার সংবাদ, নেতৃত্ব, কর্মসূচি ও এলাকার আপডেট — এক জায়গায়।'},
  {img:'/march-image',alt:'দাউদকান্দিতে স্থানীয় জনসমাগম ও কার্যক্রমের দৃশ্য',kicker:'কর্মসূচি',title:'সামাজিক কার্যক্রম',text:'এলাকার বিভিন্ন উন্নয়নমূলক ও সামাজিক উদ্যোগের তথ্য।'},
  {img:'/leaders-image',alt:'স্থানীয় নেতৃত্বের ছবি',kicker:'পরিচিতি',title:'স্থানীয় নেতৃত্ব',text:'দায়িত্বশীল ও নেতৃবৃন্দের পরিচিতি।'},
  {img:'/bridge-sunset.webp',alt:'এলাকার সেতু ও প্রকৃতির দৃশ্য',kicker:'ইউনিয়নভিত্তিক তথ্য',title:'এলাকার আপডেট',text:'দাউদকান্দি ও মেঘনার প্রতিটি ইউনিয়নের সর্বশেষ আপডেট।'},
] as const;

/* Pinned scroll-journey of four full-screen scenes, using only photos already in this repo.
   Without JS (or with reduced motion) the scenes simply stack and all stay readable. */
export function ScrollJourney(){
  const wrapRef=useRef<HTMLElement|null>(null);
  const [active,setActive]=useState(0);
  const [on,setOn]=useState(false);
  useEffect(()=>{
    const el=wrapRef.current;
    if(!el)return;
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    setOn(true);
    let raf=0;
    const update=()=>{
      raf=0;
      const rect=el.getBoundingClientRect();
      const total=el.offsetHeight-window.innerHeight;
      const p=total>0?Math.min(1,Math.max(0,-rect.top/total)):0;
      setActive(Math.min(scenes.length-1,Math.floor(p*scenes.length)));
    };
    const onScroll=()=>{if(!raf)raf=requestAnimationFrame(update);};
    update();
    window.addEventListener('scroll',onScroll,{passive:true});
    window.addEventListener('resize',onScroll);
    return ()=>{window.removeEventListener('scroll',onScroll);window.removeEventListener('resize',onScroll);if(raf)cancelAnimationFrame(raf);};
  },[]);
  return <section ref={wrapRef} className={`${cine.journey} ${on?cine.journeyOn:''}`} aria-label="কুমিল্লা–১ পরিচিতি">
    <div className={cine.journeySticky}>
      {scenes.map((scene,i)=><figure key={scene.img} className={`${cine.scene} ${i===active?cine.sceneActive:''}`} aria-hidden={on&&i!==active}>
        <img src={scene.img} alt={scene.alt} loading={i===0?'eager':'lazy'} decoding="async"/>
        <figcaption className={cine.sceneCopy}><span>{scene.kicker}</span><h2>{scene.title}</h2><p>{scene.text}</p></figcaption>
      </figure>)}
      <div className={cine.journeyHud} aria-hidden="true">
        <span className={cine.journeyCount}>{bnPad(active+1)} / {bnPad(scenes.length)}</span>
        <div className={cine.journeyProgress}><i style={{width:`${((active+1)/scenes.length)*100}%`}}/></div>
        <div className={cine.journeyDots}>{scenes.map((scene,i)=><b key={scene.img} className={i===active?cine.dotOn:''}/>)}</div>
      </div>
    </div>
  </section>;
}

export type AreaCardData={id:string;upazila:string;slug:string;name:string;image_url:string|null};

/* All published areas (same data and card design as before) with an upazila filter. */
export function AreasExplorer({areas}:{areas:AreaCardData[]}){
  const [filter,setFilter]=useState('all');
  const upazilas=Array.from(new Set(areas.map(area=>area.upazila)));
  const label=(u:string)=>u==='daudkandi'?'দাউদকান্দি':u==='meghna'?'মেঘনা':u;
  const shown=filter==='all'?areas:areas.filter(area=>area.upazila===filter);
  return <>
    <div className={cine.areaFilters} role="group" aria-label="উপজেলা অনুযায়ী এলাকা বাছুন">
      <button type="button" className={`${cine.chip} ${filter==='all'?cine.chipActive:''}`} aria-pressed={filter==='all'} onClick={()=>setFilter('all')}>সব এলাকা</button>
      {upazilas.map(u=><button key={u} type="button" className={`${cine.chip} ${filter===u?cine.chipActive:''}`} aria-pressed={filter===u} onClick={()=>setFilter(u)}>{label(u)}</button>)}
    </div>
    <div className={modern.areaGrid}>{shown.map(area=><Link className={modern.areaCard} href={`/areas/${area.upazila}/${area.slug}`} key={area.id}>{area.image_url&&<img src={area.image_url} alt={`${area.name} এলাকার দৃশ্য`} loading="lazy"/>}<i/><div><small>{area.upazila}</small><h3>{area.name}</h3><b>তথ্য দেখুন →</b></div></Link>)}</div>
  </>;
}
