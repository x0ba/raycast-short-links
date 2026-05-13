export type ShortLink = {
  url: string;
  title?: string;
};

export type ShortLinks = Record<string, ShortLink>;

export type Preferences = {
  githubToken: string;
  githubOwner: string;
  githubRepo: string;
  githubBranch: string;
  shortLinksPath: string;
  publicBaseUrl: string;
  showCommitToast: boolean;
};

export function normalizeSlug(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/^\/+|\/+$/g, "")
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-_/]/g, "")
    .replace(/\/+/g, "/");
}

export function normalizeUrl(value: string) {
  const trimmed = value.trim();
  const withProtocol = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  return new URL(withProtocol).toString();
}

export function publicUrlForSlug(baseUrl: string, slug: string) {
  const normalizedBaseUrl = normalizeUrl(baseUrl).replace(/\/+$/g, "");
  return `${normalizedBaseUrl}/${slug}`;
}
