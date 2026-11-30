import {Suspense} from 'react';
import ContentImage from '../components/content-image';
import {postCoverPath} from '../lib/post-cover';
import type {Metadata} from 'next';
import Link from 'next/link';
import {bnDate,getAreas,getHomeNews,mediaUrl,type Post} from '../lib/content';
import {getElectionOverview,getElectionSettings} from '../lib/election';
import {getProfiles,profileArea,profilePhotos} from '../lib/profiles';
import ElectionLiveRefresh from '../components/election-live-refresh';
import styles from './home-modern.module.css';
import people from './home-profiles.module.css';
import engage from './home-engagement.module.css';

const siteUrl='https://amar-cumilla1.vercel.app';
const title='Amar Cumilla–1 | Daudkandi & Meghna';
const description='দাউদকান্দি ও মেঘনার প্রকাশিত সংবাদ, স্থানীয় নেতৃত্ব, কর্মসূচি, এলাকা পরিচিতি ও গুরুত্বপূর্ণ তথ্য।';

export const metadata:Metadata={
  title,description,
  alternates:{canonical:siteUrl},
  openGraph:{type:'website',locale:'bn_BD',url:siteUrl,siteName:'Amar Cumilla–1',title,description,images:[{url:`${siteUrl}/home-hero-image`,width:1600,height:900,alt:'কুমিল্লা-১ এলাকার জনজীবন ও স্থানীয় কার্যক্রম'}]},
  twitter:{card:'summary_large_image',title,description,images:[`${siteUrl}/home-hero-image`]},
};

export const dynamic='force-dynamic';

async function postImage(post:Post){
  const raw=postCoverPath(post);
  return raw?await mediaUrl(raw):null;
}

const iconProps={fill:'none',stroke:'currentColor',viewBox:'0 0 24 24',strokeWidth:2,strokeLinecap:'round',strokeLinejoin:'round'} as const;
function NewsIcon(){return <svg {...iconProps} aria-hidden="true"><path d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"/></svg>}
function CommunityIcon(){return <svg {...iconProps} aria-hidden="true"><path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg>}
function AreaIcon(){return <svg {...iconProps} aria-hidden="true"><path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>}
function LeadersIcon(){return <svg {...iconProps} aria-hidden="true"><path d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/></svg>}

const featureLinks=[
  {href:'/news',title:'সর্বশেষ খবর',desc:'দাউদকান্দি ও মেঘনার সর্বশেষ ও ভেরিফাইড নিউজ আপডেট।',Icon:NewsIcon},
  {href:'/sections/event',title:'সামাজিক কার্যক্রম',desc:'এলাকার বিভিন্ন উন্নয়নমূলক ও সামাজিক উদ্যোগের তথ্য।',Icon:CommunityIcon},
  {href:'/areas',title:'এলাকার আপডেট',desc:'দাউদকান্দি ও মেঘনার প্রতিটি ইউনিয়নের সর্বশেষ আপডেট।',Icon:AreaIcon},
  {href:'/profiles?type=responsible',title:'স্থানীয় নেতৃত্ব',desc:'দায়িত্বশীল ও নেতৃবৃন্দের পরিচিতি।',Icon:LeadersIcon},
] as const;

async function HomeSections(){
  const [news,areas,electionSettings,profiles]=await Promise.all([
    getHomeNews(),getAreas(),getElectionSettings(),getProfiles(),
  ]);
  const liveElection=!!electionSettings?.live_mode&&!!electionSettings?.public_enabled;
  const electionOverview=liveElection?await getElectionOverview():[];
  const [latest,profileItems]=await Promise.all([
    Promise.all(news.map(async post=>({post,image:await postImage(post)}))),
    profilePhotos(profiles.filter(p=>p.featured)),
  ]);
  const responsibleItems=profileItems.filter(item=>item.profile.profile_type==='responsible');
  const candidateItems=profileItems.filter(item=>item.profile.profile_type==='candidate');
  const featuredAreas=['municipality','gouripur','manikarchar','govindapur'].map(slug=>areas.find(area=>area.slug===slug)).filter(Boolean);

  return <>
    <section className={styles.latestSection}>
      <div className={styles.sectionTop}><div><span className={styles.sectionKicker}>সর্বশেষ আপডেট</span><h2>সংবাদ ও কার্যক্রম</h2></div><Link href="/news">সব সংবাদ →</Link></div>
      <div className={styles.latestGrid}>{latest.map(({post,image})=><Link href={`/posts/${post.slug}`} className={styles.latestCard} key={post.id}><div className={styles.latestImage}>{image?<ContentImage key={image} src={image} alt={post.title}/>:<span aria-hidden="true">{post.title.trim().slice(0,1)||'ক'}</span>}</div><div className={styles.latestCopy}><small>{post.published_at?bnDate(post.published_at):'সংবাদ'}</small><h3>{post.title}</h3><p>{post.body.slice(0,120)}{post.body.length>120?'…':''}</p><b>পড়ুন →</b></div></Link>)}</div>
    </section>

    <nav className={styles.mobileShortcuts} aria-label="এলাকার তথ্য">
      {featureLinks.slice(1).map(({href,title}) => <Link key={href} href={href}>{title}</Link>)}
    </nav>
    {liveElection&&<>
      <ElectionLiveRefresh seconds={15}/>
      <section className={styles.liveTakeover} aria-labelledby="live-result-title">
        <div className={styles.liveTakeoverHead}><div><span className={styles.liveBadge}><i/> LIVE RESULT</span><h2 id="live-result-title">{electionSettings?.headline}</h2><p>দাউদকান্দি ও মেঘনার ইউনিয়নভিত্তিক ফলাফল। নতুন কেন্দ্রের ফল সংরক্ষণ হলে এই অংশ স্বয়ংক্রিয়ভাবে আপডেট হবে।</p></div><Link href="/election">সব ইউনিয়নের ফল →</Link></div>
        {electionOverview.length?<div className={styles.liveUnionRail}>{electionOverview.slice(0,6).map(item=>{
          const pct=item.centresTotal?Math.round(item.centresReported/item.centresTotal*100):0;
          const leader=item.candidates[0];
          return <Link href={`/election/${item.election.upazila}/${item.election.union_slug}`} className={styles.liveUnionCard} key={item.election.id}>
            <small>{item.election.upazila==='daudkandi'?'দাউদকান্দি':'মেঘনা'}</small><h3>{item.election.union_name}</h3><div className={styles.liveUnionProgress}><span style={{width:`${pct}%`}}/></div><b>{item.centresReported}/{item.centresTotal} কেন্দ্র</b>{leader?<p><strong>{leader.name}</strong><span>{leader.votes.toLocaleString('bn-BD')} ভোট</span></p>:<p><strong>প্রার্থী তালিকা অপেক্ষমাণ</strong><span>ফলাফল প্রকাশের অপেক্ষায়</span></p>}<em>বিস্তারিত ফল →</em>
          </Link>})}</div>:<div className={styles.liveEmpty}><strong>লাইভ ফলাফল চালু আছে</strong><span>ইউনিয়নভিত্তিক ফল প্রকাশ শুরু হলে এখানে দেখা যাবে।</span></div>}
        <p className={styles.liveDisclaimer}>{electionSettings?.note}</p>
      </section>
    </>}

    <section className={`${people.peopleSection} ${people.peopleLeadership}`} aria-labelledby="leadership-title">
      <div className={people.peopleHead}><div><span className={people.peopleKicker}>LOCAL LEADERSHIP</span><h2 id="leadership-title">স্থানীয় দায়িত্বশীলদের পরিচিতি</h2><p>দাউদকান্দি ও মেঘনার প্রকাশিত দায়িত্বশীলদের ছবি, দায়িত্ব, এলাকা ও সংক্ষিপ্ত পরিচয় পাশাপাশি দেখুন।</p></div><Link href="/profiles?type=responsible">সব পরিচিতি →</Link></div>
      {responsibleItems.length?<div className={people.peopleRail}>{responsibleItems.map(({profile,image})=><Link href={'/profiles/'+profile.slug} className={people.peopleCard} key={profile.id}><div className={people.peoplePhoto}>{image?<ContentImage src={image} alt={profile.name}/>:<span>{profile.name.slice(0,1)}</span>}</div><div className={people.peopleCopy}><small>স্থানীয় দায়িত্বশীল</small><h3>{profile.name}</h3>{profile.designation&&<strong>{profile.designation}</strong>}<p>{profileArea(profile)||'কুমিল্লা–১'}</p></div><div className={people.peopleBar}>বিস্তারিত পরিচিতি <b>→</b></div></Link>)}</div>:<div className={people.peopleEmpty}><strong>পরিচিতি প্রস্তুত হচ্ছে</strong><span>প্রকাশিত স্থানীয় দায়িত্বশীলদের পরিচিতি এখানে দেখা যাবে।</span></div>}
    </section>

    <section className={styles.motto}><span/> <p>“দাউদকান্দি ও মেঘনার তথ্য এক জায়গায়”</p> <span/></section>

    <section className={`${people.peopleSection} ${people.peopleCandidates}`} aria-labelledby="candidate-title">
      <div className={people.peopleHead}><div><span className={people.peopleKicker}>CANDIDATE PROFILE</span><h2 id="candidate-title">প্রার্থী পরিচিতি</h2><p>দাউদকান্দি ও মেঘনার প্রকাশিত প্রার্থীদের ছবি, এলাকা, পদবি ও বিস্তারিত পরিচয় এখানে একসঙ্গে দেখুন।</p></div><Link href="/profiles?type=candidate">সব প্রার্থী →</Link></div>
      {candidateItems.length?<div className={people.peopleRail}>{candidateItems.map(({profile,image})=><Link href={'/profiles/'+profile.slug} className={people.peopleCard} key={profile.id}><div className={people.peoplePhoto}>{image?<ContentImage src={image} alt={profile.name}/>:<span>{profile.name.slice(0,1)}</span>}</div><div className={people.peopleCopy}><small>প্রার্থী পরিচিতি</small><h3>{profile.name}</h3>{profile.designation&&<strong>{profile.designation}</strong>}<p>{profileArea(profile)||'কুমিল্লা–১'}</p></div><div className={people.peopleBar}>বিস্তারিত পরিচিতি <b>→</b></div></Link>)}</div>:<div className={people.peopleEmpty}><strong>এখনও কোনো প্রার্থী পরিচিতি প্রকাশিত হয়নি</strong><span>প্রার্থী তালিকা প্রকাশিত হলে এখানে দেখা যাবে।</span></div>}
    </section>

    <section className={`${engage.section} ${styles.engagementSection}`} aria-labelledby="engagement-title">
      <div className={engage.head}><span>আপনার অংশগ্রহণ</span><h2 id="engagement-title">আপনার কথা সরাসরি আমাদের কাছে</h2><p>যোগদানের আগ্রহ, এলাকার সমস্যা অথবা গঠনমূলক মতামত—সঠিক ফর্মটি বেছে পাঠান। জমা হওয়া তথ্য প্রয়োজন অনুযায়ী অনুমোদিত দায়িত্বশীলদের কাছে পৌঁছাবে।</p></div>
      <div className={engage.grid}><Link href="/join" className={`${engage.card} ${engage.join}`}><i>01</i><small>JOIN</small><h3>জামায়াতে ইসলামী সম্পর্কে জানতে ও যুক্ত হওয়ার আগ্রহ</h3><p>যোগাযোগের তথ্য ও আগ্রহ জানান। এটি সরাসরি সদস্যপদ অনুমোদন নয়।</p><b>ফর্ম খুলুন →</b></Link><Link href="/report-problem" className={`${engage.card} ${engage.problem}`}><i>02</i><small>LOCAL ISSUE</small><h3>এলাকার সমস্যা জানান</h3><p>রাস্তা, পানি, ড্রেনেজ, শিক্ষা, স্বাস্থ্য বা অন্য স্থানীয় সমস্যা বিস্তারিত লিখুন।</p><b>সমস্যা জানান →</b></Link><Link href="/feedback" className={`${engage.card} ${engage.feedback}`}><i>03</i><small>YOUR VOICE</small><h3>মতামত ও পরামর্শ দিন</h3><p>এলাকার উন্নয়ন, জনসেবা বা ওয়েবসাইট সম্পর্কে গঠনমূলক মতামত পাঠান।</p><b>মতামত দিন →</b></Link></div>
    </section>

    <section className={styles.areaSection}>
      <div className={styles.sectionTop}><div><span className={styles.sectionKicker}>দাউদকান্দি — মেঘনা</span><h2>এলাকাকে জানুন</h2></div><Link href="/areas">সব এলাকা →</Link></div>
      <div className={styles.areaGrid}>{featuredAreas.map(area=>area&&<Link className={styles.areaCard} href={`/areas/${area.upazila}/${area.slug}`} key={area.id}>{area.image_url&&<img src={area.image_url} alt={`${area.name} এলাকার দৃশ্য`} loading="lazy"/>}<i/><div><small>{area.upazila}</small><h3>{area.name}</h3><b>তথ্য দেখুন →</b></div></Link>)}</div>
    </section>
  </>;
}

export default function Home() {
  return <div className={styles.page}>
    <section className={styles.hero}>
      <div className={styles.heroGlow}/>
      <div className={styles.heroInner}>
        <div className={styles.heroCopy}><span>AMAR</span><h1>CUMILLA–1</h1><strong>DAUDKANDI &amp; MEGHNA</strong></div>
        <div className={styles.heroNote}><span>LOCAL INFORMATION</span><b>People · Community · Area</b></div>
        <div className={styles.heroIntro}><p>দাউদকান্দি ও মেঘনার <b>সংবাদ</b>, <b>নেতৃত্ব</b>, <b>কর্মসূচি</b> ও <b>এলাকার আপডেট</b> — এক জায়গায়।</p></div>
        <Link href="/news" className={styles.newsShortcut}>সর্বশেষ খবর →</Link>
        <div className={styles.heroCollage} aria-label="কুমিল্লা-১ এলাকার স্থানীয় কার্যক্রম">
          <figure className={`${styles.heroPhoto} ${styles.heroPhotoMain}`}>
            <img src="/home-hero-image" width="800" height="450"
              srcSet="/hero/community-320.webp 320w, /hero/community-480.webp 480w, /hero/community-640.webp 640w, /home-hero-image 800w"
              sizes="(max-width: 600px) calc(78vw - 25px), (max-width: 1200px) 72vw, 835px"
              loading="eager" fetchPriority="high" alt="কুমিল্লা-১ এলাকার মানুষের সঙ্গে স্থানীয় কার্যক্রম"/>
          </figure>
          <figure className={`${styles.heroPhoto} ${styles.heroPhotoSmall}`}>
            <picture>
              <source media="(max-width: 600px)"
                srcSet="/hero/march-160.webp 160w, /hero/march-240.webp 240w, /hero/march-320.webp 320w, /hero/march-480.webp 480w"
                sizes="calc(36vw - 11.52px)"/>
              <img src="/march-image" width="1536" height="1009" loading="lazy" fetchPriority="low" decoding="async"
                alt="দাউদকান্দিতে স্থানীয় জনসমাগম ও কার্যক্রমের দৃশ্য"/>
            </picture>
          </figure>
        </div>
        <div className={styles.featureMedallions}>{featureLinks.map(({href,title,desc,Icon})=><Link href={href} key={href} className={styles.medallionLink}><span className={styles.medallionIcon}><Icon/></span><span className={styles.medallionText}><strong>{title}</strong><small>{desc}</small></span></Link>)}</div>
      </div>
    </section>

    <Suspense fallback={null}><HomeSections/></Suspense>
  </div>;
}
