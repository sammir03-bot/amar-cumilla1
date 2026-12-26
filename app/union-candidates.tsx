import Image from 'next/image';
import Link from 'next/link';
import {unionCandidates, type UnionCandidate} from '../lib/union-candidates';
import styles from './union-candidates.module.css';

function CandidateCard({candidate}: {candidate: UnionCandidate}) {
  return <li>
    <Link className={styles.card} href={`/profiles/${candidate.profileSlug}`} prefetch={false}>
      <span className={styles.photo}>
        <Image src={candidate.photo} alt="" width={400} height={500}
          sizes="(max-width: 699px) 45vw, (max-width: 1240px) 30vw, 370px"/>
        <span className={styles.areaPill}>{candidate.areaName}</span>
      </span>
      <span className={styles.body}>
        <strong>{candidate.name}</strong>
        <span className={styles.office}>{candidate.office}</span>
        {candidate.note && <small>{candidate.note}</small>}
        <span className={styles.detail}>পরিচিতি ও কার্যক্রম <span aria-hidden="true">→</span></span>
      </span>
    </Link>
  </li>;
}

export function CandidateGrid() {
  return <ul className={styles.grid}>
    {unionCandidates.map(candidate => <CandidateCard key={candidate.profileSlug} candidate={candidate}/>)}
  </ul>;
}

export default function UnionCandidates() {
  return <section className={styles.band} id="union-candidates" aria-labelledby="union-candidates-title">
    <div className={styles.shell}>
      <div className={styles.head}>
        <div>
          <p className={styles.kicker}>বাংলাদেশ জামায়াতে ইসলামী মনোনীত</p>
          <h2 id="union-candidates-title">ইউনিয়ন ও পৌরসভা নির্বাচন — আমাদের প্রার্থী</h2>
        </div>
        <p className={styles.lead}>
          দাউদকান্দির ইউনিয়ন পরিষদ ও পৌরসভা নির্বাচনে দাঁড়িপাল্লার প্রার্থীরা।
          বাকি ইউনিয়নের প্রার্থী পরিচিতি শীঘ্রই আসছে।
        </p>
      </div>
      <CandidateGrid/>
    </div>
  </section>;
}
