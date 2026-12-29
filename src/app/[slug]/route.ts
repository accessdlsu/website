import { NextResponse } from "next/server";

import { getRedirectTarget } from "@/lib/link-shortener";
import { getDB } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * Renders the site 404 page for a slug miss. Route handlers cannot use
 * `NextResponse.rewrite()` in this Next.js version, so the styled page is fetched
 * from its static route and re-served here with a real 404 status.
 */
async function notFoundPage(url: URL) {
  try {
    const target = new URL("/route-not-found", url);
    target.searchParams.set("from", url.pathname);
    const res = await fetch(target, { cache: "no-store" });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const html = await res.text();
    return new Response(html, {
      status: 404,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
        "x-robots-tag": "noindex",
      },
    });
  } catch (error) {
    console.error("Error rendering 404 page:", error);
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const parts = url.pathname.split("/").filter(Boolean);
  const slug = parts[parts.length - 1];

  try {
    const res = await getRedirectTarget(await getDB(), slug);

    if (res.status === "ok") {
      return NextResponse.redirect(res.target_url);
    }

    if (res.status === "not-found") {
      return await notFoundPage(url);
    }

    console.error("Redirect helper error:", res.error);
  } catch (error) {
    console.error("Error redirecting slug (root):", error);
  }

  return await notFoundPage(url);
}
