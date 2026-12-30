import Board, { type Query } from "./Board";

export const metadata = { title: "Blog | ACCESS DLSU" };
export const dynamic = "force-dynamic";

export default async function Blog({ searchParams }: Query) {
  return <Board kind="blog" query={await searchParams} />;
}
