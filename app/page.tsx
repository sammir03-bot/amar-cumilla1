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
import ActivityFeed from './activity-feed';
import VideoGallery from './video-gallery';
import {candidateForProfile} from '../lib/union-candidates';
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
    profile.profile_type === 'candidate' && !candidateForProfile(profile.slug) :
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

async function PublishedStories() {
  const [news, events] = await Promise.all([getLatest('news').catch(() => null), getLatest('event').catch(() => null)]);
  const newsPosts = news?.posts.slice(0, 4) ?? [];
  const eventPosts = events?.posts.slice(0, 4) ?? [];
  if (!newsPosts.length && !eventPosts.length) return null;
  const images = await auditedCovers([...newsPosts, ...eventPosts]);
  return <div className={styles.editorialGrid}>
    {newsPosts.length > 0 && <section>
      <div className={styles.subhead}><h3>সংবাদ</h3><Link href="/news">সব সংবাদ →</Link></div>
      <StoryList posts={newsPosts} images={images}/>
    </section>}
    {eventPosts.length > 0 && <section>
      <div className={styles.subhead}><h3>সামাজিক কার্যক্রম</h3><Link href="/sections/event">সব কার্যক্রম →</Link></div>
      <StoryList posts={eventPosts} images={images}/>
    </section>}
  </div>;
}

function NewsAndActivities() {
  return <section className={`${styles.shell} ${styles.section}`} id="updates" aria-labelledby="updates-title">
    <div className={styles.heading}>
      <h2 id="updates-title">সংবাদ ও কার্যক্রম</h2>
      <Link className={styles.softButton} href="/news">সব খবর →</Link>
    </div>
    <ActivityFeed compact/>
    <Suspense fallback={null}><PublishedStories/></Suspense>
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

async function OtherMedia() {
  const [outreach, ...collections] = await Promise.all([
    getOutreachPhotos().catch(() => []),
    ...['gallery', 'news', 'event'].map(kind => getLatest(kind).catch(() => null)),
  ]);
  const images = await auditedCovers(outreach);
  const videos = publishedVideos(collections.flatMap(collection => collection?.posts ?? [])).slice(0, 3);
  return <>
    {videos.length > 0 && <div className={styles.homePhotos}>
      <h3>প্রকাশনা থেকে আরও ভিডিও</h3>
      <VideoList videos={videos}/>
    </div>}
    <div className={styles.homePhotos}>
      <h3>গণসংযোগের ছবি</h3>
      <OutreachPhotos posts={outreach} images={images}/>
    </div>
  </>;
}

function HomeMedia() {
  return <section className={`${styles.shell} ${styles.section}`} id="media" aria-labelledby="media-title">
    <div className={styles.heading} id="videos">
      <h2 id="media-title">ভিডিও ও ছবি</h2>
      <Link className={styles.softButton} href="/media">মিডিয়া গ্যালারি →</Link>
    </div>
    <VideoGallery compact/>
    <Suspense fallback={null}><OtherMedia/></Suspense>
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
    ['#media', 'ভিডিও ও ছবি'], ['#local-areas', 'এলাকা'], ['#leadership', 'নেতৃত্ব'], ['#citizen-services', 'নাগরিক সেবা'],
  ];
  return <div className={styles.home}>
    <HomeHero/>
    <nav className={`${styles.shell} ${styles.jumpLinks}`} aria-label="পোর্টালের বিভাগ">
      {publicSections.map(([href, label]) => <a href={href} key={href}>{label}</a>)}
    </nav>
    <Suspense fallback={null}><ElectionAndLeadership section="election"/></Suspense>
    <UnionCandidates/>
    <NewsAndActivities/>
    <HomeMedia/>
    <Suspense fallback={null}><AreaPortal/></Suspense>
    <Suspense fallback={null}><ElectionAndLeadership section="leadership"/></Suspense>
    <CitizenServices/>
    <ScrollJourney/>
  </div>;
}
