import { Notice, Panel, RecordFacts, Stack, Typography } from "@becomuna/brentwood";
import { pilotClass } from "../../src/reference/fixtures/pilot-learning";
import type { CurriculumVersion } from "../../src/reference/fixtures/curriculum-state";
import { licensedMaterials, licensingCourses } from "./licensing-state";
import type { PilotState } from "./state";

export function PinnedCurriculum({ title, version }: { title: string; version: CurriculumVersion }) {
  return (
    <Panel title={title} description={"Pinned curriculum · Version " + version.id}>
      <Stack gap="relaxed">
        {version.items.map((item) => (
          <Stack key={item.id} gap="compact">
            <Typography as="h3" variant="subheading">
              {item.title}
            </Typography>
            <Typography as="p" tone="muted" variant="caption">
              {item.kind === "assessment" ? "Assessment activity" : "Instructional content"}
              {item.kind === "assessment" && item.points ? " · " + item.points + " points possible" : ""}
            </Typography>
            <Typography as="p">{item.body}</Typography>
          </Stack>
        ))}
      </Stack>
    </Panel>
  );
}

export function InstitutionalCurriculum({ state, instructor = false }: { state: PilotState; instructor?: boolean }) {
  const base = state.curriculum.versions.find((version) => version.id === state.classCurriculumVersion);
  const supplements = licensedMaterials(
    state.licensing,
    licensingCourses(state.educatorCurriculum, state.educatorAuthoredCourses),
    pilotClass.id,
  );
  return (
    <Stack gap="relaxed">
      {instructor && (
        <Panel title="Curriculum and instructional add-ons">
          <Stack>
            <RecordFacts
              items={[
                { label: "Class curriculum", value: base ? "Version " + base.id : "Not pinned" },
                { label: "Licensed supplements", value: String(supplements.length) },
                { label: "Lesson resource attachments", value: String(state.resources.pins.length) },
              ]}
            />
            <Notice>
              Published source versions remain unchanged. Attach teacher resources to individual lessons below.
            </Notice>
          </Stack>
        </Panel>
      )}
      {base && <PinnedCurriculum title={pilotClass.title + " curriculum"} version={base} />}
      {supplements.map(({ license, listing, items }) => (
        <PinnedCurriculum
          key={license.id}
          title={listing.title + " · Licensed supplement"}
          version={{ id: listing.version, items }}
        />
      ))}
      {instructor && !base && !supplements.length && (
        <Notice>No curriculum version has been pinned to this Class.</Notice>
      )}
    </Stack>
  );
}

/**
 * A Program Class's curriculum: its pinned version of its organization's course, and the licensed supplements
 * pinned to this Class at its site.
 */
export function ProgramClassCurriculum({ state, classId }: { state: PilotState; classId: string }) {
  const plan = state.programPlans.find((item) => item.id === classId);
  const record = plan?.classRecord;
  const course =
    record?.courseId === "digital"
      ? { title: "AI & Digital Skills", curriculum: state.curriculum }
      : state.authoredCourses.find((item) => item.id === record?.courseId);
  const base = course?.curriculum.versions.find((version) => version.id === record?.classCurriculumVersion);
  const supplements = licensedMaterials(
    state.licensing,
    licensingCourses(state.educatorCurriculum, state.educatorAuthoredCourses),
    classId,
  );
  return (
    <Stack gap="relaxed">
      {base && course && <PinnedCurriculum title={course.title + " curriculum"} version={base} />}
      {supplements.map(({ license, listing, items }) => (
        <PinnedCurriculum
          key={license.id}
          title={listing.title + " · Licensed supplement"}
          version={{ id: listing.version, items }}
        />
      ))}
      {!base && !supplements.length && <Notice>No curriculum version has been pinned to this Class.</Notice>}
    </Stack>
  );
}
