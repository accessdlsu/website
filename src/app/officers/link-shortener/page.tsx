import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { getDB } from '@/lib/db';
import { PageHeader } from '@/components/ui/page-header';
import LinkShortenerClient from './LinkShortenerClient';

export default async function LinkShortenerPage() {
  const session = await auth();

  if (!session?.user?.email) {
    redirect('/');
  }

  const DB = await getDB();

  // Check if the user is an officer
  const result = await DB.prepare(
    'SELECT id, name, position FROM officers WHERE email = ?'
  ).bind(session.user.email).first();

  if (!result) {
    redirect('/');
  }

  return (
    <main className="min-h-screen bg-[#0e1914] pt-40 pb-20 md:pt-28 px-6 text-[#edf8e6]">
      <div className="max-w-5xl mx-auto">
        <PageHeader
          title="Link Shortener"
          description="Create and manage shortened links for ACCESS resources and events."
        >
          <span className="inline-flex items-center border-2 border-[#48654c] bg-[#18281f] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#b3ed79] [font-family:var(--font-pixel,monospace)]">
            Officer Tools
          </span>
        </PageHeader>

        <LinkShortenerClient />
      </div>
    </main>
  );
}