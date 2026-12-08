import Link from 'next/link';
import Image from 'next/image';
import styles from './portal.module.css';
import cine from './home-cinematic.module.css';

export default function HomeHero() {
  return <section className={styles.hero} aria-labelledby="home-title">
    <div className={cine.barTop} aria-hidden="true"/>
    <div className={cine.barBottom} aria-hidden="true"/>
    <div className={cine.grain} aria-hidden="true"/>
    <div className={`${styles.shell} ${styles.heroInner}`}>
      <div className={styles.heroCopy}>
        <span className={cine.lineA} lang="en">AMAR</span>
        <h1 className={cine.lineB} id="home-title" lang="en">CUMILLA–1</h1>
        <strong className={cine.lineC}>দাউদকান্দি ও মেঘনা</strong>
        <p>দাউদকান্দি ও মেঘনার সংবাদ, নেতৃত্ব, কর্মসূচি ও এলাকার আপডেট — এক জায়গায়।</p>
        <div className={styles.heroActions}>
          <a className={styles.heroPrimary} href="#upcoming-elections">আসন্ন নির্বাচন <span aria-hidden="true">↓</span></a>
          <Link className={styles.heroSecondary} href="/news">সর্বশেষ খবর <span aria-hidden="true">→</span></Link>
        </div>
      </div>
      <div className={styles.collage}>
        <figure className={styles.heroPrimaryPhoto}>
          <Image className={cine.kenburns} src="/march-image" width={1536} height={1009}
            sizes="(max-width: 699px) calc(100vw - 46px), 53vw"
            loading="eager" fetchPriority="high" alt="দাউদকান্দিতে স্থানীয় জনসমাগম ও কার্যক্রমের দৃশ্য"/>
        </figure>
        <figure className={styles.heroSecondaryPhoto}>
          <Image src="/leaders-image" width={1536} height={1152}
            sizes="(max-width: 699px) 38vw, 22vw" alt="স্থানীয় নেতৃত্বের দলীয় ছবি"/>
        </figure>
      </div>
    </div>
  </section>;
}
