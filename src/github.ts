import { showToast, Toast } from "@raycast/api";

import type { Preferences, ShortLinks } from "./short-links";

type GitHubFileResponse = {
  type: string;
  content?: string;
  encoding?: string;
  sha: string;
};

type GitHubErrorResponse = {
  message?: string;
};

export async function readShortLinksFromGitHub(
  preferences: Preferences,
): Promise<{ shortLinks: ShortLinks; sha?: string }> {
  const response = await githubRequest(preferences, fileUrl(preferences), {
    method: "GET",
  });

  if (response.status === 404) {
    return { shortLinks: {}, sha: undefined };
  }

  if (!response.ok) {
    throw new Error(await githubErrorMessage(response));
  }

  const file = (await response.json()) as GitHubFileResponse;

  if (file.type !== "file" || file.encoding !== "base64" || !file.content) {
    throw new Error("GitHub response did not contain a base64 file");
  }

  const json = Buffer.from(file.content.replace(/\n/g, ""), "base64").toString(
    "utf8",
  );
  return { shortLinks: JSON.parse(json) as ShortLinks, sha: file.sha };
}

export async function writeShortLinksToGitHub(
  preferences: Preferences,
  shortLinks: ShortLinks,
  message: string,
  sha?: string,
) {
  const sorted = Object.fromEntries(
    Object.entries(shortLinks).sort(([a], [b]) => a.localeCompare(b)),
  );
  const content = Buffer.from(
    `${JSON.stringify(sorted, null, 2)}\n`,
    "utf8",
  ).toString("base64");

  const response = await githubRequest(preferences, fileUrl(preferences), {
    method: "PUT",
    body: JSON.stringify({
      message,
      content,
      branch: preferences.githubBranch,
      ...(sha ? { sha } : {}),
    }),
  });

  if (!response.ok) {
    throw new Error(await githubErrorMessage(response));
  }

  if (preferences.showCommitToast) {
    await showToast({
      style: Toast.Style.Success,
      title: "Committed to GitHub",
      message,
    });
  }
}

function fileUrl(preferences: Preferences) {
  const encodedPath = preferences.shortLinksPath
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");

  return `https://api.github.com/repos/${preferences.githubOwner}/${preferences.githubRepo}/contents/${encodedPath}?ref=${preferences.githubBranch}`;
}

async function githubRequest(
  preferences: Preferences,
  url: string,
  init: RequestInit,
) {
  return fetch(url, {
    ...init,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${preferences.githubToken}`,
      "Content-Type": "application/json",
      "X-GitHub-Api-Version": "2022-11-28",
      ...init.headers,
    },
  });
}

async function githubErrorMessage(response: Response) {
  try {
    const error = (await response.json()) as GitHubErrorResponse;
    return error.message ?? `GitHub request failed with ${response.status}`;
  } catch {
    return `GitHub request failed with ${response.status}`;
  }
}
