import ActivityFeed from '../../activity-feed';
import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {getPosts,kinds} from '../../../lib/content';
import {Suspense} from 'react';
import {getElectionOverview, getElectionSettings} from '../../../lib/election';
import {ElectionResultLinks} from '../../portal-election';
import styles from '../../portal.module.css';
import {PostCards} from '../../../components/posts';

export const dynamic='force-dynamic';

export async function generateMetadata({params}:{params:Promise<{kind:string}>}):Promise<Metadata>{
 const {kind}=await params;
 if(!Object.hasOwn(kinds,kind))return {title:'পাতা পাওয়া যায়নি',robots:{index:false,follow:false}};
 const title=`${kinds[kind]} | কুমিল্লা-১`;
 const description=`দাউদকান্দি ও মেঘনার প্রকাশিত ${kinds[kind]} এবং সংশ্লিষ্ট স্থানীয় তথ্য।`;
 const url=kind==='news'?'https://amar-cumilla1.vercel.app/news':`https://amar-cumilla1.vercel.app/sections/${kind}`;
 return {title,description,alternates:{canonical:url},openGraph:{type:'website',url,title,description}};
}

async function PastResults() {
 const settings = await getElectionSettings().catch(() => undefined);
 const published = settings?.public_enabled ? await getElectionOverview().catch(() => null) : [];
 const past = published?.filter(row => row.centresReported > 0 &&
   (row.election.status === 'official' || row.election.status === 'completed'));
 return <section className={styles.section} id="past-results" aria-labelledby="past-results-title">
   <h2 id="past-results-title">পুরনো নির্বাচনের ফলাফল</h2>
   {past?.length ? <ElectionResultLinks rows={past}/> : <p className={styles.empty}>
     {settings === undefined || published === null ? 'ফলাফলের তথ্য আনা যায়নি।' : 'আর্কাইভে এখনো কোনো ফলাফল প্রকাশিত হয়নি।'}
   </p>}
 </section>;
}

export default async function Section({params,searchParams}:{params:Promise<{kind:string}>;searchParams:Promise<{page?:string}>}){
 const {kind}=await params;
 if(!Object.hasOwn(kinds,kind))notFound();
 const page = Math.max(1, Math.min(1000, Math.floor(Number((await searchParams).page) || 1)));
 const showFeed = page === 1 && (kind === 'news' || kind === 'event');
 const {posts,count}=await getPosts(kind,undefined,page).catch(error => {
   if (!showFeed) throw error;
   return {posts: [], count: 0};
 });
 const pagination = <nav className="pagination" aria-label="প্রকাশনার পাতা">{page>1&&<Link href={'?page='+(page-1)}>← আগের পাতা</Link>}{page*12<count&&<Link href={'?page='+(page+1)}>পরের পাতা →</Link>}</nav>;
 if (showFeed) return <div className={`${styles.shell} ${styles.innerPage}`}>
   <h1>{kind === 'news' ? 'সংবাদ ও কার্যক্রম' : kinds.event}</h1>
   <ActivityFeed/>
   {posts.length > 0 && <PostCards posts={posts}/>}
   {count > 12 && pagination}
 </div>;
 if (kind === 'archive') return <div className={`${styles.shell} ${styles.innerPage}`}>
   <h1>{kinds.archive}</h1>
   <Suspense fallback={null}><PastResults/></Suspense>
   <section className={styles.section} aria-labelledby="archive-publications-title">
     <h2 id="archive-publications-title">আর্কাইভের প্রকাশনা</h2>
     <PostCards posts={posts}/>
     {pagination}
   </section>
 </div>;
 return <section><h1>{kinds[kind]}</h1><PostCards posts={posts}/>{pagination}</section>;
}
