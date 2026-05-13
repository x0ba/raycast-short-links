import {
  Action,
  ActionPanel,
  Alert,
  confirmAlert,
  Form,
  getPreferenceValues,
  List,
  showToast,
  Toast,
  useNavigation,
} from "@raycast/api";
import { useEffect, useState } from "react";
import { readShortLinksFromGitHub, writeShortLinksToGitHub } from "./github";
import { normalizeSlug, normalizeUrl, publicUrlForSlug } from "./short-links";
import type { Preferences, ShortLink, ShortLinks } from "./short-links";

type EditValues = {
  slug: string;
  url: string;
  title?: string;
};

export default function Command() {
  const preferences = getPreferenceValues<Preferences>();
  const [shortLinks, setShortLinks] = useState<ShortLinks>({});
  const [sha, setSha] = useState<string | undefined>();
  const [isLoading, setIsLoading] = useState(true);

  async function load() {
    setIsLoading(true);
    const result = await readShortLinksFromGitHub(preferences);
    setShortLinks(result.shortLinks);
    setSha(result.sha);
    setIsLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  async function remove(slug: string) {
    const confirmed = await confirmAlert({
      title: `Delete /${slug}?`,
      message:
        "This removes the short link from your links JSON file on GitHub.",
      primaryAction: {
        title: "Delete",
        style: Alert.ActionStyle.Destructive,
      },
    });

    if (!confirmed) return;

    const next = { ...shortLinks };
    delete next[slug];
    await writeShortLinksToGitHub(
      preferences,
      next,
      `Delete short link: ${slug}`,
      sha,
    );
    setShortLinks(next);
    await load();
    await showToast({
      style: Toast.Style.Success,
      title: "Short link deleted",
    });
  }

  const entries = Object.entries(shortLinks).sort(([a], [b]) =>
    a.localeCompare(b),
  );

  return (
    <List isLoading={isLoading} searchBarPlaceholder="Search short links...">
      {entries.map(([slug, link]) => (
        <List.Item
          key={slug}
          title={`/${slug}`}
          subtitle={link.title}
          accessories={[{ text: link.url }]}
          actions={
            <ActionPanel>
              <Action.OpenInBrowser
                title="Open Short Link"
                url={publicUrlForSlug(preferences.publicBaseUrl, slug)}
              />
              <Action.OpenInBrowser title="Open Destination" url={link.url} />
              <Action.CopyToClipboard
                title="Copy Short Link"
                content={publicUrlForSlug(preferences.publicBaseUrl, slug)}
              />
              <Action.CopyToClipboard
                title="Copy Destination URL"
                content={link.url}
              />
              <Action.Push
                title="Edit Short Link"
                shortcut={{ modifiers: ["cmd"], key: "e" }}
                target={
                  <EditShortLink slug={slug} link={link} onSaved={load} />
                }
              />
              <Action
                title="Delete Short Link"
                style={Action.Style.Destructive}
                onAction={() => void remove(slug)}
              />
            </ActionPanel>
          }
        />
      ))}
    </List>
  );
}

function EditShortLink(props: {
  slug: string;
  link: ShortLink;
  onSaved: () => Promise<void>;
}) {
  const preferences = getPreferenceValues<Preferences>();
  const { pop } = useNavigation();

  async function handleSubmit(values: EditValues) {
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

    const { shortLinks, sha } = await readShortLinksFromGitHub(preferences);

    if (slug !== props.slug) {
      delete shortLinks[props.slug];
    }

    shortLinks[slug] = {
      url,
      ...(values.title?.trim() ? { title: values.title.trim() } : {}),
    };

    await writeShortLinksToGitHub(
      preferences,
      shortLinks,
      `${slug === props.slug ? "Update" : "Rename"} short link: ${slug}`,
      sha,
    );
    await props.onSaved();
    await showToast({
      style: Toast.Style.Success,
      title: "Short link saved",
      message: publicUrlForSlug(preferences.publicBaseUrl, slug),
    });
    pop();
  }

  return (
    <Form
      actions={
        <ActionPanel>
          <Action.SubmitForm title="Save Short Link" onSubmit={handleSubmit} />
        </ActionPanel>
      }
    >
      <Form.TextField id="slug" title="Slug" defaultValue={props.slug} />
      <Form.TextField
        id="url"
        title="Destination URL"
        defaultValue={props.link.url}
      />
      <Form.TextField
        id="title"
        title="Title"
        defaultValue={props.link.title}
      />
    </Form>
  );
}
