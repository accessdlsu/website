import Image from 'next/image';
import Link from 'next/link';
import styles from './ArchiveHighlights.module.css';

const highlights = [
  {
    title: 'Hive Mind',
    category: 'Robotics',
    path: 'seminars/leap2026-hivemind',
    chapter: 'seminars',
    summary: 'At LEAP 2026, ACCESS explored how swarms of robots can work together to harvest crops.',
  },
  {
    title: 'ICpEP Delegation',
    category: 'Department',
    path: 'collab-department/icpep2026-delegation',
    chapter: 'collab-department',
    summary: 'ACCESS worked with the DLSU Computer Engineering Department on the delegation to ICpEP 2026.',
  },
  {
    title: 'ACCESS BYTE',
    category: 'Seminar',
    path: 'seminars/byte2026',
    chapter: 'seminars',
    summary: 'The 2026 edition of BYTE asked what computer engineers need beyond technical expertise.',
  },
];

export function ArchiveHighlights() {
  return (
    <section className={styles.archive} aria-label="21st ACCESS archive highlights">
      <div className={styles.inner}>
        <div className={styles.header}>
          <div>
            <span className={styles.eyebrow}>21st ACCESS</span>
            <h2>Archive highlights</h2>
          </div>
          <Link href="/about-us/21st-archives" className={styles.pixelKey}>
            Browse the full archive
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="currentColor" shapeRendering="crispEdges">
              <path d="M2 3h3v2h2v2h2v2H7v2H5v2H2v-2h2V9h2V7H4V5H2zm7 0h2v2h2v2h2v2h-2v2h-2v2H9v-2h2V9h2V7h-2V5H9z" fillRule="evenodd" />
            </svg>
          </Link>
        </div>
        <ul className={styles.shelf}>
          {highlights.map(({ title, category, path, chapter, summary }) => (
            <li key={path}>
              <a className={styles.cartridge} href={`/about-us/21st-archives#${chapter}`}>
                <div className={styles.label}>
                  <span>{category}</span>
                  <time dateTime="2026">2026</time>
                </div>
                <div className={styles.photo}>
                  <Image
                    src={`/21st-archives/${path}-photo.webp`}
                    alt=""
                    fill
                    sizes="(max-width: 800px) 94vw, (max-width: 1200px) 31vw, 360px"
                  />
                </div>
                <h3>{title}</h3>
                <p>{summary}</p>
                <span className={styles.action}>
                  View archive slide
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 12 12" fill="currentColor" shapeRendering="crispEdges">
                    <path d="M4 1h7v7H9V5H8v1H7v1H6v1H5v1H4v1H3v1H1V9h1V8h1V7h1V6h1V5h1V4h1V3H4z" />
                  </svg>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
