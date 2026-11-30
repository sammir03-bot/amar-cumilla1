'use client';

import {useEffect, useState, type ReactNode} from 'react';
import ElectionLiveRefresh from '../../components/election-live-refresh';
import styles from './election.module.css';

export type Publication = {
  reported: number; total: number | null; updated: string | null;
  title: string; context?: string; official?: boolean; note?: string; live: boolean;
};

const defaultNote = 'সংগৃহীত লাইভ ফলাফল; সংশ্লিষ্ট রিটার্নিং অফিসার বা নির্বাচন কমিশনের আনুষ্ঠানিক ঘোষণাই চূড়ান্ত।';
const dateTime = new Intl.DateTimeFormat('bn-BD', {
  timeZone: 'Asia/Dhaka', year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit',
});

export default function ElectionPublication({data, children, loading = false}: {
  data?: Publication; children?: ReactNode; loading?: boolean;
}) {
  // A failed refresh keeps the already published cards and their matching timestamp together.
  const [previous, setPrevious] = useState<{data: Publication; children: ReactNode}>();
  useEffect(() => { if (data) setPrevious({data, children}); }, [data, children]);
  const shown = data ?? previous?.data;
  const hasResults = !!shown && shown.reported > 0;
  let heading = loading ? 'ফলাফলের তথ্য লোড হচ্ছে…' : 'ফলাফলের তথ্য আনা যায়নি';
  let description = '';
  if (shown) {
    heading = 'এখনো ফল প্রকাশিত হয়নি';
    description = 'প্রথম কেন্দ্রের ফল প্রকাশ হলে এখানে দেখা যাবে।';
    if (hasResults) {
      heading = shown.official ? 'আনুষ্ঠানিক ফল প্রকাশিত' : 'কেন্দ্রভিত্তিক ফল প্রকাশ চলছে';
      description = (shown.total ? shown.total.toLocaleString('bn-BD') + 'টি কেন্দ্রের মধ্যে ' : '')
        + shown.reported.toLocaleString('bn-BD') + (shown.total ? 'টির' : 'টি কেন্দ্রের') + ' ফল প্রকাশিত';
    }
  }
  return <div className={styles.page}>
    {shown?.live && <ElectionLiveRefresh seconds={15}/>}
    <section className={styles.publicationHero}><div className={styles.heroInner}>
      <h1>{shown?.title ?? 'ইউনিয়ন নির্বাচন ফলাফল'}</h1>
      <div role="status" aria-atomic="true" className={styles.publicationStatus} data-reported={hasResults}>
        <strong>{heading}</strong>
        {description && <p>{description}</p>}
        {hasResults && shown?.updated && <small>সর্বশেষ ফল প্রকাশ · <time dateTime={shown.updated}>{dateTime.format(new Date(shown.updated))}</time> (বাংলাদেশ সময়)</small>}
        {!data && previous && <p>নতুন আপডেট আনা যায়নি</p>}
      </div>
      <p className={styles.sourceNote}>{shown?.note || defaultNote}</p>
      {shown?.context && <p className={styles.publicationContext}>{shown.context}</p>}
    </div></section>
    {data ? children : previous?.children}
  </div>;
}
