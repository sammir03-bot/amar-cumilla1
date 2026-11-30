import Link from 'next/link';
import {notFound} from 'next/navigation';
import {getElectionDetail,getElectionSettings} from '../../../../lib/election';
import ElectionPublication from '../../publication';
import ElectionCentreBrowser from '../../../../components/election-centre-browser';
import styles from '../../election.module.css';

export const dynamic='force-dynamic';
const upazilaName=(v:string)=>v==='daudkandi'?'দাউদকান্দি':'মেঘনা';

export default async function UnionElection({params}:{params:Promise<{upazila:string;union:string}>}){
  const {upazila,union}=await params;
  const scope = upazila + '/' + union;
  const settings = await getElectionSettings().catch(() => undefined);
  if (settings === undefined) return <ElectionPublication key={scope}/>;
  if (settings && !settings.public_enabled) notFound();
  const data = await getElectionDetail(upazila, union).catch(() => undefined);
  if (data === undefined) return <ElectionPublication key={scope}/>;
  if (!data) notFound();
  const pct=data.centres.length?Math.round(data.centresReported/data.centres.length*100):0;
  const hasResults=data.centresReported>0;
  const winnerLabel=data.election.status==='official'?'অফিসিয়াল ফল':'বর্তমান অবস্থান';
  return <ElectionPublication key={scope} data={{
    title: data.election.union_name, reported: data.centresReported, total: data.centres.length,
    updated: data.lastUpdated, live: !!settings?.live_mode, official: data.election.status === 'official',
    context: upazilaName(upazila) + ' উপজেলা · ' + data.election.title, note: settings?.note,
  }}>
    <section className={styles.content}>
      <Link href="/election" className={styles.back}>← সব ইউনিয়নের ফলাফল</Link>

      <div className={styles.summaryGrid}>
        <article><small>কেন্দ্র রিপোর্টিং</small><strong>{data.centresReported.toLocaleString('bn-BD')} / {data.centres.length.toLocaleString('bn-BD')}</strong><span>{pct.toLocaleString('bn-BD')}% সম্পন্ন</span></article>
        <article><small>গণনা করা ভোট</small><strong>{data.ballots.toLocaleString('bn-BD')}</strong><span>বৈধ {data.validVotes.toLocaleString('bn-BD')} · বাতিল {data.invalidVotes.toLocaleString('bn-BD')}</span></article>
        <article><small>রিপোর্টেড কেন্দ্রের ভোটার</small><strong>{data.registeredReported.toLocaleString('bn-BD')}</strong><span>{data.turnoutPct===null?'ভোটার সংখ্যা সম্পূর্ণ নয়':`উপস্থিতি আনুমানিক ${data.turnoutPct.toLocaleString('bn-BD')}%`}</span></article>
        <article><small>{winnerLabel}</small><strong>{!hasResults?'ফল আসেনি':data.tied?'সমান ভোট':data.candidates[0]?.name??'—'}</strong><span>{hasResults&&!data.tied&&data.candidates.length>1?`ব্যবধান ${data.leadMargin.toLocaleString('bn-BD')} ভোট`:data.tied?'শীর্ষ প্রার্থীরা সমান ভোটে':'সর্বশেষ আপডেট অনুযায়ী'}</span></article>
      </div>

      {data.candidates.length?<div className={styles.candidateGrid}>{data.candidates.map((candidate,index)=>{
        const isLeader=hasResults&&!data.tied&&index===0;
        const isTiedLeader=hasResults&&data.tied&&candidate.votes===data.candidates[0]?.votes;
        return <article className={`${styles.candidate} ${(isLeader||isTiedLeader)?styles.candidateLeader:''}`} key={candidate.id}>
          {candidate.photo_url&&<img src={candidate.photo_url} alt={`${candidate.name} এর ছবি`}/>}<small>{isLeader?(data.election.status==='official'?'সর্বোচ্চ ভোট':'বর্তমানে এগিয়ে'):isTiedLeader?'সমানভাবে এগিয়ে':'প্রার্থী'}</small><h3>{candidate.name}</h3><span>{candidate.symbol||'প্রতীক এখনো ঘোষিত হয়নি'}</span><b>{candidate.votes.toLocaleString('bn-BD')}</b><span>ভোট</span>
        </article>;
      })}</div>:<div className={styles.empty}>এই ইউনিয়নের প্রার্থী তালিকা এখনো প্রকাশিত হয়নি।</div>}

      <ElectionCentreBrowser centres={data.centres}/>
    </section>
  </ElectionPublication>;
}
