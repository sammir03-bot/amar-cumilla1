import Link from 'next/link';
import {unionCandidates, type UnionCandidate} from '../lib/union-candidates';
import styles from './union-candidates.module.css';

export function CandidateCard({candidate}: {candidate: UnionCandidate}) {
  const href = candidate.profileSlug
    ? `/profiles/${candidate.profileSlug}`
    : `/areas/${candidate.upazila}/${candidate.areaSlug}`;
  return <li>
    <Link className={styles.card} href={href}>
      <span className={styles.photo}>
        <img src={candidate.photo} alt={`${candidate.name} — ${candidate.areaName}`} loading="lazy"/>
        <span className={styles.areaPill}>{candidate.areaName}</span>
      </span>
      <span className={styles.body}>
        <strong>{candidate.name}</strong>
        <span className={styles.office}>{candidate.office}</span>
        {candidate.note && <small>{candidate.note}</small>}
      </span>
    </Link>
  </li>;
}

export default function UnionCandidates() {
  return <section className={styles.band} id="union-candidates" aria-labelledby="union-candidates-title">
    <div className={styles.shell}>
      <div className={styles.head}>
        <div>
          <p className={styles.kicker}>বাংলাদেশ জামায়াতে ইসলামী মনোনীত</p>
          <h2 id="union-candidates-title">ইউনিয়ন নির্বাচন — আমাদের প্রার্থী</h2>
        </div>
        <p className={styles.lead}>
          দাউদকান্দির ইউনিয়ন পরিষদ ও পৌরসভা নির্বাচনে দাঁড়িপাল্লার প্রার্থীরা।
          বাকি ইউনিয়নের প্রার্থী পরিচিতি শীঘ্রই আসছে।
        </p>
      </div>
      <ul className={styles.grid}>
        {unionCandidates.map(candidate => <CandidateCard key={candidate.areaSlug} candidate={candidate}/>)}
      </ul>
    </div>
  </section>;
}
