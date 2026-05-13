# Short Links Raycast Extension

Create and manage static short links from Raycast. The extension edits a JSON file in a GitHub repository through the GitHub Contents API, so every add, edit, or delete becomes a commit.

## Commands

- **Add Short Link** — create or update a short link.
- **Manage Short Links** — browse, open, copy, edit, or delete existing short links.

## Setup

### 1. Create a GitHub token

Create a fine-grained personal access token with access to the repository that stores your short links JSON file.

Required repository permission:

- **Contents**: `Read and write`

Do not grant broader permissions unless you intentionally need them.

### 2. Install dependencies

```bash
bun install
```

### 3. Register the local extension with Raycast

```bash
bun run dev
```

This starts Raycast development mode and registers the extension locally. After it appears in Raycast, you can stop the dev process.

### 4. Configure Raycast preferences

In Raycast, open **Extensions**, find **Short Links**, then configure preferences for both commands if prompted.

| Preference | Example |
| --- | --- |
| GitHub Token | Your fine-grained token |
| GitHub Owner | Your GitHub username or organization |
| GitHub Repo | Your website repository |
| GitHub Branch | `main` |
| Short Links JSON Path | `src/data/short-links.json` |
| Public Base URL | `https://example.com` |
| Show Commit Toast | Optional |

## Usage

### Add a short link

Open Raycast and run:

```txt
Add Short Link
```

Example values:

```txt
Slug: github
Destination URL: https://github.com/example
Title: GitHub
```

This writes an entry like:

```json
{
  "github": {
    "url": "https://github.com/example",
    "title": "GitHub"
  }
}
```

Then your site can serve:

```txt
https://example.com/github
```

### Manage existing short links

Open Raycast and run:

```txt
Manage Short Links
```

From there you can open, copy, edit, or delete any short link.

## Data format

The JSON file should be an object keyed by slug:

```json
{
  "docs": {
    "url": "https://docs.example.com",
    "title": "Docs"
  },
  "repo": {
    "url": "https://github.com/example/repo"
  }
}
```

## Slug behavior

Slugs are normalized automatically:

- Lowercased
- Leading/trailing slashes removed
- Spaces converted to dashes
- Unsupported characters removed

Examples:

| Input | Result |
| --- | --- |
| `GitHub` | `github` |
| `/my link/` | `my-link` |
| `Projects/App` | `projects/app` |

## URL behavior

If you enter a URL without a protocol, the extension assumes `https://`.

## Development

```bash
bunx tsc --noEmit
bun run lint
bun run fix-lint
```

## Troubleshooting

### GitHub says 401 or 403

Check that the token is pasted correctly, has access to the configured repository, and has `Contents: Read and write` permission.

### GitHub says 404

Check the configured owner, repo, branch, and JSON path. A 404 can also mean the token does not have repository access.

### Changes commit but the short link is not live yet

Wait for your site deployment to finish. The extension commits the data change, but your site still needs to rebuild and deploy.
