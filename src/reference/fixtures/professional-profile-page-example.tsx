import { useState } from "react";
import { ProfessionalProfilePage, type ProfessionalProfileDraft } from "../../index";

const initial: ProfessionalProfileDraft = {
  displayName: "Jordan Williams",
  title: "Digital skills instructor",
  biography: "Helping community learners build confidence with technology.",
  expertise: "Digital literacy\nResponsible AI\nAdult learning",
};
export function ProfessionalExample() {
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const [tab, setTab] = useState("overview");
  const [revision, setRevision] = useState(1);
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
        setSaved({ ...draft });
        setRevision((value) => value + 1);
      }}
      revisionLabel={"Saved version " + revision}
      savedMessage={!dirty && revision > 1 ? "Profile version saved." : undefined}
      selectedTab={tab}
      onTabChange={setTab}
    />
  );
}
