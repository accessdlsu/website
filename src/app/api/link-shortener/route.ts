import { NextResponse } from 'next/server';
import { getDB } from '@/lib/db';
import { auth } from '@/lib/auth';

type CreateBody = {
	target_url: string;
	slug?: string;
	expires_at?: string | null; // ISO datetime string
};

type UpdateBody = {
	id?: number;
	target_url?: string;
	slug?: string;
	expires_at?: string | null;
};

type DeleteBody = {
	id?: number;
};

function isSafeUrl(raw: string): boolean {
	try {
		const parsed = new URL(raw);
		return parsed.protocol === 'http:' || parsed.protocol === 'https:';
	} catch {
		return false;
	}
}

export async function GET() {
	try {
		const DB = await getDB();

		// only return non-archived links, joining officer display name
		const rows = await DB.prepare(
			`SELECT l.id, l.slug, l.target_url, l.clicks, l.created_at, l.created_by, l.expires_at,
			        COALESCE(o.name, l.created_by) AS created_by_name
			   FROM links l
			   LEFT JOIN officers o ON LOWER(o.email) = LOWER(l.created_by)
			  WHERE l.archived = 0
			  ORDER BY l.created_at DESC`
		).all();

		return NextResponse.json(
			{ links: rows.results || [] },
			{ headers: { 'Cache-Control': 'no-store' } }
		);
	} catch (error) {
		console.error('Error listing links:', error);
		return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
	}
}

export async function POST(req: Request) {
	try {
		// require auth to create links and record creator
		const session = await auth();
		if (!session?.user?.email) {
			return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
		}

		const body = (await req.json()) as CreateBody;

		if (!body?.target_url) {
			return NextResponse.json({ error: 'target_url is required' }, { status: 400 });
		}

		// generate simple slug if not provided
		let slug = body.slug?.trim();
		if (!slug) {
			slug = Math.random().toString(36).slice(2, 8);
		}

		const DB = await getDB();

		// ensure uniqueness: try insert and catch constraint violation
		try {
			const insert = await DB.prepare('INSERT INTO links (slug, target_url, created_by, expires_at) VALUES (?, ?, ?, ?)')
				.bind(slug, body.target_url, session.user.email, body.expires_at || null)
				.run();

			return NextResponse.json({ id: insert.meta.last_row_id, slug, target_url: body.target_url });
		} catch (err) {
			// If slug already exists, return 409
			console.error('Insert error:', err);
			return NextResponse.json({ error: 'Slug already exists' }, { status: 409 });
		}

	} catch (error) {
		console.error('Error creating link:', error);
		return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
	}
}

export async function PATCH(req: Request) {
	try {
		const session = await auth();
		if (!session?.user?.email) {
			return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
		}

		const body = (await req.json()) as UpdateBody;
		const id = Number(body?.id);
		const targetUrl = typeof body?.target_url === 'string' ? body.target_url.trim() : '';
		const slug = typeof body?.slug === 'string' ? body.slug.trim() : '';
		const expiresAt = body?.expires_at ? body.expires_at : null;

		if (!Number.isInteger(id) || id <= 0) {
			return NextResponse.json({ error: 'Valid id is required' }, { status: 400 });
		}
		if (!targetUrl || !isSafeUrl(targetUrl)) {
			return NextResponse.json(
				{ error: 'Please enter a valid URL starting with http:// or https://' },
				{ status: 400 }
			);
		}
		if (!slug) {
			return NextResponse.json({ error: 'Slug is required' }, { status: 400 });
		}

		const DB = await getDB();

		try {
			const result = await DB.prepare(
				'UPDATE links SET target_url = ?, slug = ?, expires_at = ? WHERE id = ?'
			)
				.bind(targetUrl, slug, expiresAt, id)
				.run();

			if (!result.meta?.changes) {
				return NextResponse.json({ error: 'Link not found' }, { status: 404 });
			}

			return NextResponse.json({ success: true, id, slug, target_url: targetUrl, expires_at: expiresAt });
		} catch (err) {
			const msg = err instanceof Error ? err.message : String(err);
			if (msg.includes('UNIQUE constraint failed')) {
				return NextResponse.json({ error: 'Slug already exists' }, { status: 409 });
			}
			console.error('Update error:', err);
			return NextResponse.json({ error: 'Failed to update link' }, { status: 500 });
		}
	} catch (error) {
		console.error('Error updating link:', error);
		return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
	}
}

export async function DELETE(req: Request) {
	try {
		const body = (await req.json()) as DeleteBody;
		const id = body?.id;
		if (!id) return NextResponse.json({ error: 'id is required' }, { status: 400 });

		const DB = await getDB();

		await DB.prepare('DELETE FROM links WHERE id = ?').bind(id).run();
		return NextResponse.json({ success: true });
	} catch (error) {
		console.error('Error deleting link:', error);
		return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
	}
}
