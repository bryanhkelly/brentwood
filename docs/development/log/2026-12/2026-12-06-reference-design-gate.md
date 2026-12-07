# Reference design gate

Added an AST-based gate for direct reference-source overrides, local stylesheets, native presentation controls and private runtime imports. Imported fictional fixtures are recursively audited in a separate finding category, with strict mode available for closure. The two canonical library stylesheets are existing bootstrap assets, not local overrides. Reference CI runs the gate before the build. Full inherited remediation and visual acceptance are still outstanding. Exact-revision execution pending.
