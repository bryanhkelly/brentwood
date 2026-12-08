import { useState } from "react";
import {
  Button,
  Field,
  Grid,
  Inline,
  Input,
  Modal,
  Surface,
  BackNavigation,
  ActionFooter,
  SelectionCard,
  Stack,
  Typography,
  GuidedSetupProgress,
} from "@becomuna/brentwood";
import {
  participantGoals,
  participantInterests,
  participantHobbies,
  learningPreferenceDraft,
  type ParticipantProfile,
} from "./participant-intelligence";

/** One controlled set of fields used in setup, registration and ongoing profile editing. */
export function LearningPreferenceFields({
  value,
  onChange,
}: {
  value: ParticipantProfile;
  onChange: (value: ParticipantProfile) => void;
}) {
  function toggle<T extends string>(items: readonly T[], item: T, checked: boolean): T[] {
    return checked ? [...items.filter((entry) => entry !== item), item] : items.filter((entry) => entry !== item);
  }
  return (
    <Stack gap="relaxed">
      <Typography as="p" tone="muted">
        Optional. Choose what you enjoy and what you want to learn. You can change or clear these choices later. Your
        personal preferences are not shared with other learners.
      </Typography>
      <Stack>
        <Typography as="h3" variant="subheading">
          Learning goals
        </Typography>
        <Grid columns={2}>
          {participantGoals.map((item) => (
            <SelectionCard
              key={item}
              kind="checkbox"
              title={item}
              checked={value.goals.includes(item)}
              onChange={(checked) => onChange({ ...value, goals: toggle(value.goals, item, checked) })}
            />
          ))}
        </Grid>
        <Field label="Other learning goals">
          <Input
            maxLength={300}
            value={value.otherGoals ?? ""}
            onChange={(event) => onChange({ ...value, otherGoals: event.target.value })}
          />
        </Field>
      </Stack>
      <Stack>
        <Typography as="h3" variant="subheading">
          Interests
        </Typography>
        <Grid columns={2}>
          {participantInterests.map((item) => (
            <SelectionCard
              key={item}
              kind="checkbox"
              title={item}
              checked={(value.interests ?? []).includes(item)}
              onChange={(checked) => onChange({ ...value, interests: toggle(value.interests ?? [], item, checked) })}
            />
          ))}
        </Grid>
        <Field label="Other interests">
          <Input
            maxLength={300}
            value={value.otherInterests ?? ""}
            onChange={(event) => onChange({ ...value, otherInterests: event.target.value })}
          />
        </Field>
      </Stack>
      <Stack>
        <Typography as="h3" variant="subheading">
          Hobbies
        </Typography>
        <Grid columns={2}>
          {participantHobbies.map((item) => (
            <SelectionCard
              key={item}
              kind="checkbox"
              title={item}
              checked={(value.hobbies ?? []).includes(item)}
              onChange={(checked) => onChange({ ...value, hobbies: toggle(value.hobbies ?? [], item, checked) })}
            />
          ))}
        </Grid>
        <Field label="Other hobbies">
          <Input
            maxLength={300}
            value={value.otherHobbies ?? ""}
            onChange={(event) => onChange({ ...value, otherHobbies: event.target.value })}
          />
        </Field>
      </Stack>
    </Stack>
  );
}

/** The first personal registration can collect optional preferences without making them admission requirements. */
export function LearningPreferenceRegistration({
  profile,
  legacy,
  onRegister,
}: {
  profile?: ParticipantProfile;
  legacy?: Record<string, string>;
  onRegister: (profile?: ParticipantProfile) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(() => learningPreferenceDraft(profile, legacy));
  if (profile?.preferenceSetup) return <Button onClick={() => onRegister()}>Confirm free registration</Button>;
  return (
    <>
      <Button aria-haspopup="dialog" onClick={() => setEditing(true)}>
        Continue to registration
      </Button>
      <Modal open={editing} onClose={() => setEditing(false)} label="Make learning personal" dismissOnBackdrop={false}>
        <Surface padding="relaxed">
          <Stack gap="relaxed">
            <Inline>
              <BackNavigation onBack={() => setEditing(false)} />
            </Inline>
            <Typography as="h2" variant="section">
              Make learning personal
            </Typography>
            <GuidedSetupProgress
              steps={[
                { id: "class", title: "Class details", status: "complete" },
                { id: "preferences", title: "Your interests (optional)", status: "current" },
              ]}
            />
            <LearningPreferenceFields value={draft} onChange={setDraft} />
            <ActionFooter layout="dialog">
              <Button
                variant="outline"
                onClick={() => onRegister({ ...learningPreferenceDraft(profile, legacy), preferenceSetup: "skipped" })}
              >
                Skip and register
              </Button>
              <Button onClick={() => onRegister({ ...draft, preferenceSetup: "completed" })}>
                Save preferences and register
              </Button>
            </ActionFooter>
          </Stack>
        </Surface>
      </Modal>
    </>
  );
}
