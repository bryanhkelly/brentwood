import {
  Avatar,
  BackNavigation,
  CredentialArtwork,
  CredentialCollection,
  EntityCard,
  Inline,
  Link,
  Notice,
  PageFrame,
  Panel,
  ProductIcon,
  RecordAttribution,
  RecordFacts,
  RecordHeader,
  RecordLayout,
  Stack,
  StatusBadge,
  Typography,
} from "@becomuna/brentwood";
import { visibleCredentialDetail } from "./record-access";
import { accountIdentity } from "./personal-account";
import { institutionAttribution, offeringProfileBrand } from "./profile-brand";
import { classPath, learnerRecordPath, routes } from "./routes";
import { personalLearningPath } from "./ecosystem-state";
import type { PilotState } from "./state";
import type { Persona } from "./persona";

/** Reference route composition: all facts come from the authorized credential projection. */
export function CredentialProfile({
  state,
  persona,
  id,
  go,
}: {
  state: PilotState;
  persona: Persona;
  id: string;
  go: (path: string) => void;
}) {
  const detail = visibleCredentialDetail(state, persona, id);
  const family = persona === "family";
  const back = family ? learnerRecordPath("credentials", undefined, true) : routes.learning.path;
  if (!detail)
    return (
      <PageFrame width="wide" id="main-content">
        <Stack gap="standard">
          <BackNavigation onBack={() => go(back)} label={family ? "Back to records" : "Back to My Learning"} />
          <Notice tone="attention">This record is not available in your workspace.</Notice>
        </Stack>
      </PageFrame>
    );
  const { record, source, sourceTitle, pilot, evidence, skills, criteria, related } = detail;
  const kind = record.kind === "digital_badge" ? "Digital badge" : "Certificate";
  const issuer = record.issuer ? institutionAttribution(record.issuer) : undefined;
  const recipient = accountIdentity(family ? "dashboard" : persona, state, {}).name;
  const sourceHref =
    family || !sourceTitle
      ? undefined
      : "#" + (persona === "dashboard" ? classPath(record.offeringId) : personalLearningPath(record.offeringId));
  const exceptional = !["Confirmed", "Issued"].includes(record.status.label);
  return (
    <PageFrame width="wide" id="main-content">
      <RecordLayout
        header={
          <RecordHeader
            presentation="profile"
            eyebrow={"My learning / " + kind}
            title={record.title}
            leading={<CredentialArtwork kind={record.kind} motif={record.motif} size="record" />}
            breadcrumbs={
              <BackNavigation onBack={() => go(back)} label={family ? "Back to records" : "Back to My Learning"} />
            }
            subtitle={issuer && <RecordAttribution {...issuer} />}
            metadata={[
              { label: "Awarded to", value: recipient },
              { label: "Issuance period", value: record.period },
            ]}
            status={
              exceptional ? <StatusBadge tone={record.status.tone}>{record.status.label}</StatusBadge> : undefined
            }
          />
        }
        main={
          <Stack gap="relaxed">
            <Panel title="About this achievement">
              <Stack gap="standard">
                <Typography as="p" variant="reading">
                  {detail.description ?? record.detail}
                </Typography>
                {skills.length > 0 && (
                  <Stack gap="compact">
                    <Typography as="h3" variant="subheading">
                      Related skills
                    </Typography>
                    {skills.map((skill) => (
                      <Inline key={skill} align="start">
                        <ProductIcon name="check" />
                        <Typography as="p">{skill}</Typography>
                      </Inline>
                    ))}
                    <Typography as="p" variant="caption" tone="muted">
                      Skills are mapped to learning activities; this does not imply independent competency assessment.
                    </Typography>
                  </Stack>
                )}
              </Stack>
            </Panel>
            {criteria.length > 0 && (
              <Panel title="How this was earned">
                <Stack gap="standard">
                  {criteria.map((criterion) => (
                    <Typography as="p" key={criterion}>
                      {criterion}
                    </Typography>
                  ))}
                  {detail.decisionReason && (
                    <Typography as="p" variant="caption" tone="muted">
                      {detail.decisionReason}
                    </Typography>
                  )}
                  {evidence.length > 0 && (
                    <Stack gap="compact">
                      <Typography as="h3" variant="subheading">
                        {exceptional ? "Historical learning evidence" : "Supporting learning activities"}
                      </Typography>
                      {evidence.map((activity, index) => (
                        <Inline key={index} align="start">
                          <ProductIcon name={exceptional ? "class" : "check"} />
                          <Typography as="p">{activity}</Typography>
                        </Inline>
                      ))}
                    </Stack>
                  )}
                </Stack>
              </Panel>
            )}
            {sourceTitle && (
              <Panel title="Supporting class">
                <EntityCard
                  presentation="rich"
                  title={sourceTitle}
                  href={sourceHref}
                  subtitle={source?.organization ?? issuer?.name}
                  leading={
                    <Avatar
                      name={sourceTitle}
                      shape="square"
                      fallbackIcon="class"
                      photoSrc={source ? offeringProfileBrand(source).imageSrc : undefined}
                    />
                  }
                  meta={source?.delivery}
                >
                  {source?.description ?? (pilot ? "Four-session community learning program" : undefined)}
                  {sourceHref && <Link href={sourceHref}>View class</Link>}
                </EntityCard>
              </Panel>
            )}
            {related.length > 0 && (
              <Panel title="Related achievements">
                <CredentialCollection
                  records={related}
                  recordHref={(rowId) => "#" + learnerRecordPath("credentials", rowId, family)}
                />
              </Panel>
            )}
          </Stack>
        }
        rail={
          <Stack gap="relaxed">
            {issuer && (
              <Panel title="Issuing institution">
                <Stack gap="standard">
                  <Inline align="start">
                    <Avatar
                      name={issuer.name}
                      photoSrc={issuer.imageSrc}
                      shape="square"
                      fallbackIcon="organization"
                      photoFit="contain"
                    />
                    <Typography as="p" variant="subheading">
                      <RecordAttribution {...issuer} />
                    </Typography>
                  </Inline>
                  {issuer.href && <Link href={issuer.href}>View institution profile</Link>}
                </Stack>
              </Panel>
            )}
            <Panel title="Credential information">
              <RecordFacts
                columns={1}
                items={[
                  { label: "Credential type", value: record.detail ?? kind },
                  { label: "Record identifier", value: record.id },
                  { label: "Record status", value: record.status.label },
                  ...(detail.versionId ? [{ label: "Credential version", value: detail.versionId }] : []),
                  ...(detail.revocationReason ? [{ label: "Revocation reason", value: detail.revocationReason }] : []),
                  { label: "External verification", value: "Not available for this reference credential" },
                ]}
              />
            </Panel>
          </Stack>
        }
        railLabel="Credential information and issuer"
      />
    </PageFrame>
  );
}
