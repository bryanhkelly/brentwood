# Restore UTF-8 communication metadata

- Root cause: the message-window anchor change accidentally altered five middle-dot separators and seven loading ellipses in three source files. Comparison of the exact baseline and current Git blobs and the failed 18 visual captures confirms the replacement glyph widens discussion metadata and wraps mobile content.
- Restore the original UTF-8 bytes while preserving the fixed-window scroll anchoring and its interaction regression. Also restore the existing loading-story assertion.
- No golden image, visual expectation, design token, package version or release pin was changed. Local byte checks confirm the original punctuation counts and no replacement glyphs in the touched files. Full browser verification requires CI; this is a source correction only.
