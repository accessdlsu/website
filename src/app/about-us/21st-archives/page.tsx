import { ArchiveSlide } from "@/components/site/ArchiveGallery";
import { ArchiveGlyph, type ArchiveGlyphKind } from "@/components/site/ArchiveGlyphs";
import { PageHeader } from "@/components/ui/page-header";
import s from "@/components/site/ArchiveStory.module.css";

type Slide = { src: string; label: string };
type Chapter = {
  id: string;
  title: string;
  description: string;
  glyph: ArchiveGlyphKind;
  slides: Slide[];
};

const chapters: Chapter[] = [
  {
    id: "general-assembly",
    title: "General Assembly",
    glyph: "assembly",
    description: "Highlighting the start of the year with our General Assembly, bringing together the entire ACCESS community.",
    slides: [
      { src: "/21st-archives/general-assembly/social-engagements-1.webp", label: "Social Engagements — ACCESS 21st Debut, ACe is Dating the Gangster, ACCESSChella" },
      { src: "/21st-archives/general-assembly/social-engagements-2.webp", label: "Social Engagements — ACCESS Pantasya: CpE Month Culmination Night" },
    ],
  },
  {
    id: "seminars",
    title: "Seminars",
    glyph: "seminars",
    description: "Empowering our members with industry-leading knowledge through various technical seminars.",
    slides: [
      { src: "/21st-archives/seminars/dungeons-and-datasets.webp", label: "Dungeons & Datasets: The Intelligence Behind the Machine" },
      { src: "/21st-archives/seminars/startup-shooting-for-the-stars.webp", label: "Startup: Shooting for the Stars and Up" },
      { src: "/21st-archives/seminars/tea-tactics-tech.webp", label: "Tea, Tactics, & Tech: A Beginner's Guide to Freelance Programming" },
      { src: "/21st-archives/seminars/print-the-future.webp", label: "Print the Future: Introduction to 3D Modeling and Fabrication" },
      { src: "/21st-archives/seminars/iteach-arduino.webp", label: "iTeach Arduino: The Future Starts with Those Who Dare to Learn" },
      { src: "/21st-archives/seminars/ai-accessing-intelligence.webp", label: "AI: ACCESSing Intelligence Bridging Academe, Industry, and Society" },
      { src: "/21st-archives/seminars/leap2026-hivemind.webp", label: "LEAP 2026: Hive Mind - Revolutionizing the Harvest with Swarm Robotics" },
      { src: "/21st-archives/seminars/byte2026.webp", label: "ACCESS BYTE: Beyond Your Technical Expertise 2026" },
      { src: "/21st-archives/seminars/ctrl-alt-delete.webp", label: "Ctrl + Alt + Delete: Control Your Stress, Alter the Mind, Delete Negativity" },
    ],
  },
  {
    id: "informative-materials",
    title: "Informative Materials",
    glyph: "materials",
    description: "Bite-sized, shareable content that made technical concepts easier to digest for the ACCESS community.",
    slides: [
      { src: "/21st-archives/informative-materials/informative-materials.webp", label: "Informative Materials — Gotta Code Them All, ACE Your Debugging Skills, MythBugs, Trivia Bytes, CPE 7D's" },
    ],
  },
  {
    id: "academic-support",
    title: "Academic Support: Reviewers",
    glyph: "academics",
    description: 'Providing comprehensive academic resources, reviewers to help Computer Engineering students excel — "ACCESSing Reviewers" covered long quizzes across the CpE curriculum this academic year.',
    slides: [
      { src: "/21st-archives/reviewers/academic-support.webp", label: "Academic Support — This Academic Year" },
      { src: "/21st-archives/reviewers/reviewers.webp", label: "ACCESSing Reviewers" },
    ],
  },
  {
    id: "collab-department",
    title: "Collab with Department",
    glyph: "department",
    description: "Working hand-in-hand with the DLSU Computer Engineering Department to align goals and improve the student experience.",
    slides: [
      { src: "/21st-archives/collab-department/frosh-convocation.webp", label: "Collab with Department: Frosh Convocation" },
      { src: "/21st-archives/collab-department/icpep2026-delegation.webp", label: "Collab with Department: ICPEP 2026 Delegation" },
      { src: "/21st-archives/collab-department/greening2026.webp", label: "Collab with Department: Greening 2026" },
    ],
  },
  {
    id: "icpep-ncr",
    title: "ICpEP.se NCR Involvement",
    glyph: "icpep",
    description: "Actively participating and representing the university in the Institute of Computer Engineers of the Philippines Student Edition - National Capital Region (ICpEP.se-NCR).",
    slides: [
      { src: "/21st-archives/icpep-ncr/icpep-ncr-involvement.webp", label: "ICpEP.se NCR Involvement" },
    ],
  },
  {
    id: "partnerships",
    title: "Partnerships Established",
    glyph: "partnerships",
    description: "Forging strong ties with industry leaders, tech communities, and other student organizations to create more opportunities—including proud partnerships with ASME, Red Cross Youth, and UVMW 2026.",
    slides: [
      { src: "/21st-archives/partnerships/animo-christmas.webp", label: "Partnerships Established — ANIMO Christmas, Arduino Day 2026, Baylayn 2026" },
      { src: "/21st-archives/partnerships/community-partners.webp", label: "Partnerships Established — Community Partner Highlights, DataCamp Donates" },
      { src: "/21st-archives/partnerships/dlsu-libraries.webp", label: "Partnerships Established — DLSU Libraries" },
      { src: "/21st-archives/partnerships/sqz28-delegation.webp", label: "Partnerships Established — SQZ 28 Delegation and Partnership" },
      { src: "/21st-archives/partnerships/leap2026-website.webp", label: "Partnerships Established — LEAP 2026 Website x CSO" },
    ],
  },
];

const EXECUTIVE_BOARD = [
  { role: "President", name: "Angelica Gregorio" },
  { role: "EVP for Internals", name: "Elishah Angeline Antonio" },
  { role: "EVP for Externals", name: "Ron John Galvez" },
  { role: "EVP for Operations", name: "Christian John Alado" },
];

const EXECUTIVE_COMMITTEE = [
  { role: "VP for Academics", name: "Sophia Danielle Chua" },
  { role: "VP for Affiliations", name: "Russell Ian Eleydo" },
  { role: "VP for Alliances", name: "Raina Liane Zoleta" },
  { role: "VP for Documentations", name: "Alexander Gabriel Guinto" },
  { role: "VP for Events", name: "Zach Nathan Tonducan" },
  { role: "VP for Finance", name: "Josh Angelo Ty" },
  { role: "VP for Human Resources", name: "Johann Huang" },
  { role: "VP for Logistics", name: "Elijah Gabriel Yu" },
  { role: "VP for Promotions", name: "Xhane Paulei Batiller" },
];

const COMMITTEES = [
  { role: "Promotions", names: ["Charles Rodley Mercado", "Gabrielle Calma", "Justin Maenard Pallasigui", "Justine Lumilan", "Martin Cross Valdez", "Sophia Kathleen Lansangan", "Yohann Elijah Rigo"] },
  { role: "Finance", names: ["Alessandre James Balmes", "Evangeline Beatriz Espiritu", "Hazel Melody Chua", "Johanna Claudia Marice Alquitran", "Katrina Gao", "Margaret Ramos", "Ramon Miguel Recalde"] },
  { role: "Logistics", names: ["Emmanuel Edreisa", "Hanns Dominic Angsanto", "Jaekel Terrence Pangan", "Jared Joshua Lofamia", "Jian Gabriel Toledo", "Jules Emmanuel Reyes", "Pamela Beatrice Calma", "Rilen Gawat", "Rogelio Sebua Jr."] },
  { role: "Documentations", names: ["Carl Andrei Tafalla", "Eliseo Miguel Quinsaat IV", "Joshua Bout", "Mark Gerald Prieto", "Shamelle Raine Mangubat"] },
  { role: "Alliances", names: ["Aldrich Justin Lotas", "Gill Whenzel Quijano", "John Carlo Cheng Roa", "Marc Jairo Lim", "Wayne Ian Tolentino", "Zamanttha Zyrah Sahidulla"] },
  { role: "Affiliations", names: ["Anton Cabangon", "Cyrill Dasalla", "Khyler Chua", "Kirsten Cudo", "Luis Cantor", "Miguel Antonio Lirazan", "Ysabella Santos"] },
  { role: "Events", names: ["Caeljan Cristobal", "Harold Braeden Estacio", "Janine Claire Nobleza", "John Carl Polintan", "Joshua Andrei Balingit", "Raizen Jorel Jocson"] },
  { role: "Academics", names: ["Aaron Abel Tristan", "Faisal Richard Tamano Jr.", "Ian Brandon Vahlois", "Miguel Andrei Abad", "Nathanael Bajamunde", "Ryan Justin So", "Win Clarence Sy", "Zander Ivo Holoyohoy"] },
  { role: "Human Resources", names: ["Aaron Dionisio", "Evan Punzalan", "Jerome Cruz", "Ron Elmo Kristofer Cabangon", "Sidney Chelsea Tan", "Wendell Jarett Go"] },
];

export default function Archives21stPage() {
  return (
    <main className={s.archivePage}>
      <div className="pt-40 pb-20 md:pt-28 px-6 max-w-7xl mx-auto">
        <div className={s.story}>
          <PageHeader title="21st ACCESS Accomplishments" description="Celebrating the milestones and achievements of our 21st year.">
            <nav className={s.archiveNav} aria-label="Archive sections">
              <a href="#year-in-review" className={s.primaryKey}>
                Year in review
                <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="currentColor" shapeRendering="crispEdges">
                  <path d="M5 1h2v6h2v1H8v1H7v1H5V9H4V8H3V7h2z" />
                </svg>
              </a>
              <a href="#credits" className={s.secondaryKey}>
                Officer credits
                <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="currentColor" shapeRendering="crispEdges">
                  <path d="M5 1h2v6h2v1H8v1H7v1H5V9H4V8H3V7h2z" />
                </svg>
              </a>
            </nav>
          </PageHeader>

        <section id="year-in-review" className={s.review} aria-labelledby="review-title">
          <div className={s.reviewHeading}>
            <ArchiveGlyph kind="credits" className={s.reviewGlyph} />
            <div>
              <span className={s.systemLabel}>ACCESS / Year 21</span>
              <h2 id="review-title">The 21st Year in Review</h2>
            </div>
          </div>

          {chapters.map(({ id, title, description, glyph, slides }, index) => (
            <section key={id} id={id} className={s.chapter} aria-labelledby={`${id}-title`}>
              <div className={s.chapterHeading}>
                <ArchiveGlyph kind={glyph} className={s.chapterGlyph} />
                <div>
                  <span className={s.record}>Record {String(index + 1).padStart(2, "0")}</span>
                  <h3 id={`${id}-title`}>{title}</h3>
                  <p>{description}</p>
                </div>
              </div>
              <div className={s.gallery} data-count={slides.length}>
                {slides.map((slide) => <ArchiveSlide key={slide.src} {...slide} />)}
              </div>
            </section>
          ))}
        </section>

        <section id="credits" className={s.credits} aria-labelledby="credits-title">
          <div className={s.creditsHeading}>
            <span className={s.systemLabel}>ACCESS / Credits</span>
            <h2 id="credits-title">21st Year Credits</h2>
            <p>In recognition of the officers who made this year possible</p>
          </div>

          <div className={s.creditsPanel}>
            <h3>Executive Board</h3>
            <div className={s.board}>
              {EXECUTIVE_BOARD.map(({ role, name }) => (
                <article key={role} className={s.officer}>
                  <ArchiveGlyph kind="credits" className={s.officerGlyph} />
                  <div><p>{role}</p><strong>{name}</strong></div>
                </article>
              ))}
            </div>
          </div>

          <div className={s.creditsPanel}>
            <h3>Executive Committee</h3>
            <div className={s.board}>
              {EXECUTIVE_COMMITTEE.map(({ role, name }) => (
                <article key={role} className={s.officer}>
                  <ArchiveGlyph kind="credits" className={s.officerGlyph} />
                  <div><p>{role}</p><strong>{name}</strong></div>
                </article>
              ))}
            </div>
          </div>

          <div className={s.creditsPanel}>
            <h3>Committee Officers</h3>
            <div className={s.committees}>
              {COMMITTEES.map(({ role, names }) => (
                <article key={role} className={s.committee}>
                  <h4>{role}</h4>
                  <ul>{names.map((name) => <li key={name}>{name}</li>)}</ul>
                </article>
              ))}
            </div>
          </div>

          <p className={s.recognition}>
            This year&apos;s accomplishments were made possible on behalf of the
            tireless efforts of our Executive Board and all our committee officers.
            To the entire ACCESS community — thank you for another year of growth,
            collaboration, and achievement. Here&apos;s to the 22nd year ahead!
          </p>
        </section>
        </div>
      </div>
    </main>
  );
}
