import { reportReferenceAction } from "./reference-activity";
import { useRef, useState } from "react";
import {
  Button,
  DashboardPanel,
  Field,
  Input,
  Link,
  MasterDetailListItem,
  Notice,
  Panel,
  ProductIcon,
  RecordFacts,
  RichContentViewer,
  Select,
  Stack,
  Surface,
  Textarea,
  Typography,
  useFormValidation,
  PageSection,
} from "@becomuna/brentwood";
import { pilotClass, pilotLessons } from "../../src/reference/fixtures/pilot-learning";
import { assignmentSourceLessons } from "../../src/reference/fixtures/pilot-teaching";
import { classPath } from "./routes";
import {
  beginResourceUpload,
  resolveResourceUpload,
  createDocumentVersion,
  pinResourceVersion,
  lessonResources,
  registerExternalResource,
  issueResourceGrant,
  revokeResourceGrant,
  resourceGrantActive,
  type ResourcePurpose,
} from "./resource-state";
import type { PilotState } from "./state";

function ResourceBody({ body }: { body: string }) {
  return <RichContentViewer blocks={[{ id: "resource", kind: "paragraph", text: body }]} />;
}

export function LearnerResources({ state, lesson }: { state: PilotState; lesson: string }) {
  const rows = lessonResources(state.resources, lesson);
  return (
    <Stack gap="relaxed">
      {rows.length ? (
        rows.map((row) => (
          <Panel key={row.id} title={row.title} description={"Pinned revision " + row.revision}>
            <ResourceBody body={row.body} />
          </Panel>
        ))
      ) : (
        <Notice>No resources have been attached to this lesson.</Notice>
      )}
    </Stack>
  );
}

/** The assignment remains mounted while the learner reads the selected existing lesson resource. */
export function AssignmentSourceMaterials({
  state,
  assignmentId,
  openLessonAllowed,
}: {
  state: PilotState;
  assignmentId: string;
  openLessonAllowed: boolean;
}) {
  const [selectedId, setSelectedId] = useState<string>();
  const sourceList = useRef<HTMLDivElement>(null);
  function closePreview() {
    sourceList.current?.querySelector<HTMLButtonElement>('button[aria-pressed="true"]')?.focus();
    setSelectedId(undefined);
  }
  const lessons = (assignmentSourceLessons[assignmentId] ?? []).flatMap((id) =>
    pilotLessons.filter((lesson) => lesson.id === id),
  );
  const rows = lessons.flatMap((lesson) =>
    lessonResources(state.resources, lesson.id).map((resource) => ({
      ...resource,
      key: lesson.id + ":" + resource.id,
      lesson,
    })),
  );
  const selected = rows.find((row) => row.key === selectedId);
  if (!lessons.length) return null;
  return (
    <DashboardPanel
      title="Source materials"
      icon={<ProductIcon name="class" />}
      action={
        <Typography variant="caption" tone="muted">
          {rows.length + (rows.length === 1 ? " item" : " items")}
        </Typography>
      }
    >
      <Stack>
        <Typography as="p" tone="muted">
          {openLessonAllowed
            ? "Refer to these resources while completing your work."
            : "Learners can open these resources beside their work."}
        </Typography>
        {rows.length ? (
          <Stack gap="none" ref={sourceList}>
            {rows.map((row) => (
              <MasterDetailListItem
                key={row.key}
                title={row.title}
                icon="document"
                description={"Document · " + row.lesson.detail}
                selected={selectedId === row.key}
                onSelect={() => {
                  if (selectedId !== row.key) reportReferenceAction("resource.preview");
                  setSelectedId(selectedId === row.key ? undefined : row.key);
                }}
              />
            ))}
          </Stack>
        ) : (
          <Notice>No published source materials are available.</Notice>
        )}
        {selected && (
          <Surface tone="subtle" padding="standard" role="region" aria-label="Source preview">
            <PageSection
              title={selected.title}
              headingLevel="h3"
              actions={
                <Button variant="ghost" size="icon" aria-label="Close source preview" onClick={closePreview}>
                  <ProductIcon name="close" />
                </Button>
              }
            >
              <Typography variant="caption" tone="muted">
                {"Document · Revision " + selected.revision}
              </Typography>
              <ResourceBody body={selected.body} />
              {openLessonAllowed && (
                <Link
                  href={"#" + classPath(pilotClass.id, { lesson: selected.lesson.id, tab: "resources" })}
                  aria-label={"Open " + selected.lesson.title + " resources"}
                >
                  Open lesson resources
                </Link>
              )}
            </PageSection>
          </Surface>
        )}
      </Stack>
    </DashboardPanel>
  );
}

export function StaffResources({ state, update }: { state: PilotState; update: (next: PilotState) => void }) {
  const resources = state.resources;
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const documentCheck = useFormValidation([
    ...(title.trim() ? [] : [{ id: "document-title", label: "Document title", message: "Enter a document title." }]),
    ...(body.trim()
      ? []
      : [{ id: "document-body", label: "Example document content", message: "Enter the document content." }]),
  ]);
  const [documentId, setDocumentId] = useState("");
  const [lesson, setLesson] = useState("intro");
  const [url, setUrl] = useState("");
  const [externalTitle, setExternalTitle] = useState("");
  const [purpose, setPurpose] = useState<ResourcePurpose>("instruction");
  const [now, setNow] = useState(() => Date.now());
  const set = (next: typeof resources) => update({ ...state, resources: next });
  const [resourceQuery, setResourceQuery] = useState("");
  const documents = resources.documents.filter((row) => row.owner === "community");
  const matchingDocuments = documents.filter((doc) =>
    doc.versions.some((version) => version.title.toLowerCase().includes(resourceQuery.trim().toLowerCase())),
  );
  const selected = documents.find((row) => row.id === documentId);
  return (
    <Stack gap="relaxed">
      <Notice>
        Enter resource text or links. External verification is not enabled; no files are uploaded, provider access
        checked, or secrets retained.
      </Notice>
      <Panel
        title="Document preparation"
        description="Stage example content, verify the upload and create an immutable version."
      >
        <Stack>
          <Field label="Document title" required error={documentCheck.error("document-title")}>
            <Input
              id="document-title"
              value={title}
              maxLength={200}
              onChange={(event) => setTitle(event.target.value)}
            />
          </Field>
          <Field label="Example document content" required error={documentCheck.error("document-body")}>
            <Textarea
              id="document-body"
              value={body}
              maxLength={12000}
              onChange={(event) => setBody(event.target.value)}
            />
          </Field>
          <Button
            onClick={() => {
              if (!documentCheck.check()) return;
              set(beginResourceUpload(resources, "community", title, body));
              setTitle("");
              setBody("");
            }}
          >
            Stage example upload
          </Button>
          <Field label="Version destination">
            <Select value={documentId} onChange={(event) => setDocumentId(event.target.value)}>
              <option value="">New document</option>
              {documents.map((row) => (
                <option key={row.id} value={row.id}>
                  {row.versions.at(-1)?.title}
                </option>
              ))}
            </Select>
          </Field>
          {resources.uploads
            .filter(
              (row) =>
                row.owner === "community" &&
                !resources.documents.some((doc) => doc.versions.some((version) => version.uploadId === row.id)),
            )
            .map((row) => (
              <Panel key={row.id} title={row.title}>
                <Stack>
                  <RecordFacts
                    items={[
                      { label: "Upload", value: row.id },
                      { label: "State", value: row.state },
                    ]}
                  />
                  {row.state === "pending" && (
                    <>
                      <Button onClick={() => set(resolveResourceUpload(resources, "community", row.id, "verified"))}>
                        Record verification
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => set(resolveResourceUpload(resources, "community", row.id, "cancelled"))}
                      >
                        Cancel upload
                      </Button>
                    </>
                  )}
                  {row.state === "verified" && (
                    <Button
                      onClick={() =>
                        set(
                          createDocumentVersion(
                            resources,
                            "community",
                            row.id,
                            documentId || null,
                            selected?.versions.length ?? 0,
                          ),
                        )
                      }
                    >
                      Create document version
                    </Button>
                  )}
                </Stack>
              </Panel>
            ))}
        </Stack>
      </Panel>
      <Panel title="Teacher add-ons" description="Find and attach an existing immutable document revision to a lesson.">
        <Stack>
          <Field label="Find reusable teaching resources">
            <Input
              value={resourceQuery}
              onChange={(event) => setResourceQuery(event.target.value)}
              placeholder="Search resource titles"
            />
          </Field>
          <Field label="Attach to lesson">
            <Select value={lesson} onChange={(event) => setLesson(event.target.value)}>
              {pilotLessons.map((row) => (
                <option key={row.id} value={row.id}>
                  {row.title}
                </option>
              ))}
            </Select>
          </Field>
          {!matchingDocuments.length && (
            <Notice>No matching resources. Change the search or prepare a new document.</Notice>
          )}
          {matchingDocuments.map((doc) => (
            <Panel key={doc.id} title={doc.versions.at(-1)?.title ?? doc.id}>
              <Stack>
                {doc.versions.map((version) => (
                  <Stack key={version.id}>
                    <RecordFacts
                      items={[
                        { label: "Revision", value: String(version.revision) },
                        { label: "Resource", value: version.title },
                        {
                          label: "Attachment",
                          value: resources.pins.some((pin) => pin.lesson === lesson && pin.versionId === version.id)
                            ? "Pinned"
                            : "Not pinned",
                        },
                      ]}
                    />
                    <Button
                      variant="outline"
                      disabled={resources.pins.some((pin) => pin.lesson === lesson && pin.versionId === version.id)}
                      onClick={() => set(pinResourceVersion(resources, "community", lesson, doc.id, version.id))}
                    >
                      Attach revision {version.revision}
                    </Button>
                  </Stack>
                ))}
              </Stack>
            </Panel>
          ))}
        </Stack>
      </Panel>
      <Panel
        title="External resource registry"
        description="Simulate organization-owned registration and cross-organization purpose grants."
      >
        <Stack>
          <Field label="External resource title">
            <Input value={externalTitle} maxLength={200} onChange={(event) => setExternalTitle(event.target.value)} />
          </Field>
          <Field label="Example HTTPS URL">
            <Input value={url} onChange={(event) => setUrl(event.target.value)} />
          </Field>
          <Button
            disabled={registerExternalResource(resources, "community", externalTitle, url) === resources}
            onClick={() => {
              set(registerExternalResource(resources, "community", externalTitle, url));
              setUrl("");
              setExternalTitle("");
            }}
          >
            Register external resource
          </Button>
          <Field label="Partner grant purpose">
            <Select value={purpose} onChange={(event) => setPurpose(event.target.value as ResourcePurpose)}>
              {["instruction", "meeting", "website", "distribution"].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </Select>
          </Field>
          <Button variant="outline" onClick={() => setNow(Date.now())}>
            Refresh grant status
          </Button>
          {resources.external
            .filter((row) => row.owner === "community")
            .map((row) => (
              <Panel key={row.id} title={row.title}>
                <Stack>
                  <RecordFacts
                    items={[
                      { label: "Provider", value: row.provider },
                      { label: "Kind", value: row.kind },
                      { label: "Canonical descriptor", value: row.canonicalUrl },
                      { label: "Provider access", value: "Unknown — not verified" },
                    ]}
                  />
                  <Button
                    disabled={
                      issueResourceGrant(resources, "community", row.id, "partner", purpose, now, now + 86400000) ===
                      resources
                    }
                    onClick={() =>
                      set(issueResourceGrant(resources, "community", row.id, "partner", purpose, now, now + 86400000))
                    }
                  >
                    Issue one-day partner grant
                  </Button>
                  {resources.grants
                    .filter((grant) => grant.resourceId === row.id)
                    .map((grant) => (
                      <Stack key={grant.id}>
                        <RecordFacts
                          items={[
                            { label: "Purpose", value: grant.purpose },
                            { label: "Grantee", value: grant.grantee },
                            {
                              label: "State",
                              value: grant.revoked
                                ? "Revoked"
                                : resourceGrantActive(grant, now)
                                  ? "Active"
                                  : "Expired or not yet active",
                            },
                          ]}
                        />
                        <Button
                          variant="outline"
                          disabled={grant.revoked}
                          onClick={() => set(revokeResourceGrant(resources, "community", grant.id))}
                        >
                          Revoke {grant.id}
                        </Button>
                      </Stack>
                    ))}
                </Stack>
              </Panel>
            ))}
        </Stack>
      </Panel>
    </Stack>
  );
}
