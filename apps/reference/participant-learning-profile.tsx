import { useState } from "react";
import { Button, Field, Panel, Select, Stack, Typography } from "@becomuna/brentwood";
import { personalLearningOfferings, type EcosystemState } from "./ecosystem-state";
import { emptyParticipantProfile, participantGoals, type ParticipantProfile } from "./participant-intelligence";

export function ParticipantLearningProfile({
  profile,
  placements,
  onSave,
}: {
  profile?: ParticipantProfile;
  placements: EcosystemState;
  onSave: (profile: ParticipantProfile) => void;
}) {
  const [draft, setDraft] = useState(profile ?? emptyParticipantProfile());
  const [saved, setSaved] = useState(false);
  const completed = personalLearningOfferings.filter(
    (item) =>
      Object.hasOwn(placements, item.id) && item.lessons.every((lesson) => placements[item.id]?.includes(lesson)),
  );
  function change(next: ParticipantProfile) {
    setDraft(next);
    setSaved(false);
  }
  return (
    <Panel title="My learning goals and feedback">
      <Stack>
        <Typography as="p">
          Optional: choose your goals to personalize class recommendations and reflect on completed classes. Your personal
          answers are private. You may opt in to aggregate reporting; small groups are not reported.
        </Typography>
        {participantGoals.map((goal) => (
          <Field key={goal} label={goal}>
            <Select
              value={draft.goals.includes(goal) ? "yes" : "no"}
              onChange={(event) =>
                change({
                  ...draft,
                  goals:
                    event.target.value === "yes"
                      ? [...draft.goals.filter((item) => item !== goal), goal]
                      : draft.goals.filter((item) => item !== goal),
                })
              }
            >
              <option value="no">Not selected</option>
              <option value="yes">My goal</option>
            </Select>
          </Field>
        ))}
        {completed.map((item) => (
          <Stack key={item.id}>
            <Typography as="h3" variant="subheading">
              {item.title}
            </Typography>
            <Field label="Class satisfaction">
              <Select
                value={String(draft.reflections[item.id]?.satisfaction ?? "")}
                onChange={(event) => {
                  const reflections = { ...draft.reflections };
                  if (!event.target.value) delete reflections[item.id];
                  else reflections[item.id] = { ...reflections[item.id], satisfaction: Number(event.target.value) };
                  change({ ...draft, reflections });
                }}
              >
                <option value="">No response</option>
                {[1, 2, 3, 4, 5].map((score) => (
                  <option key={score} value={score}>
                    {score} of 5
                  </option>
                ))}
              </Select>
            </Field>
            {draft.reflections[item.id] &&
              (["confidenceBefore", "confidenceAfter"] as const).map((key) => (
                <Field
                  key={key}
                  label={key === "confidenceBefore" ? "Recall your confidence before the class" : "Confidence now"}
                >
                  <Select
                    value={String(draft.reflections[item.id]?.[key] ?? "")}
                    onChange={(event) =>
                      change({
                        ...draft,
                        reflections: {
                          ...draft.reflections,
                          [item.id]: {
                            ...draft.reflections[item.id]!,
                            [key]: event.target.value ? Number(event.target.value) : undefined,
                          },
                        },
                      })
                    }
                  >
                    <option value="">No response</option>
                    {[1, 2, 3, 4, 5].map((score) => (
                      <option key={score} value={score}>
                        {score} of 5
                      </option>
                    ))}
                  </Select>
                </Field>
              ))}
          </Stack>
        ))}
        <Field label="Share anonymous aggregate learning statistics">
          <Select
            value={draft.shareAggregate ? "yes" : "no"}
            onChange={(event) => change({ ...draft, shareAggregate: event.target.value === "yes" })}
          >
            <option value="no">No, keep responses private</option>
            <option value="yes">Yes, include in eligible aggregate reports</option>
          </Select>
        </Field>
        <Button
          onClick={() => {
            onSave(draft);
            setSaved(true);
          }}
        >
          Save learning preferences
        </Button>
        {saved && <Typography as="p">Learning preferences saved in this reference session.</Typography>}
      </Stack>
    </Panel>
  );
}
