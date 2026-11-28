# Job application workflow

These instructions apply only to job application work in this repository. They do not replace the repository's engineering instructions.

- At the start of each job application task, read `job-applications/applicant_profile.md`, `job-applications/application_preferences.md`, and `job-applications/applications.csv`.
- Keep `job-applications/` private. Never publish its contents, copy personal data into site source or public assets, or include it in a deployment bundle.
- Use only `public/Francis-Giann-Empleo-Resume.pdf` as the resume. Preserve it exactly; do not edit it or create a variant.
- Job worker models: `researcher_job_scout` uses `gpt-6.1-sol` with `low` reasoning; `coder_job_prep` uses `gpt-6-luna` with `medium` reasoning. Their definitions live in `/home/francisgiann/.codex/agents/`. Until fresh sessions discover these roles, pass the same model and reasoning overrides explicitly when spawning a worker.
- Keep coordination and final judgment with the root agent. Use the lightweight job scout for batched public job discovery, extraction, objective filtering, deduplication, and routine reporting; use the medium-reasoning job prep agent for shortlist judgment, truthful company-specific text, profile review, and workflow preparation. Keep one exclusive browser operator at a time, and do not run concurrent browser control. Give each worker a specific goal and explicit `fork_turns = "none"`; reuse suitable workers and avoid unnecessary spawning. Keep tracker writes with one exclusive owner; do not create a separate agent just for logging. Do not send private profile or tracker information to public research sources.
- Check the tracker and deduplicate by company plus role before applying or contacting anyone. Record each lead, attempt, confirmed outcome, and next step in the tracker as it happens.
- Reuse answers already recorded or supplied in the current conversation. Never invent experience, screening answers, availability, or dates. Leave optional unknown fields blank. If an unknown answer is mandatory, record it as pending and continue with independent applications; ask the user only for that required information and do not repeat questions already answered.
- Mark an application submitted only after the site or recipient confirms submission. A form that is still loading or has no confirmation is unconfirmed; record that state and verify it before retrying.
- If a captcha or access gate blocks one application, record it as pending and continue with independent candidates; follow the site's actual requirements and do not bypass the gate.
- Follow each site's and tool's actual requirements. User authorization to apply within the stated preferences persists, subject to those requirements.
- Do not commit changes.
