import Board, { type Query } from "@/app/blog/Board";

export const metadata = { title: "Project Gallery | ACCESS DLSU" };
export const dynamic = "force-dynamic";

export default async function Projects({ searchParams }: Query) {
  return <Board kind="project" query={await searchParams} />;
}
