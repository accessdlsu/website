import { githubToken } from "./githubApp.ts";

type Repo = {
  name: string; description: string | null; language: string | null; private: boolean;
  stargazers_count: number; forks_count: number; pushed_at: string; default_branch: string;
};
type Stat = {
  author: { login: string } | null;
  weeks: { a: number; d: number }[];
};
type Commit = {
  sha: string;
  author: { login: string; id: number; type: string; html_url: string } | null;
  commit: { message: string; author: { name: string }; committer: { date: string } };
};
function isUserProfile(author: Commit["author"]) {
  return author?.type === "User" && Number.isSafeInteger(author.id) && author.id > 0 &&
    typeof author.login === "string" && /^[a-z0-9][a-z0-9_-]*$/i.test(author.login) &&
    !["ghost", "invalid-email-address"].includes(author.login.toLowerCase()) &&
    author.html_url?.toLowerCase() === "https://github.com/" + author.login.toLowerCase();
}

type Issue = {
  html_url: string; title: string; number: number; updated_at: string; comments: number;
  state: string; user: { login: string } | null; pull_request?: { merged_at?: string | null };
};

async function github<T>(path: string): Promise<T | null> {
  try {
    const token = await githubToken();
    const response = await fetch("https://api.github.com/" + path, {
      headers: {
        Accept: "application/vnd.github+json", "User-Agent": "ACCESS-DLSU",
        ...(token ? { Authorization: "Bearer " + token } : {}),
      },
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
    // GitHub returns 202 while computing repository statistics.
    if (response.status !== 200) return null;
    return await response.json() as T;
  } catch {
    return null;
  }
}

async function repositories() {
  const repos: Repo[] = [];
  for (let page = 1; ; page++) {
    const batch = await github<Repo[]>("orgs/accessdlsu/repos?type=public&sort=pushed&per_page=100&page=" + page);
    if (!Array.isArray(batch)) return null;
    repos.push(...batch.filter(repo => repo.private === false && /^[\w.-]+$/.test(repo.name)));
    if (batch.length < 100) return repos;
  }
}

async function discussions(kind: "issue" | "pr") {
  const params = new URLSearchParams({ q: "org:accessdlsu is:public is:" + kind, sort: "updated", per_page: "30" });
  const result = await github<{ items: Issue[] }>("search/issues?" + params);
  if (!Array.isArray(result?.items)) return null;
  return result.items.flatMap(item => {
    const match = /^https:\/\/github\.com\/accessdlsu\/([\w.-]+)\/(issues|pull)\/\d+$/i.exec(item.html_url);
    if (!match || match[2] !== (kind === "pr" ? "pull" : "issues")) return [];
    return [{
      repo: match[1], url: item.html_url, title: item.title, number: item.number,
      date: item.updated_at, comments: item.comments, author: item.user?.login,
      state: item.pull_request?.merged_at ? "merged" : item.state,
    }];
  });
}

type Branch = { name: string; commit: { sha: string } };

// A full commit SHA pins immutable history. Limit retained pages on warm workers.
const pages = new Map<string, Commit[]>();

async function branchHistory(base: string, fallback: string) {
  const tips = new Map<string, string[]>();
  let incomplete = false;
  for (let page = 1; ; page++) {
    const branches = await github<Branch[]>(base + "/branches?per_page=100&page=" + page);
    if (!Array.isArray(branches)) {
      incomplete = true;
      if (!tips.size && fallback) tips.set(fallback, [fallback]);
      break;
    }
    for (const branch of branches) {
      const tip = branch.commit.sha;
      tips.set(tip, [...(tips.get(tip) ?? []), branch.name]);
    }
    if (branches.length < 100) break;
  }

  // Pin pagination to each tip so a push cannot shift commits between pages.
  const unique = new Map<string, { sha: string; login?: string; authorId?: number; author: string; message: string; date: string; branches: string[] }>();
  await Promise.all([...tips].map(async ([tip, branches]) => {
    for (let page = 1; ; page++) {
      const params = new URLSearchParams({ sha: tip, per_page: "100", page: String(page) });
      const path = base + "/commits?" + params;
      const batch = pages.get(path) ?? await github<Commit[]>(path);
      if (batch && /^[a-f0-9]{40}$/.test(tip) && !pages.has(path)) {
        if (pages.size >= 64) pages.delete(pages.keys().next().value!);
        pages.set(path, batch);
      }
      if (!Array.isArray(batch)) {
        incomplete = true;
        break;
      }
      for (const { sha, author, commit } of batch) {
        const existing = unique.get(sha);
        if (existing) existing.branches.push(...branches);
        else unique.set(sha, {
          sha, login: isUserProfile(author) ? author?.login : undefined, authorId: author?.id,
          author: author?.login ?? commit.author.name,
          message: commit.message.split("\n")[0], date: commit.committer.date, branches: [...branches],
        });
      }
      if (batch.length < 100) break;
    }
  }));
  return { commits: [...unique.values()], incomplete };
}

async function projectActivity() {
  const repos = await repositories();
  if (!repos) return null;
  const projects = await Promise.all(repos.map(async repo => {
    const base = "repos/accessdlsu/" + repo.name;
    const [stats, history] = await Promise.all([
      github<Stat[]>(base + "/stats/contributors"),
      branchHistory(base, repo.default_branch),
    ]);
    const { name, description, language, pushed_at, default_branch, stargazers_count, forks_count } = repo;
    return {
      project: { name, description, language, pushed_at, default_branch, stargazers_count, forks_count },
      stats,
      ...history,
    };
  }));
  type Person = { login: string; authorId?: number; commits: number; added: number; deleted: number; repos: string[] };
  const people = new Map<string, Person>();
  for (const { project, commits } of projects) {
    for (const { login, authorId } of commits) {
      if (!login) continue;
      const key = login.toLowerCase();
      const person: Person = people.get(key) ?? { login, authorId, commits: 0, added: 0, deleted: 0, repos: [] };
      person.commits++;
      if (!person.repos.includes(project.name)) person.repos.push(project.name);
      people.set(key, person);
    }
  }
  for (const { stats } of projects) {
    for (const { author, weeks } of stats ?? []) {
      const person = author && people.get(author.login.toLowerCase());
      if (!person) continue;
      for (const week of weeks) {
        person.added += week.a;
        person.deleted += week.d;
      }
    }
  }
  return {
    repos: projects.map(row => row.project),
    contributors: [...people.values()].sort((a, b) => b.commits - a.commits || a.login.localeCompare(b.login)),
    commits: projects.flatMap(({ project, commits }) =>
      commits.map(commit => ({ ...commit, repo: project.name, branches: commit.branches.sort() }))
    ).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 30),
    incompleteStats: projects.some(row => row.incomplete || !row.stats),
    incompleteCommits: projects.some(row => row.incomplete),
  };
}

export async function getActivity() {
  const [projects, issues, pulls] = await Promise.all([projectActivity(), discussions("issue"), discussions("pr")]);
  return { projects, issues, pulls };
}

export type ActivityData = Awaited<ReturnType<typeof getActivity>>;
