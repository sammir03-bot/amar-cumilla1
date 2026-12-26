'use client';

import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {useRef, type ReactNode} from 'react';
import styles from './public-navigation.module.css';

type Item = readonly [string, string];

const portalLinks = [
  ['/#upcoming-elections', 'আসন্ন নির্বাচন'],
  ['/areas', 'এলাকা'],
  ['/media', 'ভিডিও ও ছবি'],
  ['/sections/archive', 'নির্বাচনী আর্কাইভ'],
] as const;

const shortcuts = [
  {href: '/', label: 'হোম', icon: 'M3 10 12 3l9 7v11h-6v-7H9v7H3Z'},
  {href: '/profiles?type=candidate', label: 'প্রার্থী', icon: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2'},
  {href: '/news', label: 'খবর', icon: 'M3 4h15v15a2 2 0 0 0 4 0V8h-4M3 4v15a2 2 0 0 0 2 2h15M7 9h7M7 13h7M7 17h4'},
  {href: '/media#videos', label: 'ভিডিও', icon: 'M2 5h20v14H2ZM10 9l5 3-5 3Z'},
];

function Icon({path}: {path: string}) {
  return <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" aria-hidden="true"><path d={path}/></svg>;
}

export default function PublicNavigation({items, children}: {items: readonly Item[]; children: ReactNode}) {
  const pathname = usePathname();
  const menuRef = useRef<HTMLDetailsElement>(null);
  if (/^\/(admin|auth|login)(\/|$)/.test(pathname)) return children;

  const menu = [...portalLinks, ...items.filter(([href]) => !portalLinks.some(([path]) => path === href))];
  const current = (href: string) => pathname === href ? 'page' as const : undefined;

  return <>
    <header className={styles.header}>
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
          <Link href="/news" className={styles.desktopLink} aria-current={current('/news')}>খবর</Link>
          <Link href="/areas" className={styles.desktopLink} aria-current={current('/areas')}>এলাকা</Link>
          <Link href="/media" className={styles.desktopLink} aria-current={current('/media')}>ভিডিও ও ছবি</Link>
          <Link className={styles.join} href="/join" aria-current={current('/join')}>যোগ দিন</Link>
          <details ref={menuRef} key={pathname} className={styles.menu}>
            <summary>মেনু</summary>
            <div className={styles.list}>
              {menu.map(([href, label]) => <Link key={href} href={href} aria-current={current(href)}
                onClick={event => event.currentTarget.closest('details')?.removeAttribute('open')}>{label}</Link>)}
            </div>
          </details>
        </nav>
      </div>
    </header>
    <nav className={styles.bottom} aria-label="মোবাইল নেভিগেশন">
      {shortcuts.map(({href, label, icon}) => {
        const base = href.split(/[?#]/)[0];
        const active = pathname === base || pathname.startsWith(base + '/');
        return <Link key={href} href={href} prefetch={false} aria-current={active ? 'page' : undefined}>
          <Icon path={icon}/>{label}
        </Link>;
      })}
      <button type="button" popoverTarget="mobile-links" onClick={() => {
        // Older mobile browsers can still open the native header menu.
        if (!('showPopover' in HTMLElement.prototype) && menuRef.current) {
          menuRef.current.open = !menuRef.current.open;
        }
      }}>
        <Icon path="M3 5h18M3 12h18M3 19h18"/>মেনু
      </button>
      <div id="mobile-links" key={pathname} popover="auto" className={styles.mobileLinks}>
        {menu.map(([href, label]) => <Link key={href} href={href} prefetch={false}
          aria-current={current(href)} onClick={event => event.currentTarget.parentElement?.hidePopover()}>
          {label}
        </Link>)}
      </div>
    </nav>
  </>;
}
