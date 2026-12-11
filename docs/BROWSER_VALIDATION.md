# Browser and accessibility validation

On December 10, 2026, the production frontend was served from a temporary loopback preview. Desktop Chromium 160 and WebKit 27.2 with iPhone 13 and iPad viewport and touch profiles signed in independently to the dedicated MathBridge Supabase project. Each session used the same test account with its own browser storage. The hosted run left one submitted attempt containing synthetic responses.

| Check | Observed result |
| --- | --- |
| Desktop to phone | Desktop autosaved a raw answer, reasoning, confidence, wording flag and glossary selection. After a reload, the phone opened the same attempt and displayed the saved fields. The exported history contained the vocabulary event. |
| Conflicting edits | The phone saved a newer answer. The desktop displayed its rejected stale draft and a retry control. Reopening after a refresh recovered the phone's value. The export contained no revision with the rejected text. |
| Review and submission | All 37 prompt strings matched the reviewed version. Graph items were present on questions 23–27. Phone and tablet could reopen the submitted result. The export recorded one pending and 36 unanswered. Print media displayed the assessment with 37 response entries. |
| Keyboard and touch | Tab reached the password field and Enter signed in. The next question received focus after navigation. The graph disclosure was reachable by Tab and opened with Enter. Its table exposed two column headers and seven data rows. Mobile touch controls opened and advanced the attempt. |
| Automated accessibility | axe-core flagged zero rules and the page width fit the viewport in all nine scans: desktop sign-in, dashboard, workspace, graph with table expanded, and review; phone workspace and results; 320 CSS-pixel results; tablet results. |

In the local fixture, a delayed server acknowledgement preserved keyboard focus and subsequent typing. A deliberately rejected write left the draft intact, and activating Retry save with Enter recovered it. A separate clean build with both private curriculum files and the test credentials excluded produced byte-identical production assets.

The first pass identified insufficient text contrast, an out-of-order help heading and unreliable accessible names for populated text areas. The fixes give answer fields explicit labels and the prompt focus after navigation. Saving compares response values independently of database JSON field order and leaves answer inputs available during background saves.

**Coverage limits.** Device profiles emulate viewport and touch behavior on the Mac. Physical iPhone/iPad touch, on-screen keyboard and VoiceOver speech still need a hands-on pass. The print check covers print-media content and item count. Readability of a printed page still needs visual inspection. Reopening an in-progress attempt restores its responses and starts at question 1. Learners can use the review grid to revisit a later question.

**Reproduce locally.** Run `npm ci`, `npx playwright install chromium webkit`, then `npm run test:browser`. By default the browsers use a shared in-memory backend and synthetic accounts. The local test also injects a delayed acknowledgement and a failed write. For a hosted check, configure the MathBridge project URL and publishable key in `.env`. Put a dedicated account in the ignored `.env.browser-test` using `MATHBRIDGE_TEST_EMAIL` and `MATHBRIDGE_TEST_PASSWORD`. Run `npm run test:browser -- --hosted`. Each hosted run creates one submitted attempt. The runner uses temporary browser contexts, prints no hosted request bodies, and removes its temporary preview after the run.
