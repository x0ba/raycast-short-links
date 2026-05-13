/// <reference types="@raycast/api">

/* 🚧 🚧 🚧
 * This file is auto-generated from the extension's manifest.
 * Do not modify manually. Instead, update the `package.json` file.
 * 🚧 🚧 🚧 */

/* eslint-disable @typescript-eslint/ban-types */

type ExtensionPreferences = {
  /** GitHub Token - Fine-grained token with Contents read/write access to the repo. */
  "githubToken": string,
  /** GitHub Owner - Repository owner, e.g. your GitHub username or organization. */
  "githubOwner": string,
  /** GitHub Repo - Repository name, e.g. my-website. */
  "githubRepo": string,
  /** GitHub Branch - Branch to commit changes to. */
  "githubBranch": string,
  /** Short Links JSON Path - Repo-relative path to your short links JSON file. */
  "shortLinksPath": string,
  /** Public Base URL - Base URL where slugs resolve, e.g. https://example.com. */
  "publicBaseUrl": string,
  /** Show Commit Toast - Controls whether to show a separate toast for the GitHub commit. */
  "showCommitToast": boolean
}

/** Preferences accessible in all the extension's commands */
declare type Preferences = ExtensionPreferences

declare namespace Preferences {
  /** Preferences accessible in the `add-short-link` command */
  export type AddShortLink = ExtensionPreferences & {}
  /** Preferences accessible in the `manage-short-links` command */
  export type ManageShortLinks = ExtensionPreferences & {}
}

declare namespace Arguments {
  /** Arguments passed to the `add-short-link` command */
  export type AddShortLink = {}
  /** Arguments passed to the `manage-short-links` command */
  export type ManageShortLinks = {}
}

