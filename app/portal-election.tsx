import Link from 'next/link';
import {bnDate} from '../lib/content';
import {getElectionOverview, type ElectionSettings} from '../lib/election';
import {profileArea, type Profile} from '../lib/profiles';
import {upazilaNames} from '../lib/areas';
import ContentImage from '../components/content-image';
import ElectionLiveRefresh from '../components/election-live-refresh';
import {candidateOffice, upcomingUnionDay} from './portal-content';
import styles from './portal.module.css';

export type ProfileWithPhoto = {profile: Profile; image: string | null};

export function PeopleCards({items}: {items: ProfileWithPhoto[]}) {
  return <ul className={styles.peopleGrid}>
    {items.map(({profile, image}) => <li key={profile.id}>
      <Link className={styles.person} href={`/profiles/${profile.slug}`}>
        {image && <div className={styles.portrait}><ContentImage src={image} alt="" compact/></div>}
        <div>
          <strong>{profile.name}</strong>
          {profile.designation && <span>{profile.designation}</span>}
          {profileArea(profile) && <small>{profileArea(profile)}</small>}
        </div>
        <span className={styles.arrow} aria-hidden="true">→</span>
      </Link>
    </li>)}
  </ul>;
}

const electionSections = [
  {office: 'upazila', id: 'upazila-election', title: 'উপজেলা পরিষদ নির্বাচন'},
  {office: 'union', id: 'union-election', title: 'ইউনিয়ন চেয়ারম্যান নির্বাচন'},
] as const;

export function UpcomingElections({items, settings}: {items: ProfileWithPhoto[]; settings: ElectionSettings | null}) {
  const unionDay = upcomingUnionDay(settings);
  return <section className={styles.electionBand} id="upcoming-elections" aria-labelledby="election-hub">
    <div className={styles.shell}>
      <div className={styles.electionHead}>
        <div><p className={styles.kicker}>দাউদকান্দি ও মেঘনা</p><h2 id="election-hub">আসন্ন নির্বাচন</h2></div>
        <Link className={styles.softButton} href="/sections/archive">নির্বাচনী আর্কাইভ <span aria-hidden="true">→</span></Link>
      </div>
      <div className={styles.electionGrid}>
        {electionSections.map(({office, id, title}) => {
          const candidates = items.filter(({profile}) => candidateOffice(profile) === office);
          return <section key={id} id={id} className={styles.electionCard} aria-labelledby={id + '-title'}>
            <h3 id={id + '-title'}>{title}</h3>
            {office === 'union' && unionDay && <p className={styles.electionDate}>
              ভোটের দিন · <time dateTime={unionDay}>{bnDate(unionDay + 'T00:00:00+06:00')}</time>
            </p>}
            {candidates.length > 0 ? <PeopleCards items={candidates}/> : office === 'union' ? <p className={styles.empty}>
              জামায়াতে ইসলামী মনোনীত প্রার্থীদের পরিচিতি <a href="#union-candidates">নিচের বিভাগে দেখুন ↓</a>
            </p> : <p className={styles.empty}>
              নির্বাচনের তথ্য প্রকাশিত হলে এখানে দেখা যাবে।
            </p>}
          </section>;
        })}
      </div>
      <div className={styles.electionLinks}>
        <Link href="/profiles?type=candidate">প্রকাশিত প্রার্থী পরিচিতি <span aria-hidden="true">→</span></Link>
        {settings?.public_enabled && <Link href="/election">ইউনিয়ন নির্বাচন ফলাফল <span aria-hidden="true">→</span></Link>}
      </div>
    </div>
  </section>;
}

export type ElectionRow = Awaited<ReturnType<typeof getElectionOverview>>[number];
const bnNumber = (count: number) => count.toLocaleString('bn-BD');

export function ElectionResultLinks({rows}: {rows: ElectionRow[]}) {
  return <ul className={styles.storyList}>{rows.map(({election, centresReported, centresTotal, candidates, tied}) => <li key={election.id}>
    <Link className={styles.storyLink} href={`/election/${election.upazila}/${election.union_slug}`}>
      <div>
        <small>{upazilaNames[election.upazila]}</small>
        <strong>{election.union_name}</strong>
        {centresReported > 0 && <small>{bnNumber(centresReported)} / {bnNumber(centresTotal)} কেন্দ্র</small>}
        {centresReported > 0 && candidates.length > 0 && <small>
          {tied ? 'শীর্ষ প্রার্থীদের ভোট সমান' : candidates[0].name} · {bnNumber(candidates[0].votes)} ভোট
        </small>}
      </div>
      <span aria-hidden="true">→</span>
    </Link>
  </li>)}</ul>;
}

export async function LiveElection({settings}: {settings: ElectionSettings | null}) {
  if (!settings?.public_enabled || !settings.live_mode) return null;
  const rows = await getElectionOverview().catch(() => null);
  return <section className={`${styles.shell} ${styles.section}`} aria-labelledby="live-result-title">
    <ElectionLiveRefresh seconds={15}/>
    <div className={styles.heading}>
      <div><span className={styles.live}>লাইভ ফলাফল</span><h2 id="live-result-title">{settings.headline || 'ইউনিয়ন নির্বাচন ফলাফল'}</h2></div>
      <Link className={styles.softButton} href="/election">সব ফল দেখুন <span aria-hidden="true">→</span></Link>
    </div>
    {rows?.length ? <ElectionResultLinks rows={rows.slice(0, 6)}/> : <p className={styles.empty}>
      {rows ? 'কেন্দ্রের ফল প্রকাশ হলে এখানে দেখা যাবে।' : 'ফলাফলের তথ্য আনা যায়নি।'}
    </p>}
    {settings.note && <p className={styles.note}>{settings.note}</p>}
  </section>;
}
