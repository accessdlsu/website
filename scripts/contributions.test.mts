import assert from "node:assert/strict";
import test from "node:test";
import { getActivity } from "../src/lib/contributions.ts";

test("public projects combine contributor line changes and deduplicate shared history across branches", async t => {
  t.mock.method(globalThis, "fetch", (input: string) => {
    const url = new URL(input);
    if (url.pathname === "/orgs/accessdlsu/repos") {
      return Response.json([{ name: "one", private: false }, { name: "two", private: false }, { name: "secret", private: true }]);
    }
    if (url.pathname === "/search/issues") {
      const query = url.searchParams.get("q") ?? "";
      assert.match(query, /org:accessdlsu is:public/);
      const path = query.endsWith("is:pr") ? "pull" : "issues";
      return Response.json({ items: ["accessdlsu/one", "other/project"].map(title => ({
        title, user: null, html_url: "https://github.com/" + title + "/" + path + "/1",
        state: "closed", pull_request: path === "pull" ? { merged_at: "2026-01-04" } : undefined,
      })) });
    }
    const first = url.pathname.includes("/one/");
    if (url.pathname.endsWith("/stats/contributors")) return Response.json([
      { author: { login: first ? "Ace" : "ace" }, total: 3, weeks: [{ a: 8, d: 2 }, { a: 4, d: 0 }] },
      { author: { login: "other" }, total: 1, weeks: [] },
    ]);
    if (url.pathname.endsWith("/branches")) return Response.json([
      { name: "main", commit: { sha: "abc" } },
      { name: "release", commit: { sha: "abc" } },
      { name: "feature/test", commit: { sha: "def" } },
    ]);
    const feature = url.searchParams.get("sha") === "def";
    return Response.json((feature ? ["def", "abc"] : ["abc"]).map(sha => ({
      sha, author: { id: 42, type: "User", html_url: "https://github.com/Ace", login: first ? "Ace" : "ace" }, commit: {
        author: { name: "Test" }, message: "Subject\nBody",
        committer: { date: sha === "def" ? (first ? "2026-01-03" : "2026-01-04") : first ? "2026-01-01" : "2026-01-02" },
      },
    })));
  });
  const { projects, issues, pulls } = await getActivity();
  assert.deepEqual(projects?.contributors[0], { login: "Ace", authorId: 42, commits: 4, added: 24, deleted: 4, repos: ["one", "two"] });
  assert.deepEqual(projects?.commits.map(item => item.repo), ["two", "one", "two", "one"]);
  assert.deepEqual(projects?.commits[0].branches, ["feature/test"]);
  assert.deepEqual(projects?.commits[2].branches, ["feature/test", "main", "release"]);
  assert.equal(projects?.commits[0].message, "Subject");
  assert.equal(issues?.length, 1);
  assert.equal(issues?.[0].state, "closed");
  assert.equal(pulls?.[0].state, "merged");
});

test("pending GitHub stats and rate limits do not hide available project data", async t => {
  t.mock.method(globalThis, "fetch", (input: string) =>
    input.includes("/orgs/") ? Response.json([{ name: "one", private: false }])
      : new Response(null, { status: input.endsWith("contributors") ? 202 : 403 }));
  const { projects, issues } = await getActivity();
  assert.equal(projects?.repos.length, 1);
  assert.equal(projects?.incompleteStats, true);
  assert.equal(projects?.incompleteCommits, true);
  assert.equal(issues, null);
});

test("rank only linked GitHub users while retaining all commits", async t => {
  const user = { id: 7, login: "Ace", type: "User", html_url: "https://github.com/Ace" };
  const authors = [user, null, { ...user, id: 0 }, { ...user, type: "Bot" },
    { ...user, login: "invalid-email-address", html_url: "https://github.com/invalid-email-address" },
    { ...user, login: "ghost", html_url: "https://github.com/ghost" },
    { ...user, html_url: "https://github.com/another" }];
  t.mock.method(globalThis, "fetch", (input: string) => {
    const path = new URL(input).pathname;
    if (path.startsWith("/orgs/")) return Response.json([{ name: "one", private: false }]);
    if (path.endsWith("/branches")) return Response.json([{ name: "main", commit: { sha: "abc" } }]);
    if (path.endsWith("/commits")) return Response.json(authors.map((author, i) => ({
      sha: String(i), author, commit: { author: { name: "Test" }, message: "Test", committer: { date: "2026-01-01" } },
    })));
    return Response.json([]);
  });
  const { projects } = await getActivity();
  assert.deepEqual(projects?.contributors.map(person => [person.login, person.commits]), [["Ace", 1]]);
  assert.equal(projects?.commits.length, authors.length);
});

test("limit the combined feed to the newest 30 commits across branches", async t => {
  t.mock.method(globalThis, "fetch", (input: string) => {
    const url = new URL(input);
    if (url.pathname.endsWith("/repos")) return Response.json([{ name: "website", private: false }]);
    if (url.pathname.endsWith("/branches")) return Response.json([
      { name: "main", commit: { sha: "a" } },
      { name: "feature/ui", commit: { sha: "b" } },
    ]);
    if (!url.pathname.endsWith("/commits")) return Response.json([]);
    const tip = url.searchParams.get("sha");
    return Response.json(Array.from({ length: tip === "a" ? 35 : 1 }, (_, i) => ({
      sha: tip + String(i), author: null,
      commit: { author: { name: "Ace" }, message: "Update", committer: { date: tip === "a" ? "2026-02-01" : "2026-03-01" } },
    })));
  });
  const { projects } = await getActivity();
  assert.equal(projects?.commits.length, 30);
  assert.deepEqual(projects?.commits[0].branches, ["feature/ui"]);
});

test("handle unavailable branch history", async t => {
  t.mock.method(globalThis, "fetch", (input: string) => {
    const path = new URL(input).pathname;
    if (path.endsWith("/repos")) return Response.json([{ name: "website", private: false }]);
    if (path.endsWith("/branches")) return Response.json([{ name: "test", commit: { sha: "abc" } }]);
    return new Response(null, { status: 403 });
  });
  const { projects } = await getActivity();
  assert.deepEqual(projects?.commits, []);
  assert.equal(projects?.incompleteCommits, true);
});
