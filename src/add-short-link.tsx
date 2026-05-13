import {
  Action,
  ActionPanel,
  Form,
  getPreferenceValues,
  popToRoot,
  showToast,
  Toast,
} from "@raycast/api";
import { readShortLinksFromGitHub, writeShortLinksToGitHub } from "./github";
import { normalizeSlug, normalizeUrl, publicUrlForSlug } from "./short-links";
import type { Preferences } from "./short-links";

type FormValues = {
  slug: string;
  url: string;
  title?: string;
};

export default function Command() {
  async function handleSubmit(values: FormValues) {
    const slug = normalizeSlug(values.slug);

    if (!slug) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Slug is required",
      });
      return;
    }

    let url: string;

    try {
      url = normalizeUrl(values.url);
    } catch {
      await showToast({ style: Toast.Style.Failure, title: "Invalid URL" });
      return;
    }

    const preferences = getPreferenceValues<Preferences>();
    const { shortLinks, sha } = await readShortLinksFromGitHub(preferences);
    const existed = slug in shortLinks;

    shortLinks[slug] = {
      url,
      ...(values.title?.trim() ? { title: values.title.trim() } : {}),
    };

    await writeShortLinksToGitHub(
      preferences,
      shortLinks,
      `${existed ? "Update" : "Add"} short link: ${slug}`,
      sha,
    );

    await showToast({
      style: Toast.Style.Success,
      title: existed ? "Short link updated" : "Short link added",
      message: publicUrlForSlug(preferences.publicBaseUrl, slug),
    });

    await popToRoot();
  }

  return (
    <Form
      actions={
        <ActionPanel>
          <Action.SubmitForm title="Save Short Link" onSubmit={handleSubmit} />
        </ActionPanel>
      }
    >
      <Form.TextField id="slug" title="Slug" placeholder="github" />
      <Form.TextField
        id="url"
        title="Destination URL"
        placeholder="https://github.com/raycast/extensions"
      />
      <Form.TextField id="title" title="Title" placeholder="GitHub" />
      <Form.Description text="Creates a public short link by committing your links JSON file to GitHub." />
    </Form>
  );
}
