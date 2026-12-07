export interface UsernamePivotResult {
  username: string;
  githubPublicProfile: {
    checked: boolean;
    exists: boolean;
    login?: string;
    name?: string | null;
    bio?: string | null;
    company?: string | null;
    location?: string | null;
    blog?: string | null;
    publicRepos?: number;
    followers?: number;
    createdAt?: string;
    profileUrl?: string;
    note?: string;
  };
  platformLinks: Array<{
    platform: string;
    category: string;
    url: string;
  }>;
  searchQueries: Array<{
    label: string;
    query: string;
    googleUrl: string;
  }>;
  disclaimer: string;
}

export async function runUsernameProvider(
  rawUsername: string,
): Promise<UsernamePivotResult> {
  const username = rawUsername.trim().replace(/^@/, "");
  const encoded = encodeURIComponent(username);

  let githubPublicProfile: UsernamePivotResult["githubPublicProfile"] = {
    checked: false,
    exists: false,
  };

  try {
    const res = await fetch(`https://api.github.com/users/${encoded}`, {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "OSINTEngine-Research/1.0",
      },
      signal: AbortSignal.timeout(5000),
    });

    if (res.ok) {
      const gh = (await res.json()) as {
        login?: string;
        name?: string | null;
        bio?: string | null;
        company?: string | null;
        location?: string | null;
        blog?: string | null;
        public_repos?: number;
        followers?: number;
        created_at?: string;
        html_url?: string;
      };
      githubPublicProfile = {
        checked: true,
        exists: true,
        login: gh.login,
        name: gh.name ?? null,
        bio: gh.bio ?? null,
        company: gh.company ?? null,
        location: gh.location ?? null,
        blog: gh.blog || null,
        publicRepos: gh.public_repos,
        followers: gh.followers,
        createdAt: gh.created_at,
        profileUrl: gh.html_url,
      };
    } else if (res.status === 404) {
      githubPublicProfile = {
        checked: true,
        exists: false,
        note: "No public GitHub account found for this handle.",
      };
    } else {
      githubPublicProfile = {
        checked: true,
        exists: false,
        note: `GitHub API returned HTTP ${res.status}.`,
      };
    }
  } catch {
    githubPublicProfile = {
      checked: false,
      exists: false,
      note: "GitHub public API check timed out.",
    };
  }

  const platformLinks = [
    {
      platform: "GitHub",
      category: "Developer",
      url: `https://github.com/${encoded}`,
    },
    {
      platform: "GitLab",
      category: "Developer",
      url: `https://gitlab.com/${encoded}`,
    },
    {
      platform: "npm",
      category: "Package Registry",
      url: `https://www.npmjs.com/~${encoded}`,
    },
    {
      platform: "PyPI",
      category: "Package Registry",
      url: `https://pypi.org/user/${encoded}/`,
    },
    {
      platform: "Hacker News",
      category: "Tech Forum",
      url: `https://news.ycombinator.com/user?id=${encoded}`,
    },
    {
      platform: "DEV Community",
      category: "Developer",
      url: `https://dev.to/${encoded}`,
    },
    {
      platform: "Medium",
      category: "Publishing",
      url: `https://medium.com/@${encoded}`,
    },
    {
      platform: "Keybase",
      category: "Identity",
      url: `https://keybase.io/${encoded}`,
    },
    {
      platform: "Reddit",
      category: "Community",
      url: `https://www.reddit.com/user/${encoded}`,
    },
    {
      platform: "X (Twitter)",
      category: "Social",
      url: `https://x.com/${encoded}`,
    },
    {
      platform: "Instagram",
      category: "Social",
      url: `https://www.instagram.com/${encoded}/`,
    },
    {
      platform: "Mastodon.social",
      category: "Social",
      url: `https://mastodon.social/@${encoded}`,
    },
    {
      platform: "YouTube",
      category: "Media",
      url: `https://www.youtube.com/@${encoded}`,
    },
    {
      platform: "Gravatar",
      category: "Profile",
      url: `https://en.gravatar.com/${encoded}`,
    },
  ];

  const searchQueries = [
    {
      label: "Exact Handle Web Mentions",
      query: `"${username}"`,
      googleUrl: `https://www.google.com/search?q=${encodeURIComponent(`"${username}"`)}`,
    },
    {
      label: "Developer & Code Mentions",
      query: `"${username}" (site:github.com OR site:gitlab.com OR site:gist.github.com)`,
      googleUrl: `https://www.google.com/search?q=${encodeURIComponent(`"${username}" (site:github.com OR site:gitlab.com OR site:gist.github.com)`)}`,
    },
    {
      label: "Social & Forum Mentions",
      query: `"${username}" (site:reddit.com OR site:news.ycombinator.com OR site:medium.com)`,
      googleUrl: `https://www.google.com/search?q=${encodeURIComponent(`"${username}" (site:reddit.com OR site:news.ycombinator.com OR site:medium.com)`)}`,
    },
  ];

  return {
    username,
    githubPublicProfile,
    platformLinks,
    searchQueries,
    disclaimer:
      "Matching usernames across unrelated platforms do not prove shared ownership without independent corroboration.",
  };
}
