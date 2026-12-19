import { useId } from "react";
import { Inline, Stack, Surface } from "../ui/layout";
import { Link } from "../ui/link";
import { Typography } from "../ui/typography";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";

export type DocumentSection = {
  /** Stable anchor for the section, unique within the page. */
  id: string;
  heading: string;
  paragraphs?: readonly string[];
  /** A bulleted list that follows the paragraphs. */
  items?: readonly string[];
};

export type DocumentPageProps = PageFrameOptions & {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  /** When the text last changed, already formatted for the reader, e.g. "December 18, 2026". */
  updated?: string;
  sections: readonly DocumentSection[];
  /** Shows an "On this page" list of section links. Defaults to on for three or more sections. */
  contents?: boolean;
  /** Related documents or places to get help, shown after the text. */
  related?: readonly { label: string; href: string }[];
  /** Where the reader returns, such as the sign-in page. */
  back?: { label: string; href: string };
};

/** A public, read-only document such as a privacy notice, terms of use or a help page. The host owns the text. */
export function DocumentPage({
  frameId,
  title,
  subtitle,
  eyebrow,
  updated,
  sections,
  contents = sections.length >= 3,
  related,
  back,
}: DocumentPageProps) {
  const id = useId();
  const anchor = (section: DocumentSection) => id + "-" + section.id;
  return (
    <PageFrame id={frameId} width="reading" aria-labelledby={id + "-title"}>
      <PageHeader titleId={id + "-title"} title={title} subtitle={subtitle} eyebrow={eyebrow} />
      <Stack gap="relaxed">
        {updated && (
          <Typography as="p" variant="caption" tone="muted">
            Last updated {updated}
          </Typography>
        )}
        {contents && (
          <nav aria-labelledby={id + "-contents"}>
            <Stack gap="compact">
              <Typography as="h2" id={id + "-contents"} variant="label">
                On this page
              </Typography>
              <ul className="space-y-[var(--space-compact)]">
                {sections.map((section) => (
                  <li key={section.id}>
                    <Link
                      variant="standalone"
                      href={"#" + anchor(section)}
                      onClick={(event) => {
                        // Hosts may route by hash, so move focus to the heading instead of changing the address.
                        const target = document.getElementById(anchor(section));
                        if (!target) return;
                        event.preventDefault();
                        target.scrollIntoView({ block: "start" });
                        target.focus({ preventScroll: true });
                      }}
                    >
                      {section.heading}
                    </Link>
                  </li>
                ))}
              </ul>
            </Stack>
          </nav>
        )}
        <Surface tone="panel" padding="relaxed">
          <Stack gap="relaxed">
            {sections.map((section) => (
              <section key={section.id} aria-labelledby={anchor(section)}>
                <Stack gap="compact">
                  <Typography as="h2" id={anchor(section)} variant="section" tabIndex={-1}>
                    {section.heading}
                  </Typography>
                  {section.paragraphs?.map((text, index) => (
                    <Typography key={index} as="p" variant="reading">
                      {text}
                    </Typography>
                  ))}
                  {section.items && section.items.length > 0 && (
                    <ul className="list-disc space-y-[var(--space-compact)] ps-6">
                      {section.items.map((text, index) => (
                        <li key={index}>
                          <Typography variant="reading">{text}</Typography>
                        </li>
                      ))}
                    </ul>
                  )}
                </Stack>
              </section>
            ))}
          </Stack>
        </Surface>
        {related && related.length > 0 && (
          <nav aria-labelledby={id + "-related"}>
            <Stack gap="compact">
              <Typography as="h2" id={id + "-related"} variant="label">
                Related
              </Typography>
              <Inline>
                {related.map((link) => (
                  <Link key={link.href} variant="standalone" href={link.href}>
                    {link.label}
                  </Link>
                ))}
              </Inline>
            </Stack>
          </nav>
        )}
        {back && (
          <Link variant="standalone" href={back.href}>
            {back.label}
          </Link>
        )}
      </Stack>
    </PageFrame>
  );
}
