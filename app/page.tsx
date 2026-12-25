import {cache, Suspense} from 'react';
import type {Metadata} from 'next';
import Link from 'next/link';
import HomeHero from './home-hero';
import {AreasExplorer, ScrollJourney} from './home-cinematic';
import {getAreas, getPosts} from '../lib/content';
import {getElectionSettings} from '../lib/election';
import {getProfiles, profilePhotos} from '../lib/profiles';
import {approvedPortrait} from '../components/public-photo-audit';
import {LiveElection, PeopleCards, UpcomingElections} from './portal-election';
import UnionCandidates from './union-candidates';
import {auditedCovers, getOutreachPhotos, OutreachPhotos, publishedVideos, StoryList, VideoList} from './portal-media';
import styles from './portal.module.css';

const getLatest = cache((kind: string) => getPosts(kind));
const getPortalProfiles = cache(getProfiles);

const siteUrl = 'https://amar-cumilla1.vercel.app';
const title = 'Amar Cumilla–1 | Daudkandi & Meghna';
const description = 'দাউদকান্দি ও মেঘনার প্রকাশিত সংবাদ, স্থানীয় নেতৃত্ব, কর্মসূচি, এলাকা পরিচিতি ও গুরুত্বপূর্ণ তথ্য।';

export const metadata: Metadata = {
  title, description,
  alternates: {canonical: siteUrl},
  openGraph: {
    type: 'website', locale: 'bn_BD', url: siteUrl, siteName: 'Amar Cumilla–1', title, description,
    images: [{url: '/march-image', width: 1536, height: 1009, alt: 'দাউদকান্দিতে স্থানীয় জনসমাগম ও কার্যক্রমের দৃশ্য'}],
  },
  twitter: {card: 'summary_large_image', title, description, images: ['/march-image']},
};

export const dynamic = 'force-dynamic';

async function ElectionAndLeadership({section}: {section: 'election' | 'leadership'}) {
  const [profiles, settings] = await Promise.all([
    getPortalProfiles().catch(() => null),
    section === 'election' ? getElectionSettings().catch(() => null) : null,
  ]);
  const relevant = (profiles ?? []).filter(profile => section === 'election' ?
    // বিটেশ্বরের প্রার্থী নতুন প্রার্থী বিভাগে (UnionCandidates) দেখানো হয়, তাই এখানে বাদ।
    profile.profile_type === 'candidate' && profile.slug !== 'candidate-cf7b2db1' :
    profile.profile_type === 'responsible');
  const orderedProfiles = [...relevant.filter(profile => profile.featured), ...relevant.filter(profile => !profile.featured)];
  const selected = section === 'election' ? orderedProfiles : orderedProfiles.slice(0, 4);
  const reviewed = selected.filter(approvedPortrait);
  const photos = reviewed.length ? await profilePhotos(reviewed) : [];
  const images = new Map(photos.map(({profile, image}) => [profile.id, image]));
  const items = selected.map(profile => ({profile, image: images.get(profile.id) ?? null}));
  if (section === 'election') return <>
    <UpcomingElections items={items} settings={settings}/>
    <Suspense fallback={null}><LiveElection settings={settings}/></Suspense>
  </>;
  return <section className={`${styles.shell} ${styles.section}`} id="leadership" aria-labelledby="leadership-title">
    <div className={styles.heading}>
      <h2 id="leadership-title">স্থানীয় দায়িত্বশীলদের পরিচিতি</h2>
      <Link className={styles.softButton} href="/profiles?type=responsible">সব পরিচিতি <span aria-hidden="true">→</span></Link>
    </div>
    {items.length ? <PeopleCards items={items}/> : <p className={styles.empty}>
      {profiles ? 'প্রকাশিত স্থানীয় দায়িত্বশীলদের পরিচিতি এখানে দেখা যাবে।' : 'পরিচিতির তথ্য আনা যায়নি।'}
    </p>}
  </section>;
}

async function NewsAndActivities() {
  const [news, events] = await Promise.all([getLatest('news').catch(() => null), getLatest('event').catch(() => null)]);
  const newsPosts = news?.posts.slice(0, 4) ?? [];
  const eventPosts = events?.posts.slice(0, 4) ?? [];
  const images = await auditedCovers([...newsPosts, ...eventPosts]);
  return <section className={`${styles.shell} ${styles.section}`} id="updates" aria-labelledby="updates-title">
    <div className={styles.heading}><h2 id="updates-title">সংবাদ ও কার্যক্রম</h2></div>
    <div className={styles.editorialGrid}>
      <section aria-labelledby="news-title">
        <div className={styles.subhead}>
          <h3 id="news-title">সর্বশেষ সংবাদ</h3>
          <Link href="/news">সব সংবাদ <span aria-hidden="true">→</span></Link>
        </div>
        {news ? <StoryList posts={newsPosts} images={images}/> : <p className={styles.empty}>সংবাদ আনা যায়নি।</p>}
      </section>
      <section aria-labelledby="activity-title">
        <div className={styles.subhead}>
          <h3 id="activity-title">সামাজিক কার্যক্রম</h3>
          <Link href="/sections/event">সব কার্যক্রম <span aria-hidden="true">→</span></Link>
        </div>
        {events ? <StoryList posts={eventPosts} images={images}/> : <p className={styles.empty}>কার্যক্রমের তথ্য আনা যায়নি।</p>}
      </section>
    </div>
  </section>;
}

async function AreaPortal() {
  const areas = await getAreas().catch(() => null);
  return <section className={styles.areaBand} id="local-areas" aria-labelledby="local-areas-title">
    <div className={`${styles.shell} ${styles.section}`}>
      <div className={styles.heading}>
        <div><p className={styles.kicker}>দাউদকান্দি ও মেঘনা</p><h2 id="local-areas-title">এলাকাকে জানুন</h2></div>
        <Link className={styles.softButton} href="/areas">এলাকার তথ্য <span aria-hidden="true">→</span></Link>
      </div>
      {areas ? <AreasExplorer areas={areas.map(({id, upazila, slug, name, kind}) => ({id, upazila, slug, name, kind}))}/> :
        <p className={styles.empty}>এলাকার তথ্য আনা যায়নি।</p>}
    </div>
  </section>;
}

async function HomeMedia() {
  const [gallery, news, events, outreach] = await Promise.all([
    getLatest('gallery').catch(() => null), getLatest('news').catch(() => null),
    getLatest('event').catch(() => null), getOutreachPhotos().catch(() => []),
  ]);
  const images = await auditedCovers(outreach);
  const videos = publishedVideos([...(gallery?.posts ?? []), ...(news?.posts ?? []), ...(events?.posts ?? [])]).slice(0, 3);
  return <section className={`${styles.shell} ${styles.section}`} id="media" aria-labelledby="media-title">
    <div className={styles.heading}>
      <h2 id="media-title">ভিডিও ও ছবি</h2>
      <Link className={styles.softButton} href="/media">মিডিয়া গ্যালারি <span aria-hidden="true">→</span></Link>
    </div>
    <div className={styles.mediaGrid}>
      <section aria-labelledby="outreach-title">
        <h3 id="outreach-title">গণসংযোগের ছবি</h3>
        <OutreachPhotos posts={outreach} images={images}/>
      </section>
      <section aria-labelledby="video-title">
        <div className={styles.subhead}><h3 id="video-title">ভিডিও</h3><Link href="/media#videos">সব ভিডিও <span aria-hidden="true">→</span></Link></div>
        {videos.length > 0 && <VideoList videos={videos}/>}
      </section>
    </div>
  </section>;
}

const citizenServices = [
  {href: '/join', title: 'যোগ দিন', description: 'জামায়াতে ইসলামী সম্পর্কে জানতে ও যুক্ত হওয়ার আগ্রহ জানান।'},
  {href: '/report-problem', title: 'এলাকার সমস্যা জানান', description: 'রাস্তা, পানি, ড্রেনেজ, শিক্ষা, স্বাস্থ্য বা অন্য স্থানীয় সমস্যা বিস্তারিত লিখুন।'},
  {href: '/feedback', title: 'মতামত ও পরামর্শ দিন', description: 'এলাকার উন্নয়ন, জনসেবা বা ওয়েবসাইট সম্পর্কে গঠনমূলক মতামত পাঠান।'},
];

function CitizenServices() {
  return <section className={styles.serviceBand} id="citizen-services" aria-labelledby="services-title">
    <div className={`${styles.shell} ${styles.section}`}>
      <div className={styles.heading}><h2 id="services-title">নাগরিক সেবা</h2></div>
      <ul className={styles.serviceGrid}>
        {citizenServices.map(({href, title, description}) => <li key={href}>
          <Link className={styles.service} href={href}>
            <div><h3>{title}</h3><p>{description}</p></div>
            <span aria-hidden="true">→</span>
          </Link>
        </li>)}
      </ul>
    </div>
  </section>;
}

export default function Home() {
  const publicSections = [
    ['#upcoming-elections', 'নির্বাচন'], ['#union-candidates', 'আমাদের প্রার্থী'], ['#updates', 'সংবাদ ও কার্যক্রম'],
    ['#local-areas', 'এলাকা'], ['#leadership', 'নেতৃত্ব'], ['#media', 'ভিডিও ও ছবি'], ['#citizen-services', 'নাগরিক সেবা'],
  ];
  return <div className={styles.home}>
    <HomeHero/>
    <nav className={`${styles.shell} ${styles.jumpLinks}`} aria-label="পোর্টালের বিভাগ">
      {publicSections.map(([href, label]) => <a href={href} key={href}>{label}</a>)}
    </nav>
    <Suspense fallback={null}><ElectionAndLeadership section="election"/></Suspense>
    <UnionCandidates/>
    <Suspense fallback={null}><NewsAndActivities/></Suspense>
    <Suspense fallback={null}><AreaPortal/></Suspense>
    <Suspense fallback={null}><ElectionAndLeadership section="leadership"/></Suspense>
    <Suspense fallback={null}><HomeMedia/></Suspense>
    <CitizenServices/>
    <ScrollJourney/>
  </div>;
}
