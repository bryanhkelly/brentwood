import type { Button } from "../ui/button";
import type { Field } from "../ui/field";
import type { Grid, Stack } from "../ui/layout";
import type { Input } from "../ui/input";
import type { Select } from "../ui/select";
import type { Textarea } from "../ui/textarea";
import type { SelectionCard } from "./selection-card";
import type { Panel, StatusBadge } from "./workspace-panel";
import type { LaunchWorkspacePageProps } from "./launch-workspace-page";

type LaunchPlanningControls = {
  Button: typeof Button;
  Field: typeof Field;
  Grid: typeof Grid;
  Stack: typeof Stack;
  Input: typeof Input;
  Select: typeof Select;
  Textarea: typeof Textarea;
  SelectionCard: typeof SelectionCard;
  Panel: typeof Panel;
  StatusBadge: typeof StatusBadge;
};

export function Establishment({
  draft,
  onSiteChange,
  onProgramChange,
  siteTypes,
  faithTraditions,
  interests,
  timing,
  canSaveSite,
  canSaveProgram,
  siteSaved,
  programSaved,
  onSaveSite,
  onSaveProgram,
  controls,
}: NonNullable<LaunchWorkspacePageProps["establishment"]> & { controls: LaunchPlanningControls }) {
  const { Button, Field, Grid, Stack, Input, Select, SelectionCard, Panel, StatusBadge, Textarea } = controls;
  const { site, program } = draft;
  function toggle(values: readonly string[], value: string, checked: boolean) {
    return checked ? [...new Set([...values, value])] : values.filter((item) => item !== value);
  }
  return (
    <Stack gap="relaxed">
      <Panel title="Site Information" description="Describe the host, participation model, network and purpose.">
        <Stack>
          <Grid columns={2}>
            <Field label="Site type" required>
              <Select value={site.siteType} onChange={(e) => onSiteChange({ ...site, siteType: e.target.value })}>
                <option value="">Select site type</option>
                {siteTypes.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Faith orientation" required>
              <Select
                value={site.faithOrientation}
                onChange={(e) => onSiteChange({ ...site, faithOrientation: e.target.value })}
              >
                <option value="undecided">Undecided</option>
                <option value="faith_based">Faith-based</option>
                <option value="not_faith_based">Not faith-based</option>
              </Select>
            </Field>
            {site.faithOrientation === "faith_based" && (
              <Field label="Faith tradition (optional)">
                <Select
                  value={site.faithTradition}
                  onChange={(e) => onSiteChange({ ...site, faithTradition: e.target.value })}
                >
                  <option value="">Not specified</option>
                  {faithTraditions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </Field>
            )}
            <Field label="Hosting organization" required>
              <Input
                value={site.host}
                maxLength={160}
                onChange={(e) => onSiteChange({ ...site, host: e.target.value })}
              />
            </Field>
            <Field label="Delivery preference" required>
              <Select value={site.delivery} onChange={(e) => onSiteChange({ ...site, delivery: e.target.value })}>
                <option value="">Select delivery preference</option>
                <option value="physical">In person</option>
                <option value="digital">Online</option>
                <option value="both">Both</option>
              </Select>
            </Field>
            <Field label="Network affiliation">
              <Select value={site.affiliation} onChange={(e) => onSiteChange({ ...site, affiliation: e.target.value })}>
                <option value="">Not decided</option>
                <option value="independent">Continue independently</option>
                <option value="explore">Explore affiliation</option>
              </Select>
            </Field>
          </Grid>
          <Field
            label="Purpose and site story"
            description="Describe the community need, without private participant data."
          >
            <Textarea
              value={site.purpose}
              rows={4}
              maxLength={2000}
              onChange={(e) => onSiteChange({ ...site, purpose: e.target.value })}
            />
          </Field>
          <SelectionCard
            kind="checkbox"
            title="Allow website copy suggestions from this Site Story"
            detail="Optional. Suggestions remain private until explicitly applied and published. Removing consent stops future suggestions; review previously published copy separately."
            checked={site.contentReuseConsent === true}
            onChange={(checked) => onSiteChange({ ...site, contentReuseConsent: checked })}
          />
          <StatusBadge tone={siteSaved ? "success" : "neutral"}>
            {siteSaved ? "Site information saved" : "Unsaved site information"}
          </StatusBadge>
          <Button className="self-start" disabled={!canSaveSite} onClick={onSaveSite}>
            Save site information
          </Button>
        </Stack>
      </Panel>
      <Panel
        title="Programs & Audiences"
        description="Capture planning interests, not approved offerings or enrollments."
      >
        <Stack>
          <fieldset>
            <legend data-type="subheading" className="v7-type">
              Program interests
            </legend>
            <Grid columns={2} gap="compact">
              {interests.map((option) => (
                <SelectionCard
                  key={option.id}
                  kind="checkbox"
                  compact
                  title={option.label}
                  checked={program.interests.includes(option.id)}
                  onChange={(checked) =>
                    onProgramChange({ ...program, interests: toggle(program.interests, option.id, checked) })
                  }
                />
              ))}
            </Grid>
          </fieldset>
          <Field label="Intended audiences" description="Who do you hope to serve?">
            <Textarea
              value={program.audiences}
              rows={3}
              maxLength={1000}
              onChange={(e) => onProgramChange({ ...program, audiences: e.target.value })}
            />
          </Field>
          <fieldset>
            <legend data-type="subheading" className="v7-type">
              Preferred days and times
            </legend>
            <Grid columns={2} gap="compact">
              {timing.map((option) => (
                <SelectionCard
                  key={option.id}
                  kind="checkbox"
                  compact
                  title={option.label}
                  checked={program.timing.includes(option.id)}
                  onChange={(checked) =>
                    onProgramChange({ ...program, timing: toggle(program.timing, option.id, checked) })
                  }
                />
              ))}
            </Grid>
          </fieldset>
          <Field label="Experience ideas">
            <Textarea
              value={program.experiences}
              rows={3}
              maxLength={1000}
              onChange={(e) => onProgramChange({ ...program, experiences: e.target.value })}
            />
          </Field>
          <StatusBadge tone={programSaved ? "success" : "neutral"}>
            {programSaved ? "Program intent saved" : "Unsaved program intent"}
          </StatusBadge>
          <Button className="self-start" disabled={!canSaveProgram} onClick={onSaveProgram}>
            Save program intent
          </Button>
        </Stack>
      </Panel>
    </Stack>
  );
}

export function FacilityPlanning({
  roomSelection,
  draft,
  onChange,
  onSave,
  saved,
  canSave,
  controls,
}: NonNullable<LaunchWorkspacePageProps["facilities"]> & { controls: LaunchPlanningControls }) {
  const { Button, Field, Grid, Stack, Input, Select, Textarea, Panel, StatusBadge } = controls;
  const choice = (key: "internet" | "wifi" | "stepFree" | "accessibleRestroom", label: string) => (
    <Field label={label} required>
      <Select value={draft[key]} onChange={(event) => onChange({ ...draft, [key]: event.target.value })}>
        <option value="">Select an answer</option>
        <option value="yes">Yes</option>
        <option value="no">No</option>
        <option value="unknown">Not yet assessed</option>
      </Select>
    </Field>
  );
  return (
    <Panel
      title="Facilities & Resources planning"
      description="Record the room and self-reported resources. This is not an inspection, qualification or permission to operate."
    >
      <Stack>
        {roomSelection}
        <Grid columns={2}>
          <Field label="Room or learning space" required>
            <Input
              value={draft.room}
              maxLength={120}
              onChange={(event) => onChange({ ...draft, room: event.target.value })}
            />
          </Field>
          <Field label="Maximum occupancy" required>
            <Input
              type="number"
              min={1}
              max={1000}
              value={draft.occupancy}
              onChange={(event) => onChange({ ...draft, occupancy: event.target.value })}
            />
          </Field>
          {choice("internet", "Internet access")}
          {choice("wifi", "Wi-Fi access")}
          <Field label="Measured download speed (Mbps)">
            <Input
              type="number"
              min={0}
              max={100000}
              step="any"
              value={draft.downloadMbps}
              onChange={(event) => onChange({ ...draft, downloadMbps: event.target.value })}
            />
          </Field>
          <Field label="Available learner devices" required>
            <Input
              type="number"
              min={0}
              max={10000}
              value={draft.devices}
              onChange={(event) => onChange({ ...draft, devices: event.target.value })}
            />
          </Field>
          {choice("stepFree", "Step-free access")}
          {choice("accessibleRestroom", "Accessible restroom")}
        </Grid>
        <Field label="Connectivity notes">
          <Textarea
            rows={2}
            maxLength={1000}
            value={draft.connectivityNotes ?? ""}
            onChange={(event) => onChange({ ...draft, connectivityNotes: event.target.value })}
          />
        </Field>
        <Panel
          title="Learner device inventory"
          description="Optional breakdown of the total device count. Categories must be unique and their quantities must match the total."
        >
          <Stack gap="compact">
            {(draft.deviceCategories ?? []).map((item, index) => (
              <Stack key={index} gap="compact">
                <Grid columns={2}>
                  <Field label={"Device category " + (index + 1)}>
                    <Input
                      value={item.category}
                      maxLength={64}
                      placeholder="Laptop, tablet or Chromebook"
                      onChange={(event) =>
                        onChange({
                          ...draft,
                          deviceCategories: draft.deviceCategories!.map((entry, position) =>
                            position === index ? { ...entry, category: event.target.value } : entry,
                          ),
                        })
                      }
                    />
                  </Field>
                  <Field label={"Device quantity " + (index + 1)}>
                    <Input
                      type="number"
                      min={0}
                      max={10000}
                      value={item.quantity}
                      onChange={(event) =>
                        onChange({
                          ...draft,
                          deviceCategories: draft.deviceCategories!.map((entry, position) =>
                            position === index ? { ...entry, quantity: event.target.value } : entry,
                          ),
                        })
                      }
                    />
                  </Field>
                </Grid>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    onChange({
                      ...draft,
                      deviceCategories: draft.deviceCategories!.filter((_, position) => position !== index),
                    })
                  }
                >
                  Remove device category {index + 1}
                </Button>
              </Stack>
            ))}
            <Button
              variant="outline"
              disabled={(draft.deviceCategories?.length ?? 0) >= 30}
              onClick={() =>
                onChange({
                  ...draft,
                  deviceCategories: [...(draft.deviceCategories ?? []), { category: "", quantity: "0" }],
                })
              }
            >
              Add device category
            </Button>
          </Stack>
        </Panel>
        <Field label="Accessibility and accommodation notes">
          <Textarea
            rows={2}
            maxLength={1000}
            value={draft.accessibilityNotes ?? ""}
            onChange={(event) => onChange({ ...draft, accessibilityNotes: event.target.value })}
          />
        </Field>
        <Field label="Available equipment" description="List the display, audio, furniture and other resources.">
          <Textarea
            rows={3}
            maxLength={1000}
            value={draft.equipment}
            onChange={(event) => onChange({ ...draft, equipment: event.target.value })}
          />
        </Field>
        <Field
          label="Facility planning notes"
          description="Record gaps and follow-up actions; do not include private participant information."
        >
          <Textarea
            rows={3}
            maxLength={2000}
            value={draft.notes}
            onChange={(event) => onChange({ ...draft, notes: event.target.value })}
          />
        </Field>
        <StatusBadge tone={saved ? "success" : "neutral"}>
          {saved ? "Facility plan saved" : "Facility plan not saved"}
        </StatusBadge>
        <Button className="self-start" disabled={!canSave} onClick={onSave}>
          Save facility plan
        </Button>
      </Stack>
    </Panel>
  );
}
