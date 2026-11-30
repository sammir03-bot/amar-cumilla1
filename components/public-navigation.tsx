'use client';

import Link from 'next/link';
import {usePathname} from 'next/navigation';
import type {ReactNode} from 'react';
import styles from './public-navigation.module.css';

type Item = readonly [string, string];

export default function PublicNavigation({items, children}: {items: readonly Item[]; children: ReactNode}) {
  const pathname = usePathname();
  if (/^\/(admin|auth|login)(\/|$)/.test(pathname)) return children;

  const firstLinks = ['/election', '/profiles'];
  const menu = [...firstLinks.flatMap(path => items.filter(([href]) => href === path)),
    ...items.filter(([href]) => !firstLinks.includes(href))];
  const current = (href: string) => pathname === href ? 'page' as const : undefined;

  return <div className={styles.publicHeaders}>
    {children}
    <header className={styles.header}>
      <Link href="/" aria-label="Amar Cumilla–1 হোম" aria-current={current('/')} className={styles.brand}>
        <img src="/logo.svg" width="36" height="36" alt=""/>
        <strong>Amar Cumilla–1</strong>
      </Link>
      <nav className={styles.links} aria-label="প্রধান নেভিগেশন">
        <Link href="/news" aria-current={current('/news')}>খবর</Link>
        <Link href="/join" aria-current={current('/join')}>যোগ দিন</Link>
        <details key={pathname} className={styles.menu}>
          <summary>মেনু</summary>
          <div className={styles.list}>
            {menu.map(([href, label]) => <Link key={href} href={href} aria-current={current(href)}
              onClick={event => event.currentTarget.closest('details')?.removeAttribute('open')}>{label}</Link>)}
          </div>
        </details>
      </nav>
    </header>
  </div>;
}
