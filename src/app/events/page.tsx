import EventList from "./EventList";

export const metadata = { title: "Events | ACCESS DLSU" };
export const dynamic = "force-dynamic";

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>;
}) {
  const { category } = await searchParams;
  return <EventList initialCategory={typeof category === "string" ? category : ""} />;
}
