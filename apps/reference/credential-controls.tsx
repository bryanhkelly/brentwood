import { useState } from "react";
import {
  Button,
  Field,
  Inline,
  Input,
  Notice,
  Panel,
  RecordFacts,
  Select,
  Stack,
  useFormValidation,
} from "@becomuna/brentwood";
import {
  createCredentialDraft,
  credentialVersions,
  revokeCredential,
  transitionCredential,
  type CompletionSnapshot,
  type CredentialKind,
} from "../../src/reference/fixtures/completion-state";

export function CredentialControls({
  state,
  save,
  versionId,
  selectVersion,
  prior,
  selectPrior,
  actor,
  setActor,
}: {
  state: CompletionSnapshot;
  save: (state: CompletionSnapshot) => void;
  versionId: string;
  selectVersion: (id: string) => void;
  prior: number | undefined;
  selectPrior: (id: number | undefined) => void;
  actor: string;
  setActor: (actor: string) => void;
}) {
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<CredentialKind>("completion_certificate");
  const [definition, setDefinition] = useState("");
  const [reason, setReason] = useState("");
  const revokeCheck = useFormValidation(
    reason.trim()
      ? []
      : [{ id: "revocation-reason", label: "Revocation reason", message: "Enter why the award is being revoked." }],
  );
  const versions = credentialVersions(state);
  const selected = versions.find((version) => version.id === versionId);
  const latest = versions.filter(
    (version) =>
      !versions.some((item) => item.definitionId === version.definitionId && item.revision > version.revision),
  );
  const heads = state.awards.filter((award) => !state.awards.some((item) => item.priorIssuanceId === award.id));
  const replacementOptions = heads.filter((award) => (award.definitionId ?? "completion") === selected?.definitionId);
  const draft = createCredentialDraft(state, title, kind, actor, definition || undefined);
  return (
    <Panel title="Credential definitions and issuance" description="Versioned noncredit recognition for this offering">
      <Stack>
        <Notice>Authors and approvers are distinct; neither attendance nor academic credit is inferred.</Notice>
        <Field label="Credential responsibility">
          <Select value={actor} onChange={(event) => setActor(event.target.value)}>
            <option value="reference-author">Definition author</option>
            <option value="reference-approver">Independent approver</option>
            <option value="reference-issuer">Credential issuer</option>
            <option value="reference-revoker">Credential revoker</option>
          </Select>
        </Field>
        <Field label="Definition to revise">
          <Select
            value={definition}
            onChange={(event) => {
              setDefinition(event.target.value);
              const item = latest.find((version) => version.definitionId === event.target.value);
              if (item) {
                setKind(item.kind);
                setTitle(item.title);
              }
            }}
          >
            <option value="">New definition</option>
            {latest.map((version) => (
              <option key={version.definitionId} value={version.definitionId}>
                {version.title}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Credential title">
          <Input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={150} />
        </Field>
        <Field label="Credential type">
          <Select
            value={kind}
            disabled={!!definition}
            onChange={(event) => setKind(event.target.value as CredentialKind)}
          >
            <option value="completion_certificate">Certificate of completion</option>
            <option value="digital_badge">Digital badge</option>
          </Select>
        </Field>
        <Button
          disabled={actor !== "reference-author" || draft === state}
          onClick={() => {
            save(draft);
            setTitle("");
          }}
        >
          Create credential draft
        </Button>
        {versions.map((version) => (
          <Stack key={version.id}>
            <RecordFacts
              items={[
                { label: "Definition", value: version.title },
                { label: "Revision", value: String(version.revision) },
                { label: "Type", value: version.kind === "digital_badge" ? "Digital badge" : "Certificate" },
                { label: "State", value: version.state },
              ]}
            />
            {version.state === "draft" && (
              <Button
                variant="outline"
                disabled={actor !== "reference-approver" || version.authorId === actor}
                onClick={() => save(transitionCredential(state, version.id, "published", actor))}
              >
                Approve and publish {version.title}
              </Button>
            )}
            {version.state === "published" && (
              <Button
                variant="outline"
                disabled={actor !== "reference-approver" || version.authorId === actor}
                onClick={() => save(transitionCredential(state, version.id, "retired", actor))}
              >
                Retire {version.title}
              </Button>
            )}
          </Stack>
        ))}
        <Field label="Credential version to issue">
          <Select
            value={versionId}
            onChange={(event) => {
              selectVersion(event.target.value);
              selectPrior(undefined);
            }}
          >
            {versions.map((version) => (
              <option key={version.id} value={version.id} disabled={version.state !== "published"}>
                {version.title} · revision {version.revision}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Prior issuance to replace">
          <Select
            value={prior ?? ""}
            onChange={(event) => selectPrior(event.target.value ? Number(event.target.value) : undefined)}
          >
            <option value="">New issuance</option>
            {replacementOptions.map((award) => (
              <option key={award.id} value={award.id}>
                Award {award.id} · {award.title ?? "Completion achievement"}
              </option>
            ))}
          </Select>
        </Field>
        <Notice>
          Issuance requires verified completion and a published definition. Retiring a definition does not revoke issued
          awards.
        </Notice>
        {heads.length > 0 && (
          <>
            <Field label="Revocation reason" required error={revokeCheck.error("revocation-reason")}>
              <Input id="revocation-reason" value={reason} onChange={(event) => setReason(event.target.value)} />
            </Field>
            <Inline>
              {heads
                .filter((award) => !award.revocationReason)
                .map((award) => (
                  <Button
                    key={award.id}
                    variant="outline"
                    disabled={actor !== "reference-revoker"}
                    onClick={() => {
                      if (!revokeCheck.check()) return;
                      save(revokeCredential(state, award.id, reason));
                      setReason("");
                    }}
                  >
                    Revoke award {award.id}
                  </Button>
                ))}
            </Inline>
          </>
        )}
      </Stack>
    </Panel>
  );
}
