import Link from 'next/link';
import ContentImage from '../components/content-image';
import {approvedPostCover} from '../components/public-photo-audit';
import {bnDate, getPost, getPosts, postCoverImages, type Post} from '../lib/content';
import {bahlulVideos, campaignVideos} from '../lib/portal-updates';
import {videoSource} from './portal-content';
import styles from './portal.module.css';

const outreach = ['daudkandi-jamaat-outreach-jul-2025'];

export async function getOutreachPhotos() {
  const posts = await Promise.all(outreach.map(slug => getPost(slug)));
  return posts.filter((post): post is Post => post !== null && Boolean(approvedPostCover(post)));
}

export async function auditedCovers(posts: Post[]) {
  const reviewed = posts.filter(post => approvedPostCover(post));
  return reviewed.length ? postCoverImages(reviewed) : new Map<string, string | null>();
}

export function StoryList({posts, images}: {posts: Post[]; images?: Map<string, string | null>}) {
  if (!posts.length) return <p className={styles.empty}>এই বিভাগে এখনো কোনো তথ্য প্রকাশিত হয়নি।</p>;
  return <ul className={styles.storyList}>
    {posts.map(post => {
      const image = images?.get(post.id);
      return <li key={post.id}>
        <Link className={styles.storyLink} href={`/posts/${post.slug}`}>
          {image && <div className={styles.storyThumb}><ContentImage src={image} alt=""/></div>}
          <div>
            {post.published_at && <time dateTime={post.published_at}>{bnDate(post.published_at)}</time>}
            <strong>{post.title}</strong>
          </div>
          <span aria-hidden="true">→</span>
        </Link>
      </li>;
    })}
  </ul>;
}

export function PhotoCards({posts, images}: {posts: Post[]; images: Map<string, string | null>}) {
  return <ul className={styles.photoGrid}>
    {posts.map(post => {
      const image = images.get(post.id);
      return <li key={post.id}>
        <Link href={`/posts/${post.slug}`} className={styles.photoCard}>
          {image && <div className={styles.galleryImage}><ContentImage src={image} alt=""/></div>}
          <div><strong>{post.title}</strong>{post.cover_credit && <small>{post.cover_credit}</small>}</div>
        </Link>
      </li>;
    })}
  </ul>;
}

export async function getPublishedVideos() {
  const first = await getPosts();
  const posts = [...first.posts];
  for (let page = 2; (page - 1) * 12 < first.count; page++) {
    const next = await getPosts(undefined, undefined, page);
    posts.push(...next.posts);
  }
  return publishedVideos(posts);
}

export function publishedVideos(posts: Post[]) {
  const seen = new Set([...bahlulVideos, ...campaignVideos].map(video => video.url));
  return posts.flatMap(post => {
    const url = videoSource(post);
    if (!url || seen.has(url)) return [];
    seen.add(url);
    return [{post, url}];
  });
}

export function VideoList({videos}: {videos: ReturnType<typeof publishedVideos>}) {
  if (!videos.length) return <p className={styles.empty}>এখনো কোনো ভিডিও প্রকাশিত হয়নি।</p>;
  return <ul className={styles.storyList}>{videos.map(({post, url}) => <li key={post.id}>
    <a className={styles.storyLink} href={url} target="_blank" rel="noopener noreferrer">
      <span className={styles.play} aria-hidden="true">▶</span>
      <div><strong>{post.title}</strong><small>{post.source_name || 'ভিডিও দেখুন'}</small></div>
      <span aria-hidden="true">→</span>
    </a>
  </li>)}</ul>;
}

export function OutreachPhotos({posts, images}: {posts: Post[]; images: Map<string, string | null>}) {
  return <div className={styles.outreachGrid}>
    <Link href="/march-image" className={styles.photoCard} prefetch={false}>
      <picture className={styles.galleryImage}>
        <source media="(max-width: 600px)" srcSet="/hero/march-320.webp 320w, /hero/march-480.webp 480w" sizes="100vw"/>
        <img src="/march-image" width="1536" height="1009" alt="দাউদকান্দিতে স্থানীয় জনসমাগম ও কার্যক্রমের দৃশ্য" loading="lazy" decoding="async"/>
      </picture>
      <div><strong>স্থানীয় জনসমাগম ও কার্যক্রম</strong></div>
    </Link>
    <PhotoCards posts={posts} images={images}/>
  </div>;
}
