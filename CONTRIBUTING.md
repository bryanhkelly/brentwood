# Contributing

Read [AGENTS.md](AGENTS.md) first: it sets the scope, the dual workstreams, the analytics ownership boundary and the non-reporting freeze. This page covers how a change moves through the system.

## Before you add anything

1. Check the [component catalog story](src/reference/component-catalog.stories.tsx), [component guidance](docs/COMPONENT-GUIDANCE.md) and [decision log](docs/DECISIONS.md). One canonical component per capability: extend the owning component with a narrow prop before adding a new one.
2. Every new public component, prop or changed prop meaning passes the [component API review standard](docs/COMPONENT-API-STANDARD.md), reviewed by someone other than the author.
3. A new component needs a demonstrated composition need (normally two or more real compositions; a documented unique experience may have one, see the standard), a documented interaction behavior, and an owning story with an interaction test.
4. During the freeze, new non-reporting exports, screens, capture cases and dependencies need an intentional update to `scripts/public-api-freeze.mjs` and the status page.

## Maturity

| Stage                 | Meaning                                                | How it moves                             |
| --------------------- | ------------------------------------------------------ | ---------------------------------------- |
| Proposal              | Discussed in an issue or decision entry; not exported  | Owner agrees on the need                 |
| Candidate             | Exported, story and tests exist, listed in the catalog | Visual and accessibility review recorded |
| Foundation candidate  | Reviewed, frozen by name in `public-api-freeze.mjs`    | Owner approves a stable tag              |
| Stable                | Covered by semantic versioning                         | Breaking change needs a major version    |
| Experimental / legacy | Kept for compatibility; not for new routes             | Removed or promoted by decision          |

## Versioning

Until the owner approves a stable tag, versions are `1.0.0-alpha.N` and any change may break consumers; add a changeset (`npx changeset`, see [.changeset/README.md](.changeset/README.md)) describing what consumers must do. Released notes collect in [CHANGELOG.md](CHANGELOG.md). After that, Brentwood follows Semantic Versioning: removed or renamed exports, changed prop meaning, and visible token changes are major; new components and props are minor; fixes are patch.

## Checks

Run these before pushing. CI runs the same and uploads review artifacts.

```sh
npm run check
npm run test:storybook
npm run review:foundation
npm run review:adaptation
```

- `npm run format` rewrites files with Prettier. Analytics-owned files and the shared capture and smoke scripts are excluded (`.prettierignore`); format them only with the intelligence workstream.
- A green capture means there were no runtime or overflow failures. It is not a visual review.
- Do not declare validation from source inspection or CI configuration alone.

## Commits and pull requests

Use a branch and pull request for multi-file work. Batch the implementation, stories, docs and capture updates for one change into one coherent revision. Keep status docs short: [OPEN-GAPS.md](docs/OPEN-GAPS.md) is the status page; do not append pass journals.
