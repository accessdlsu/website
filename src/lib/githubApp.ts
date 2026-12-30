import { sign } from "node:crypto";

let cached: { token: string; expires: number } | undefined;
let pending: Promise<string> | undefined;

async function issueToken(app: string, installation: string) {
  const key = process.env.GITHUB_APP_PRIVATE_KEY?.replace(/\\n/g, "\n");
  if (!key) throw new Error("Missing GITHUB_APP_PRIVATE_KEY");
  const now = Math.floor(Date.now() / 1000);
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const payload = encode({ alg: "RS256", typ: "JWT" }) + "." +
    encode({ iss: app, iat: now - 60, exp: now + 540 });
  const jwt = payload + "." + sign("RSA-SHA256", Buffer.from(payload), key).toString("base64url");
  const response = await fetch(`https://api.github.com/app/installations/${installation}/access_tokens`, {
    method: "POST",
    headers: { Authorization: "Bearer " + jwt, "User-Agent": "ACCESS-DLSU", Accept: "application/vnd.github+json" },
    cache: "no-store",
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) throw new Error("GitHub App authentication failed: " + response.status);
  const { token, expires_at } = await response.json() as { token: string; expires_at: string };
  cached = { token, expires: Date.parse(expires_at) };
  return token;
}

export function githubToken() {
  const app = process.env.GITHUB_APP_ID;
  const installation = process.env.GITHUB_APP_INSTALLATION_ID;
  if (!app || !installation) return process.env.ACCESS_PUBLIC_GITHUB_TOKEN;
  if (cached && cached.expires > Date.now() + 60_000) return cached.token;
  return pending ??= issueToken(app, installation).finally(() => { pending = undefined; });
}
