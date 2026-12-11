---
"@becomuna/brentwood": minor
---

One row for lists and one table for records.

- New `RecordList` and `RecordRow` present every list of records; `EntityIdentity` presents a person or record with its photo as one link.
- `DirectoryTable` keeps its header in view with `stickyHeader`, aligns numbers with `align: "end"`, and names each row by its first column.
- Narrow tables stack each record by default. Use `narrow="scroll"` where people compare values across rows.
- Selection uses native checkboxes with a mixed state for the page.
- `FormattedTextField` loads its editor on demand, like `RichContentEditor`. Tests must wait for the text box.

**Breaking**

- `DirectoryTable`: rename `rowActionLabel` to `rowLabel`. It now names the row for selection and for every row action.
- Strings: `collection.selectRow` and `collection.selectPage` now name the checkbox. `deselectRow` and `deselectPage` are deprecated and no longer displayed.
- The first cell of a record row has the role `rowheader`, not `cell`.
