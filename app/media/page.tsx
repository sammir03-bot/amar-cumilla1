import VideoGallery from '../video-gallery';
import {Suspense} from 'react';
import type {Metadata} from 'next';
import Link from 'next/link';
import {getPosts} from '../../lib/content';
import {auditedCovers, getOutreachPhotos, getPublishedVideos, OutreachPhotos, PhotoCards, VideoList} from '../portal-media';
import styles from '../portal.module.css';

export const metadata: Metadata = {
  title: 'ভিডিও ও ছবি',
  description: 'দাউদকান্দি ও মেঘনার প্রকাশিত ভিডিও, গণসংযোগ ও স্থানীয় দৃশ্যের ছবি।',
  alternates: {canonical: '/media'},
};

async function OtherVideos() {
  const videos = await getPublishedVideos().catch(() => []);
  if (!videos.length) return null;
  return <section className={styles.section}>
    <h2>প্রকাশনা থেকে আরও ভিডিও</h2>
    <VideoList videos={videos}/>
  </section>;
}

export default async function MediaPage({searchParams}: {searchParams: Promise<{page?: string}>}) {
  const {page: requestedPage} = await searchParams;
  const page = Math.max(1, Math.min(1000, Math.floor(Number(requestedPage) || 1)));
  const [{posts, count}, outreach] = await Promise.all([
    getPosts('gallery', undefined, page).catch(() => ({posts: [], count: 0})),
    getOutreachPhotos().catch(() => []),
  ]);
  const images = await auditedCovers([...posts, ...outreach]);
  return <div className={`${styles.shell} ${styles.innerPage} ${styles.mediaPage}`}>
    <h1>ভিডিও ও ছবি</h1>
    <nav className={styles.jumpLinks} aria-label="মিডিয়ার বিভাগ">
      <a href="#videos">ভিডিও</a>
      <a href="#outreach-photos">গণসংযোগের ছবি</a>
      {count > 0 && <a href="#gallery">স্থানীয় দৃশ্য</a>}
    </nav>
    <section className={styles.section} id="videos" aria-labelledby="media-video-title">
      <h2 id="media-video-title">ভিডিও</h2>
      <VideoGallery/>
    </section>
    <Suspense fallback={null}><OtherVideos/></Suspense>
    <section className={styles.section} id="outreach-photos" aria-labelledby="media-outreach-title">
      <h2 id="media-outreach-title">গণসংযোগের ছবি</h2>
      <OutreachPhotos posts={outreach} images={images}/>
    </section>
    {(count > 0 || page > 1) && <section className={styles.section} id="gallery" aria-labelledby="media-gallery-title">
      <h2 id="media-gallery-title">স্থানীয় দৃশ্য</h2>
      {posts.length ? <PhotoCards posts={posts} images={images}/> : <p className={styles.empty}>এই বিভাগে এখনো কোনো তথ্য প্রকাশিত হয়নি।</p>}
      <nav className={styles.jumpLinks} aria-label="গ্যালারির পাতা">
        {page > 1 && <Link href={`/media?page=${page - 1}#gallery`}>← আগের পাতা</Link>}
        {page * 12 < count && <Link href={`/media?page=${page + 1}#gallery`}>পরের পাতা →</Link>}
      </nav>
    </section>}
  </div>;
}
