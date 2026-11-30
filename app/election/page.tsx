import Link from 'next/link';
import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {getElectionOverview,getElectionSettings} from '../../lib/election';
import ElectionPublication from './publication';
import styles from './election.module.css';

export const dynamic='force-dynamic';
export const metadata:Metadata={title:'ইউনিয়ন নির্বাচন ফলাফল',description:'দাউদকান্দি ও মেঘনার ইউনিয়নভিত্তিক লাইভ ও যাচাইকৃত নির্বাচন ফলাফল।'};

const upazilaName=(v:string)=>v==='daudkandi'?'দাউদকান্দি':'মেঘনা';
const statusName:Record<string,string>={setup:'প্রস্তুতি',live:'LIVE',completed:'সম্পন্ন',official:'অফিসিয়াল'};
const formatTime=(value:string|null)=>value?new Date(value).toLocaleString('bn-BD',{timeZone:'Asia/Dhaka',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}):'ফল আসেনি';

export default async function ElectionPage(){
  const settings = await getElectionSettings().catch(() => undefined);
  if (settings === undefined) return <ElectionPublication/>;
  if (settings && !settings.public_enabled) notFound();
  const overview = await getElectionOverview().catch(() => undefined);
  if (!overview) return <ElectionPublication/>;
  const reported = overview.reduce((sum, row) => sum + row.centresReported, 0);
  const total = overview.reduce((sum, row) => sum + row.centresTotal, 0);
  const updates = overview.flatMap(row => row.lastUpdated ? [row.lastUpdated] : []);
  const updated = updates.reduce<string | null>((latest, time) =>
    !latest || Date.parse(time) > Date.parse(latest) ? time : latest, null);
  const electionDay = settings?.election_day && new Date(settings.election_day + 'T00:00:00+06:00')
    .toLocaleDateString('bn-BD', {timeZone:'Asia/Dhaka', year:'numeric', month:'long', day:'numeric'});
  return <ElectionPublication data={{
    title: 'ইউনিয়ন নির্বাচন ফলাফল', reported, total, updated, live: !!settings?.live_mode,
    official: overview.length > 0 && overview.every(item => item.election.status === 'official'),
    note: settings?.note, context: electionDay ? 'ভোটের দিন ' + electionDay : undefined,
  }}>
    {overview.length > 0 && <section className={styles.content}>
      <div className={styles.grid}>{overview.map(item=>{
        const pct=item.centresTotal?Math.round(item.centresReported/item.centresTotal*100):0;
        const leader=item.candidates[0];
        const noResults=item.centresReported===0;
        return <Link className={styles.card} href={`/election/${item.election.upazila}/${item.election.union_slug}`} key={item.election.id}>
          <div className={styles.cardTop}><div><small>{upazilaName(item.election.upazila)} উপজেলা</small><h2>{item.election.union_name}</h2></div><span className={`${styles.status} ${item.election.status==='live'?styles.live:''}`}>{statusName[item.election.status]??item.election.status}</span></div>
          <div className={styles.progress}><span style={{width:`${pct}%`}}/></div>
          <div className={styles.progressText}><span>কেন্দ্র রিপোর্ট করেছে</span><b>{item.centresReported.toLocaleString('bn-BD')} / {item.centresTotal.toLocaleString('bn-BD')}</b></div>
          <div className={styles.cardStats}><span>গণনা {item.ballots.toLocaleString('bn-BD')} ভোট</span><span>{item.turnoutPct===null?'উপস্থিতি —':`উপস্থিতি ${item.turnoutPct.toLocaleString('bn-BD')}%`}</span></div>
          <div className={styles.leader}>{!leader?<><strong>প্রার্থী তালিকা এখনো প্রকাশিত হয়নি</strong><span>ঘোষিত প্রার্থীদের নাম এখানে দেখা যাবে</span></>:noResults?<><strong>ফল আসা শুরু হয়নি</strong><span>কেন্দ্রের ফল প্রকাশ হলে এখানে দেখা যাবে</span></>:item.tied?<><strong>সমান ভোট</strong><span>শীর্ষ প্রার্থীরা {leader.votes.toLocaleString('bn-BD')} ভোটে সমান</span></>:<><strong>{leader.name}</strong><span>{leader.votes.toLocaleString('bn-BD')} ভোট{leader.symbol?` · ${leader.symbol}`:''}{item.candidates.length>1?` · ব্যবধান ${item.leadMargin.toLocaleString('bn-BD')}`:''}</span></>}</div>
          <div className={styles.lastUpdate}>সর্বশেষ আপডেট: {formatTime(item.lastUpdated)}</div>
          <div className={styles.arrow}><span>ইউনিয়নের বিস্তারিত ফল</span><b>→</b></div>
        </Link>})}</div>
    </section>}
  </ElectionPublication>;
}
