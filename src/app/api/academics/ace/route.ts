import { getCloudflareContext } from '@opennextjs/cloudflare';
import { auth } from '@/lib/auth';
import { getDB } from '@/lib/db';
import { generate, parseInput, reserveAttempt } from './study';

function reply(data: object, status = 200) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } });
}

async function readBody(request: Request) {
  if (!request.body) return;
  const reader = request.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let size = 0;
  let text = '';
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > 25000) {
      await reader.cancel();
      return;
    }
    text += decoder.decode(value, { stream: true });
  }
  return parseInput(JSON.parse(text + decoder.decode()));
}

export async function POST(request: Request) {
  const email = (await auth())?.user?.email?.trim().toLowerCase();
  if (!email) return reply({ error: 'Sign in to use Ace.' }, 401);
  if (!/^[^@\s]+@dlsu\.edu\.ph$/.test(email)) return reply({ error: 'DLSU accounts only.' }, 403);
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
    return reply({ error: 'Expected JSON.' }, 415);
  }
  const input = await readBody(request).catch(() => undefined);
  if (!input) return reply({ error: 'Choose a mode and enter 1–4,000 characters.' }, 400);

  try {
    const { env } = await getCloudflareContext({ async: true });
    const ai = (env as { AI?: { run(model: string, options: object): Promise<unknown> } }).AI;
    if (!ai) return reply({ error: 'Ace is unavailable right now.' }, 503);
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(email));
    const key = btoa(String.fromCharCode(...new Uint8Array(digest)));
    const db = await getDB();
    const reserved = await db.prepare(reserveAttempt).bind(key).first();
    if (!reserved) return reply({ error: 'Daily limit reached. Try again after midnight UTC.' }, 429);
    return reply(await generate(input, (model, options) => ai.run(model, options)));
  } catch {
    return reply({ error: 'Ace could not complete this request. Try again later.' }, 503);
  }
}
