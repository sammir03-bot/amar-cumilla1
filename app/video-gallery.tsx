'use client';

import Image from 'next/image';
import ExternalArrow from '../components/external-arrow';
import {useState} from 'react';
import {bahlulVideos, campaignVideos, categories, type Category} from '../lib/portal-updates';
import styles from './video-gallery.module.css';

const dateFormat = new Intl.DateTimeFormat('bn-BD', {dateStyle: 'long', timeZone: 'Asia/Dhaka'});

function VideoGroup({title, videos}: {title: string; videos: typeof bahlulVideos}) {
  if (!videos.length) return null;
  return <div className={styles.group}>
    <h3>{title}</h3>
    <ul className={styles.grid}>
      {videos.map(({title, category, date, url, cover}) => <li key={url}>
        <a href={url} className={styles.card} target="_blank" rel="noopener noreferrer">
          <span className={styles.preview} aria-hidden="true">
            {'image' in cover ?
              <Image src={cover.image} fill sizes="(max-width: 600px) 90vw, (max-width: 880px) 45vw, 370px"
                unoptimized={cover.image.endsWith('.webp')} alt=""/> :
              <span className={styles.label}>{cover.label}</span>}
            <span className={styles.play}>
              <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M6 3v18l15-9Z"/></svg>
            </span>
          </span>
          <span className={styles.copy}>
            <span className={styles.byline}>{category} · <time dateTime={date}>{dateFormat.format(new Date(date))}</time></span>
            <strong>{title}</strong>
            <span className={styles.source}>ফেসবুকে দেখুন <ExternalArrow/></span>
          </span>
        </a>
      </li>)}
    </ul>
  </div>;
}

export default function VideoGallery({compact = false}: {compact?: boolean}) {
  const [filter, setFilter] = useState<Category>('সব');
  const [expanded, setExpanded] = useState(!compact);
  function visible(videos: typeof bahlulVideos) {
    if (filter !== 'সব') return videos.filter(video => video.category === filter);
    return expanded ? videos : videos.slice(0, 3);
  }
  return <div className={styles.gallery}>
    <div className={styles.filters} role="group" aria-label="ভিডিওর বিভাগ">
      {categories.map(category => <button type="button" key={category} aria-pressed={filter === category}
        onClick={() => setFilter(category)}>{category}</button>)}
    </div>
    <div aria-live="polite">
      <VideoGroup title="মনিরুজ্জামান বাহলুলের ভিডিও" videos={visible(bahlulVideos)}/>
      <VideoGroup title="অন্যান্য ক্যাম্পেইন ভিডিও" videos={visible(campaignVideos)}/>
    </div>
    {filter === 'সব' && !expanded &&
      <button type="button" className={styles.more} onClick={() => setExpanded(true)}>সব ভিডিও দেখুন</button>}
  </div>;
}
