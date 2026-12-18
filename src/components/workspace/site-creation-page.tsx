import { useEffect, useId, useRef } from "react";
import { Button } from "../ui/button";
import { FormErrorSummary } from "../ui/form-error-summary";
import { Inline, Stack, Surface } from "../ui/layout";
import { Link } from "../ui/link";
import { Typography } from "../ui/typography";
import { Notice } from "./notice";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { SiteFoundingFields, type SiteFoundingDraft } from "./site-founding-fields";

export type SiteCreationPageProps = PageFrameOptions & {
  title?: string;
  subtitle?: string;
  draft: SiteFoundingDraft;
  onChange: (draft: SiteFoundingDraft) => void;
  siteNameError?: string;
  organizationNameError?: string;
  /** Who will own and administer the new site, stated before the person commits. */
  ownershipNote?: string;
  onSubmit: () => void;
  pending?: boolean;
  /** A creation failure that belongs to no single field. */
  error?: string;
  submitLabel?: string;
  /** Where the person returns without creating a site. */
  cancel?: { label: string; href: string };
};

/** Signed-in creation of a new site. The host owns validation, ownership, creation and where the person goes next. */
export function SiteCreationPage({
  frameId,
  title = "Create a site",
  subtitle,
  draft,
  onChange,
  siteNameError,
  organizationNameError,
  ownershipNote,
  onSubmit,
  pending = false,
  error,
  submitLabel = "Create site",
  cancel,
}: SiteCreationPageProps) {
  const id = useId();
  const summaryRef = useRef<HTMLDivElement>(null);
  const errors = [
    ...(siteNameError ? [{ id: id + "-site-name", label: "Site name", message: siteNameError }] : []),
    ...(organizationNameError
      ? [{ id: id + "-organization-name", label: "Organization name", message: organizationNameError }]
      : []),
  ];
  const errorKey = errors.map((item) => item.id + item.message).join("|");
  useEffect(() => {
    if (errorKey) summaryRef.current?.focus();
  }, [errorKey]);

  return (
    <PageFrame id={frameId} width="reading" aria-labelledby={id + "-title"}>
      <PageHeader titleId={id + "-title"} title={title} subtitle={subtitle} />
      <Surface tone="panel" padding="relaxed" role="region" aria-label="New site">
        <Stack gap="relaxed">
          {errors.length > 0 && <FormErrorSummary ref={summaryRef} errors={errors} />}
          <form
            noValidate
            aria-busy={pending}
            onSubmit={(event) => {
              event.preventDefault();
              if (!pending) onSubmit();
            }}
          >
            <Stack gap="standard">
              <SiteFoundingFields
                idPrefix={id}
                draft={draft}
                onChange={onChange}
                disabled={pending}
                siteNameError={siteNameError}
                organizationNameError={organizationNameError}
              />
              {ownershipNote && <Typography as="p">{ownershipNote}</Typography>}
              {error && <Notice tone="danger">{error}</Notice>}
              <Inline>
                <Button type="submit" disabled={pending} loading={pending} loadingLabel="Creating site">
                  {submitLabel}
                </Button>
                {cancel && (
                  <Link variant="standalone" href={cancel.href}>
                    {cancel.label}
                  </Link>
                )}
              </Inline>
            </Stack>
          </form>
        </Stack>
      </Surface>
    </PageFrame>
  );
}
