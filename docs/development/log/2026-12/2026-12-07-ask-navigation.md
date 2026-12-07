# Ask workspace navigation

Fix the global Ask toggle and provide an explicit close action in both conversation modes. Expand the existing dock in the shared ProductShell instead of changing the originating route; the underlying page stays mounted, and the assistant retains its draft across presentation modes. Collapse restores the dock; close restores focus to the launcher and the captured scroll position. Legacy /assistant links close to the last same-persona workspace or its home. Escape respects open dialogs and menus. No application styling overrides or live AI changes. Browser, build and accessibility verification pending.

Updated the existing browser journey for the unchanged originating URL, draft retention through expansion and collapse, legacy direct-link exit, header toggle, Escape, persisted conversation after reload, and restoration of the instructor roster. These assertions are authored, not yet executed.
