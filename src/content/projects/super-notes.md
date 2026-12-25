---
title: Super Notes
tagline: Notes that answer back.
summary: A notes app you can talk to. Ask a question in plain language and get an answer written from your own notes, with links to the exact notes it came from. Version 1 runs on the web. Version 2 and a native Android app are built but not released yet.
kind: showcase
year: "2026"
platforms: [Web, Android (first build)]
stack: [Django, DRF, PostgreSQL, pgvector, Celery, Redis, Vue 3, Flutter]
order: 4
status: in-progress
statusLabel: Runs locally · deploy pending
note: "Built with Claude Code agents to my specs. I wrote the plans and acceptance criteria, and reviewed every diff."
points:
  - "Hybrid retrieval: pgvector similarity and Postgres full-text search, ranked together, and answers cite the notes they came from."
  - "Revision-based sync: an edit made from an old version of a note gets a 409 instead of overwriting another device's changes."
  - "A monthly question quota checked under a row lock, with idempotency keys so a retried request is counted once."
# The repo is private. Once it is public: repo: https://github.com/Vatsal-Kanojiya/super_notes
sourceNote: Source is private for now
cases:
  - id: stale-edits
    title: Two devices edit the same note
    problem: "One device saves an old copy of a note over a newer edit made on another."
    constraint: "Nothing fails when this happens. The save looks valid, and the newer text is simply gone."
    decision: "Every note carries a version. An edit made from an old version is refused with a 409 and the server's copy."
    result: "An edit from an old copy comes back as a conflict to resolve, instead of replacing the newer text."
highlights:
  - { value: "41", label: "API paths in version 2, one documented contract" }
  - { value: "340+", label: "design decisions written down" }
features:
  - { title: "Ask your notes", text: "Ask anything in plain language. The answer is written from your notes, with sources you can click to check." }
  - { title: "Sync without lost edits", text: "Write on the web, continue on your phone. If two devices edit the same note, the older copy gets a conflict instead of replacing the newer one." }
  - { title: "Private by design", text: "Google sign-in, at most two devices per account, and every query is limited to your own notes." }
  - { title: "Real conversations · version 2", text: "Follow-up questions just work. It remembers what you were talking about." }
  - { title: "Answers that stream in · version 2", text: "Replies appear word by word as they're written. No staring at a spinner." }
  - { title: "Memory you control · version 2", text: "It learns small facts about you from chats. You can see every one, and delete any." }
  - { title: "Format my note · version 2", text: "One tap turns a messy note into a tidy one. You preview the change and accept or reject it." }
  - { title: "Smart paste · version 2", text: "Paste a web page, a table, code or a whole chat transcript and it lands as a clean, well-structured note. No AI needed, free on every plan." }
  - { title: "Reminders and calendar · version 2", text: "Put a due date on a note and get heads-ups by email and push in the days before, plus a calendar view." }
  - { title: "Files that are searchable · version 2", text: "Attach images and PDFs. Their text is read, made searchable and summarised." }
---

## Under the hood, briefly

- **Finding the right notes.** Search combines *meaning* (vector similarity) with *exact words* (full-text search), then merges both rankings.
- **Slow work runs in the background.** Indexing notes and writing answers happen in background jobs, so the app stays fast.
- **Safe usage limits.** Each user's monthly questions are counted under a row lock, so two requests at the limit can't both slip through, and a retried request is counted once.
- **Built in versions.** Version 1 covers notes, sync, search and Ask. Version 2 adds conversations, streaming, memory, formatting, smart paste, reminders and attachments; it is built but not released. Version 3 is a native Flutter Android app, whose first build is done.

Built with Claude Code agents under a spec-first workflow: I wrote the plans and acceptance criteria, and reviewed every diff.
