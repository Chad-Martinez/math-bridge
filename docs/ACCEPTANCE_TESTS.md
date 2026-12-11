# Release acceptance tests
- A learner signs in; anonymous and other-user requests cannot read or change their records, keys or scores, including direct API calls.
- All 37 reviewed prompts render correctly, including graph on questions 23–27, and keyboard/touch input works.
- Save an answer, confidence and vocabulary event; reload and resume on another device. Failed saves are visible; stale writes cannot silently erase newer work.
- Skip/revisit and review counts work; no grading feedback appears before submission. Submitted attempts and official scores cannot be changed by the client; retakes are separate.
- Independently check every answer key and equivalent form. Unsupported inputs become pending review, not incorrect. Totals clearly distinguish pending and unanswered.
- JSON export contains versioned evidence; print layout is legible; no secrets or private keys appear in built assets. Test accessibility and security with real deployment configuration. Record results rather than claiming unrun tests passed.
