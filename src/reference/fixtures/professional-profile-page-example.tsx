import { useState, type ReactNode } from "react";
import { ProfessionalProfilePage, type ProfessionalProfileDraft } from "../../index";

import { initialProfessionalProfile as initial } from "./pilot-profile";
export function ProfessionalExample({
  version,
  onSaveVersion,
  publication,
}: {
  version?: { profile: ProfessionalProfileDraft; revision: number };
  onSaveVersion?: (profile: ProfessionalProfileDraft) => void;
  publication?: ReactNode;
} = {}) {
  const [localSaved, setSaved] = useState(initial);
  const saved = version?.profile ?? localSaved;
  const [draft, setDraft] = useState(saved);
  const [tab, setTab] = useState("overview");
  const [localRevision, setRevision] = useState(1);
  const revision = version?.revision ?? localRevision;
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  return (
    <ProfessionalProfilePage
      state={{
        kind: "ready",
        profile: {
          name: saved.displayName,
          subtitle: saved.title,
          biography: saved.biography,
          expertise: saved.expertise.split("\n"),
          status: { label: "Private version", tone: "neutral" },
        },
      }}
      draft={draft}
      onDraftChange={setDraft}
      dirty={dirty}
      onSave={() => {
        if (onSaveVersion) onSaveVersion({ ...draft });
        else {
          setSaved({ ...draft });
          setRevision((value) => value + 1);
        }
      }}
      revisionLabel={"Saved version " + revision}
      savedMessage={!dirty && revision > 1 ? "Profile version saved." : undefined}
      publication={publication}
      selectedTab={tab}
      onTabChange={setTab}
    />
  );
}
