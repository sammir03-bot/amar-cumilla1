import ExternalArrow from '../components/external-arrow';
import {bnDate} from '../lib/content';
import {activities, type Activity} from '../lib/portal-updates';
import styles from './activity-feed.module.css';

function Story({item, feature = false}: {item: Activity; feature?: boolean}) {
  const external = new URL(item.url).hostname !== 'amar-cumilla1.vercel.app';
  return <a href={item.url} className={feature ? styles.lead : styles.story}
    {...external && {target: '_blank', rel: 'noopener noreferrer'}}>
    <span className={styles.meta}><time dateTime={item.date}>{bnDate(item.date)}</time> · {item.place}</span>
    <strong>{item.title}</strong>
    {!external ? <span className={styles.action}>সব প্রার্থী দেখুন →</span> :
      <span className={styles.arrow} role="img" aria-label="ফেসবুকে দেখুন"><ExternalArrow/></span>}
  </a>;
}

export function CandidateActivity({area}: {area: string}) {
  const items = activities.filter(item => item.candidateArea === area);
  return <section id="activity">
    <h2>কার্যক্রম</h2>
    {items.length ? items.map(item => <Story item={item} key={item.url}/>) : <p>কার্যক্রম শীঘ্রই আসছে</p>}
  </section>;
}

export default function ActivityFeed({compact = false}: {compact?: boolean}) {
  const [feature, ...rest] = activities;
  const cards = rest.map(item => <Story key={item.url} item={item}/>);
  return <div className={styles.feed}>
    <div className={styles.top}>
      <Story item={feature} feature/>
      <div className={styles.stack}>{cards.slice(0, 3)}</div>
    </div>
    {compact ? <details className={styles.more}>
      <summary>আরও সংবাদ ও কার্যক্রম</summary>
      <div className={styles.list}>{cards.slice(3)}</div>
    </details> : <div className={styles.list}>{cards.slice(3)}</div>}
  </div>;
}
