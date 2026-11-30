'use client';

import {usePathname} from 'next/navigation';
import PageSkeleton from '../components/page-skeleton';
import HomeHero from './home-hero';
import styles from './home-modern.module.css';

export default function Loading() {
  // Next streams the completed route behind this boundary. Keep the home link
  // usable in the first HTML response, even before the reveal script runs.
  const pathname = usePathname();
  return pathname === '/' ? <div className={styles.page}><HomeHero/></div> : <PageSkeleton/>;
}
