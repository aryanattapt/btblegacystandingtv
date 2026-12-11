---
description: Always add Antigravity Co-Authored-By trailer on git commits
---

# Git Commit Attribution

When creating any `git commit` (including merge commits created manually with `-m`), always include a blank line followed by this trailer at the end of the commit message:

```text
Co-Authored-By: Antigravity <noreply@google.com>
```

Do not omit this trailer unless the user explicitly asks to skip it for a specific commit.
