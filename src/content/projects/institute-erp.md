---
title: Institute ERP
tagline: From first enquiry to teacher payout, for a test-prep institute.
summary: An ERP for a test-prep institute on Frappe and ERPNext. Enquiries, enrolment, instalment fees, class scheduling, attendance and per-session teacher pay all live in one system, on top of ERPNext's accounting engine.
kind: more
year: "2025"
platforms: [Web]
stack: [Python, Frappe, ERPNext, MariaDB, Redis]
order: 6
status: in-progress
statusLabel: In production · client work
points:
  - "Operations: fees split into 1–3 instalments with the total enforced on the server, and one click on collection posts the order, receipt and invoice with tax, advance allocated."
  - "Dashboards: follow-up boards with Overdue, Today and Upcoming cards for admissions and payment chasing, plus fee-receivable and teacher-payable reports (carry-forward + payable − paid = balance)."
  - "Engineering: a single send of result links overloaded the server because each click rendered a PDF. I moved rendering into one background job per student, uploading to S3, so each link only redirects."
cases:
  - id: results-day
    home: 5
    title: Results day took the site down
    short: "Tens of thousands of result links went out at once, and every click rendered a PDF."
    problem: "Tens of thousands of messages went out in one batch, each with a link to a result PDF rendered on click. Everyone clicked within the same hour and the site went down."
    constraint: "A bigger server had already failed to help, and rendering the PDFs one after another would have taken most of a day."
    decision: "I raised the worker count and queued one background job per student. Each job renders the PDF, uploads it to S3 and stores the link, so a click only redirects."
    result: "Fixed overnight. Downloads worked the next morning, and the server no longer renders on click."
highlights:
  - { value: "32", label: "document types in a custom academic layer" }
  - { value: "10", label: "reports" }
  - { value: "1-click", label: "fee collection posts the full accounting trail" }
features:
  - { title: "No lead goes cold", text: "Every enquiry creates a follow-up. One follow-up engine serves admissions and payment chasing, with boards that show what is overdue, due today or due this week." }
  - { title: "Fees in instalments", text: "Plans split into one, two or three instalments with payment links and reminders. The form refuses to save if the instalments do not add up." }
  - { title: "Accounting without the paperwork", text: "Collecting a fee posts the order, receipt, invoice and tax in one step, so front-desk staff never touch accounting documents." }
  - { title: "Teachers paid per session from rate cards", text: "Timesheets are approved against each teacher's agreed activities and rates, then invoiced and paid in parts. Teachers see only their own hours and pay." }
  - { title: "Fair attendance", text: "Attendance counts from a student's joining date, so mid-batch joiners are not penalised." }
  - { title: "Schedules without clashes", text: "Scheduling rejects overlapping classes for a batch." }
  - { title: "Staff task dashboard", text: "KPIs, a leaderboard, Excel export and a monthly emailed summary." }
---

## Under the hood, briefly

- **An academic layer on an accounting engine.** Students automatically become customers and teachers become suppliers, so ERPNext's accounting does the heavy lifting.
- **Evidence-based documentation.** The codebase was reverse-engineered into a spec in which every statement is labelled with its evidence, plus a defect register and a hardening plan for reuse across institutes.

## The results incident

The institute sends each student a monthly report of the tests they took. The send went out in a single batch: tens of thousands of messages at once, each with a link to the student's result PDF.

- **What broke.** Each link hit an endpoint that rendered the PDF on request, and each PDF cost one to two seconds of SQL queries and API calls. At normal traffic that was fine. With everyone clicking within the same hour, the workers were exhausted and the site went down.
- **Finding the cause.** The first suspicion was bandwidth. The server was upgraded and it still failed, which ruled out raw capacity. I measured the per-PDF cost on a local bench and confirmed that synchronous rendering alone was enough to exhaust the workers.
- **Containment.** The site went into maintenance mode to stop the overload.
- **The fix, overnight.** Rendering tens of thousands of PDFs one after another would have taken most of a day, so I raised the long-queue worker count and queued one background job per student. Each job renders the PDF in memory, uploads it to S3 and stores a pre-signed link on the student's record. The result link now only looks up that record and redirects, so the server never renders on click. Downloads worked the next morning.
- **What I'd do before the next blast.** Precompute expensive output before a mass send, keep heavy work in background jobs, and roll out in stages (say a thousand first) or load-test the endpoint first.

## My role

Built across Sep 2024 – Apr 2025; moved from Associate to Software Engineer during it; owned features and guided a junior developer.
