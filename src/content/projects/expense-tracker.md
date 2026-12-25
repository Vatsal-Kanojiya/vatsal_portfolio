---
title: Expense Tracker
tagline: Track spending, split bills, settle up.
summary: Personal and shared expenses in one place. Split a bill evenly or item by item, see who owes whom, and settle up.
kind: showcase
year: "2026"
platforms: [Web, API]
stack: [Django, DRF, PostgreSQL, Celery, Redis, Docker, GitHub Actions]
order: 3
status: live
statusLabel: Live · AI-assisted build
note: "Built with heavy AI assistance while I drove the design. Every decision and its rejected alternative is written down. I'm now rebuilding it by hand."
points:
  - "Splits are worked out so the shares add back up to the bill, and a bill whose items don't add up is left out of balances until it is fixed."
  - "Database constraints refuse zero or negative bill amounts and duplicate shares, and queries are scoped to the signed-in account."
  - "Exports are queued with transaction.on_commit, so the worker starts only once the request is saved."
live: https://expenses.argonizedchoas.com
# The repo is private. Once it is public: repo: https://github.com/Vatsal-Kanojiya/expense_management
sourceNote: Source is private for now
cases:
  - id: job-race
    title: A background job that starts too early
    problem: "A page saves an export request and hands it to a background worker. A fast worker can look for that request before it has been saved."
    constraint: "The export has to stay in the background, so the page doesn't wait for it."
    decision: "The job is queued with transaction.on_commit, so it is only handed over once the request is saved."
    result: "Exports start from saved data, and a request that is rolled back never queues a job."
highlights:
  - { value: "22", label: "build phases, each planned and logged" }
  - { value: "70/70", label: "OWASP ASVS Level 1 requirements met or not applicable (self-assessed)" }
features:
  - { title: "Spending at a glance", text: "Expenses by category, with a dashboard showing where the money goes." }
  - { title: "Split any bill", text: "Share a bill evenly, or line by line when everyone ordered something different." }
  - { title: "Balances and settle-up", text: "See who owes whom, and settle up when someone pays back." }
  - { title: "Scan a bill", text: "Built to read a photographed receipt into the form, for you to check before saving. The live site still uses a test reader, so it won't read a real bill yet." }
  - { title: "Exports", text: "Get a link to your expenses as a CSV by email. A monthly summary by email is built but not switched on yet." }
  - { title: "Account security", text: "Two-step sign-in with an authenticator app, at most two signed-in devices, and limits on login attempts." }
  - { title: "Your data, your call", text: "Your records stay in your own account, except expenses you share with people you link with. You can delete your account and everything in it." }
  - { title: "Ready for any frontend", text: "A documented API sits next to the web pages, so another frontend can use the same data." }
---

## Under the hood, briefly

- **Splits that add up.** Shares are worked out so they add back up to the bill, with no rounding left over.
- **Fast pages, proven by tests.** Database queries are batched, and tests fail if a page starts making more queries than it should.
- **Background jobs** build exports and read scanned bills, and are queued only once their data is saved.
- **Production-like from day one.** Docker Compose runs the web app, workers, scheduler, Redis and Postgres together with one command, and CI runs the full test suite on every pull request.

Built in 22 phases, with every decision and its rejected alternative written down, and walked line by line against the OWASP ASVS Level 1 security checklist. It was my reference project for learning Django properly, end to end.
