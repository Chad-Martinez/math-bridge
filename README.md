# MathBridge

MathBridge is a draft, private college algebra diagnostic built with React, TypeScript, Vite and Supabase. The 37 questions, graph and answer key in the reconstructed development kit are replacements, not the original assessment. The [mathematical review](docs/ASSESSMENT_REVIEW.md) covers all 37 items. Educator review and hands-on accessibility testing remain before learner use. No automatic grading is performed; answers are marked pending human review.

## Local development

1. Install Node.js 22.12+ or 24+ and run `npm ci`.
2. Copy `.env.example` to `.env` and set the Supabase project URL and **publishable** key. The MathBridge project created during development is already configured in this workspace's ignored `.env`. Never place a secret or service-role key in the browser, Git, or this file.
3. In Supabase Authentication settings, disable public sign-ups and anonymous sign-ins. Create email/password users administratively under Authentication → Users. Do not put passwords in the repository or chat.
4. Run `npm run dev` and open the local URL. Run `npm test` for curriculum and simulated browser workflow tests, and `npm run build` for type checking and a production build.

For a fresh Supabase project, apply the migrations in `supabase/migrations` in timestamp order. Both migrations have been applied to the dedicated MathBridge development project. The database stores the canonical assessment snapshot and uses authenticated, owner-checked functions with optimistic version checks. Direct client writes to attempts and events are denied. Submitted attempts cannot be modified through the learner API, and the next attempt is separate. The private answer key is not loaded into the database or application bundle.

Responses, optional reasoning, confidence, language difficulty, vocabulary clicks and approximate active time save automatically after a short pause and when moving between questions. Only a server confirmation counts as a save. When a save fails or another device changes the attempt, the unsaved text remains visible: copy it if necessary, then return to the dashboard and reopen the attempt to retrieve the server's version. Active time is only a rough estimate of visible, recent activity. Print results to include all questions and answers. The JSON export includes the snapshot, responses and revision events; it is sensitive and the learner controls where it is stored and shared.

## Verification and release

The database test script `tests/database.sql` exercises ownership, anonymous denial, version conflicts and submission locking. It passed on an isolated local PostgreSQL instance with simulated Supabase auth functions, and in a rolled-back transaction on the hosted development project. The two-account test passed against hosted Auth and the Data API. The [browser validation record](docs/BROWSER_VALIDATION.md) covers the separate desktop, phone and tablet sessions, accessibility findings and remaining device checks. See `docs/ACCEPTANCE_TESTS.md`.

The app does not yet provide an administrative grading interface, mathematical equivalence grading, or official scores. Manual review requires securely exporting the learner's evidence and reviewing it outside the app. Before release, obtain educator sign-off, establish the review process, complete the acceptance checks and configure hosting and backups. Do not upload the original ZIP wholesale to a public repository: it contains a private answer key. `.gitignore` is not protection against manual uploads or already committed files.

To check the configured project through the real Supabase Auth and Data APIs, run `node tests/two-user-api.mjs` in an interactive terminal and enter two test accounts when prompted. Passwords are hidden and are not saved by the script. It creates one submitted attempt for the first account containing a test response; the attempt remains in that test account. These tests exercise authentication, isolation, save/reload, stale writes, and submission locking, but do not replace a cross-device UI test.
