'use client';

import Link from 'next/link';
import {usePathname} from 'next/navigation';
import type {ReactNode} from 'react';
import styles from './public-navigation.module.css';

type Item = readonly [string, string];

const portalLinks = [
  ['/#upcoming-elections', 'আসন্ন নির্বাচন'],
  ['/areas', 'এলাকা'],
  ['/media', 'ভিডিও ও ছবি'],
  ['/sections/archive', 'নির্বাচনী আর্কাইভ'],
] as const;

export default function PublicNavigation({items, children}: {items: readonly Item[]; children: ReactNode}) {
  const pathname = usePathname();
  if (/^\/(admin|auth|login)(\/|$)/.test(pathname)) return children;

  const menu = [...portalLinks, ...items.filter(([href]) => !portalLinks.some(([path]) => path === href))];
  const current = (href: string) => pathname === href ? 'page' as const : undefined;

  return <header className={styles.header}>
    <div className={styles.inner}>
      <Link href="/" aria-label="Amar Cumilla–1 হোম" aria-current={current('/')} className={styles.brand}>
        <img src="/logo-badge.webp" width="48" height="48" alt=""/>
        <span className={styles.brandCopy}>
          <strong lang="en">Amar Cumilla–1</strong>
          <span>দাউদকান্দি ও মেঘনা</span>
        </span>
      </Link>
      <nav className={styles.links} aria-label="প্রধান নেভিগেশন">
        <Link href="/#upcoming-elections" className={styles.desktopLink}>নির্বাচন</Link>
        <Link href="/news" aria-current={current('/news')}>খবর</Link>
        <Link href="/areas" className={styles.desktopLink} aria-current={current('/areas')}>এলাকা</Link>
        <Link href="/media" className={styles.desktopLink} aria-current={current('/media')}>ভিডিও ও ছবি</Link>
        <Link className={styles.join} href="/join" aria-current={current('/join')}>যোগ দিন</Link>
        <details key={pathname} className={styles.menu}>
          <summary>মেনু</summary>
          <div className={styles.list}>
            {menu.map(([href, label]) => <Link key={href} href={href} aria-current={current(href)}
              onClick={event => event.currentTarget.closest('details')?.removeAttribute('open')}>{label}</Link>)}
          </div>
        </details>
      </nav>
    </div>
  </header>;
}
