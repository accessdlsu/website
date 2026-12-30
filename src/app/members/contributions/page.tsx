import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { readActivity } from "@/lib/activityCache";
import { getDB } from "@/lib/db";
import { githubPixelPath } from "@/components/site/githubPixelPath";
import Activity from "./Activity";
import s from "./activity.module.css";

export const metadata = { title: "GitHub contributions | ACCESS DLSU" };

async function Dashboard() {
  return <Activity data={await readActivity(await getDB())} />;
}

export default async function ContributionsPage() {
  const email = (await auth())?.user?.email?.toLowerCase();
  if (!email?.endsWith("@dlsu.edu.ph")) redirect("/");
  return (
    <main className={s.page}>
      <div className={s.wrap}>
        <header className={s.hero}>
          <svg width="48" height="48" viewBox="0 0 16 16" fill="currentColor" shapeRendering="crispEdges" aria-hidden>
            <path d={githubPixelPath} fillRule="evenodd" />
          </svg>
          <div>
            <h1><span translate="no">accessdlsu</span> / <strong>GitHub contributions</strong></h1>
            <p>Explore contributions across all public ACCESS GitHub projects.</p>
          </div>
        </header>
        <Suspense fallback={<p role="status">Checking GitHub…</p>}><Dashboard /></Suspense>
      </div>
    </main>
  );
}
