# Page templates first implementation slice

Baseline: `9eca736e949e0a16f0d98ba97aa4478926624b40`. Source review and previous inventory remain open for semantic acceptance.

- Corrected duplicate Storybook metadata IDs reported by verify job 146020288308, retaining original main story IDs.
- Reused the existing DirectoryPage template in the administrative collection reference; added an optional title association to its existing shell without replacing the template.
- Added the presentation-only LearnerClassPage candidate and delivery variants using existing instructional media, external session, activity and progress components. Synchronized playback controls remain caller-owned.
- Added fictional pilot stories and a learner interaction test. The existing generic instructional archetype remains available.
- The owner authorized implementation on the initiative branch. The public export freeze is updated deliberately; no release or Becomuna cutover is authorized by this change.

Verification: previous run failed TypeScript duplicate IDs; new revision requires canonical CI, package budget and visual acceptance. No local npm execution available in the connector environment. Page generation, remaining templates, functional contract mapping and cutover are not complete.
