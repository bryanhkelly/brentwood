# Directory family and learner collection

Base: `d6fce33bc888ce9fda99956ddf6099cbbc09321d`. Reviewed Becomuna Classes, Organizations, Deployments and My Learning and CAN OS Class, school directory, program operations and noncredit course routes.

Implemented ClassDirectoryPage, OrganizationDirectoryPage, DeploymentDirectoryPage and MyLearningPage as named exports. The three administrative directories share one typed composition with the existing canonical DirectoryPage and DirectoryTable, fixed business columns, row-specific menu, and caller-owned open, filtering, paging and selection. MyLearningPage uses the existing cards, query states and progress widget. Fictional stories cover interaction and loading/empty/error states.

The first slice is list presentation only. Creation, placement, deployment and record detail flows remain to be composed; the owner must provide authorized action callbacks and display-name projections. No Becomuna code was changed. Previous CI had formatting and whole-library budget failures; fix the known formatting, retain the gates and verify this revision. Visual and package acceptance remain pending.
