import Link from "next/link";
import { ArchiveGlyph } from "@/components/site/ArchiveGlyphs";
import { PageHeader } from "@/components/ui/page-header";
import { SectionHeader } from "@/components/ui/section-header";
import s from "@/components/site/ArchiveStory.module.css";

const activities = [
  {
    kind: "workshops",
    title: "Technical Workshops",
    description: "Hands-on learning sessions covering the latest technologies and industry practices.",
  },
  {
    kind: "network",
    title: "Networking Events",
    description: "Connect with industry professionals, alumni, and fellow students.",
  },
  {
    kind: "academics",
    title: "Academic Support",
    description: "Peer tutoring, study groups, and resource sharing for academic excellence.",
  },
] as const;

export default function AboutPage() {
  return (
    <main className={s.aboutPage}>
      <div className="pt-40 pb-20 md:pt-28 px-6 max-w-7xl mx-auto">
        <div className={s.story}>
        <PageHeader
          title="About ACCESS"
          description="Association of Computer Engineering Students at De La Salle University"
        >
          <Link href="/about-us/21st-archives" className={s.primaryKey}>
            Open the 21st year archive
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="currentColor" shapeRendering="crispEdges">
              <path d="M2 3h3v2h2v2h2v2H7v2H5v2H2v-2h2V9h2V7H4V5H2zm7 0h2v2h2v2h2v2h-2v2h-2v2H9v-2h2V9h2V7h-2V5H9z" fillRule="evenodd" />
            </svg>
          </Link>
        </PageHeader>

        <section className={s.principles} aria-label="Mission and vision">
          <article className={s.panel}>
            <ArchiveGlyph kind="mission" className={s.aboutGlyph} />
            <div>
              <span className={s.systemLabel}>Community objectives</span>
              <h2>Our Mission</h2>
              <p>
                To foster a community of passionate computer engineering students dedicated to
                innovation, collaboration, and excellence in technology. We aim to provide resources,
                opportunities, and support for our members to thrive academically and professionally.
              </p>
            </div>
          </article>
          <article className={s.panel}>
            <ArchiveGlyph kind="vision" className={s.aboutGlyph} />
            <div>
              <span className={s.systemLabel}>Long-term outlook</span>
              <h2>Our Vision</h2>
              <p>
                To be the leading student organization that empowers future computer engineers
                to become industry leaders, innovators, and change-makers in the rapidly evolving
                world of technology.
              </p>
            </div>
          </article>
        </section>

        <section className={s.history} aria-labelledby="history-title">
          <ArchiveGlyph kind="history" className={s.historyGlyph} />
          <div>
            <span className={s.systemLabel}>ACCESS / Save file</span>
            <h2 id="history-title">Our History</h2>
            <p>
              Founded at De La Salle University, ACCESS has been at the forefront of student
              engagement in computer engineering for years. Our organization has grown from a
              small group of passionate students to a thriving community that represents the
              future of technology.
            </p>
            <p>
              Through the years, we&apos;ve organized countless events, workshops, and competitions
              that have helped shape the careers of hundreds of students. Our alumni network
              spans across leading tech companies worldwide.
            </p>
          </div>
        </section>

        <section>
          <SectionHeader title="What We Do" className={s.sectionHeading} />
          <div className={s.activities}>
            {activities.map(({ kind, title, description }) => (
              <article key={title} className={s.activity}>
                <ArchiveGlyph kind={kind} className={s.activityGlyph} />
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>
        </div>
      </div>
    </main>
  );
}
