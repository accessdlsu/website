import { ArchiveGlyph } from "@/components/site/ArchiveGlyphs";
import s from "@/components/site/ArchiveStory.module.css";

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

export const officerGroups = [
  { title: "Executive Board", officers: EXECUTIVE_BOARD },
  { title: "Executive Committee", officers: EXECUTIVE_COMMITTEE },
  { title: "Committee Officers", officers: COMMITTEES.flatMap(({ role, names }) => names.map(name => ({ name, role }))) },
];

export function OfficerCredits() {
  return (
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
  );
}
