import Image from 'next/image';
import {candidateForProfile} from '../../../lib/union-candidates';
import {CandidateActivity} from '../../activity-feed';
import Link from 'next/link';
import ContentImage from '../../../components/content-image';
import {profileArea, type Profile} from '../../../lib/profiles';
import styles from './published-profile.module.css';

function biographyParagraphs(text: string) {
  return text.split(/\r?\n/).map(line => line.trim()).filter(Boolean).flatMap(line => {
    if (line.length <= 420) return [line];
    const paragraphs: string[] = [];
    let paragraph = '';
    for (const sentence of line.split(/(?<=[।!?])|(?<=\.)(?=\s+[A-Z])/u)) {
      if (paragraph.length >= 260 && sentence.trim()) {
        paragraphs.push(paragraph.trim());
        paragraph = '';
      }
      paragraph += sentence;
    }
    if (paragraph.trim()) paragraphs.push(paragraph.trim());
    return paragraphs;
  });
}

export type ProfileDetails = Pick<Profile, 'name' | 'slug' | 'profile_type' | 'area_name' | 'union_name' |
  'upazila' | 'designation' | 'bio' | 'photo_path' | 'photo_url'> & Partial<Profile>;

export default function PublishedProfile({profile, image}: {profile: ProfileDetails; image: string | null}) {
  const candidate = candidateForProfile(profile.slug);
  const area = profileArea(profile);
  const facts = [
    ...(candidate ? [] : [['পদবি / দায়িত্ব', profile.designation], ['এলাকা', area]]),
    ['পেশা', profile.profession],
  ].filter(([, value]) => value);
  return <article className={styles.page}>
    {candidate ? <Link className={styles.back} href="/profiles?type=candidate">← সব প্রার্থী</Link> :
      <Link className={styles.back} href="/profiles">← সব পরিচিতি</Link>}
    <div className={styles.layout}>
      <div className={styles.portrait}>
        {candidate ? <Image src={candidate.photo} alt={profile.name} width={400} height={500}
          sizes="(max-width: 600px) 80px, (max-width: 1180px) 32vw, 370px" loading="eager"/> :
          image ? <ContentImage src={image} alt={profile.name} compact loading="eager"/> :
          <span aria-hidden="true">{profile.name.slice(0,1)}</span>}
      </div>
      <header className={styles.identity}>
        <small>{profile.profile_type === 'candidate' ? 'প্রার্থী পরিচিতি' : 'স্থানীয় দায়িত্বশীল'}</small>
        <h1>{profile.name}</h1>
        <p>{[profile.designation, area].filter(Boolean).join(' · ')}</p>
        {candidate && <nav className={styles.shortcuts} aria-label="প্রার্থীর তথ্য">
          <a href="#activity">কার্যক্রম ↓</a>
          <Link href={`/areas/${candidate.upazila}/${candidate.areaSlug}`}>এলাকার তথ্য →</Link>
        </nav>}
      </header>
      <div className={styles.body}>
        {facts.length > 0 && <dl className={styles.facts}>{facts.map(([label, value]) =>
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
        {profile.bio && <section><h2>পরিচিতি</h2>
          {biographyParagraphs(profile.bio).map((paragraph, i) => <p key={i}>{paragraph}</p>)}
        </section>}
        {candidate && <CandidateActivity area={candidate.areaSlug}/>}
        {profile.education && <section><h2>শিক্ষাগত যোগ্যতা</h2><p>{profile.education}</p></section>}
        {(profile.phone || profile.email || profile.facebook_url || profile.website_url) &&
          <section><h2>যোগাযোগ</h2>
            {profile.phone && <p>ফোন · {profile.phone}</p>}
            {profile.email && <p>ইমেইল · {profile.email}</p>}
            {profile.facebook_url && <p><a href={profile.facebook_url} target="_blank" rel="noreferrer">Facebook প্রোফাইল দেখুন ↗</a></p>}
            {profile.website_url && <p><a href={profile.website_url} target="_blank" rel="noreferrer">ওয়েবসাইট দেখুন ↗</a></p>}
          </section>}
        {profile.source_url && <p className={styles.source}>তথ্যসূত্র · <a href={profile.source_url} target="_blank" rel="noreferrer">মূল উৎস ↗</a></p>}
      </div>
    </div>
  </article>;
}
