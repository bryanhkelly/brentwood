# Changesets

Every pull request that changes the package's behavior, API or styles adds a changeset:

```sh
npx changeset
```

Choose the bump (patch, minor or major; see CONTRIBUTING.md) and write the consumer-facing note. While the package is in `alpha` pre-release mode, every release is `1.0.0-alpha.N` whatever the bump, and the bump is still recorded so the stable version is right. `npx changeset version` writes CHANGELOG.md and the version; the owner runs it when approving a candidate.
