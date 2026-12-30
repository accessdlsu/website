import { QuestIcon } from "@/components/site/QuestIcon";
import { notFound } from "next/navigation";
import { certificate } from "../../certificate";
import { Print } from "../../Actions";
import pixel from "@/components/site/PixelControls.module.css";
import s from "../../Challenges.module.css";
import cms from "@/app/officers/OfficerCms.module.css";

export default async function CertificatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const award = await certificate(id);
  if (!award) notFound();

  return (
    <main className={`${cms.page} ${s.printPage}`}>
      <div className={cms.inner}>
        <div className={s.board}>
          <article className={`${pixel.panel} ${s.certificate}`}>
            <QuestIcon href="/events/competitions" />
            <strong>★ ACCESS · DLSU ★</strong>
            <h1>Certificate of completion</h1>
            <p>ACCESS certifies that</p>
            <h2>{award.participant}</h2>
            <p>completed {award.title}</p>
            <strong>Skill badge · {award.badge}</strong>
            <small>Issued {award.awarded} UTC · {id}</small>
          </article>
          <Print />
        </div>
      </div>
    </main>
  );
}
