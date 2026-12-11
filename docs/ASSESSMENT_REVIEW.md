# Review of the reconstructed College Algebra diagnostic

On December 10, 2026, all 37 prompts in version `0.1-reconstructed` were worked through and compared by question ID with the private key. All 37 supplied example answers are mathematically valid. The seven skill assignments fit their prompts. The local, Git-ignored file `curriculum/assessment-review.private.json` contains each derived answer, its reasoning, and notes for human reviewers. The supplied key retains its original provenance.

| Questions | Area | Checks performed |
| --- | --- | --- |
| 1–5 | Arithmetic and expressions | Used a common denominator, combined like terms, substituted the negative input with parentheses, distributed signed coefficients and checked monomial powers. |
| 6–10 | Linear equations and inequalities | Isolated each variable, reversed the inequality on division by a negative, checked both absolute-value branches and substituted the ordered pair in both equations. |
| 11–15 | Exponents and radicals | Applied power rules and the nonzero restriction, extracted a square factor and checked the radical equation in its original domain. |
| 16–20 | Polynomials and factoring | Multiplied the factors back out, checked both roots of each quadratic and verified the linear coefficient in the expansion. |
| 21–28 | Functions and graphs | Evaluated the function, determined the real square-root domain, calibrated the SVG axes, checked the turning point and axis crossings, and applied the inner function first in the composition. |
| 29–33 | Rational expressions and equations | Checked the original denominator exclusions, including after cancellation. Used a common denominator for addition and substituted both equation solutions back into their respective equations. |
| 34–37 | Exponential and logarithmic functions | Evaluated the integer power, equated powers with the same base and converted between exponential and logarithmic forms, checking the log domain. |

**Grading decisions.** For question 27, accept either inclusion or exclusion of the turning point at the start of the increasing interval. This function is strictly increasing from the turning point onward, and courses often report open intervals between turning points. For questions 24–25, accept coordinates or clearly identified intercept values. For question 29, the original restriction is part of the answer even after cancellation. Across the set, allow equivalent inequality, interval and set notation, reordered complete solution sets and reordered factors. For an instruction such as “factor completely,” check that the required form was provided. Preserve ambiguous responses for human judgment.

**Graph access.** The SVG uses 40 pixels per unit. Six positions on the plotted Bézier curve were checked against its coordinate model, including the turning point, the three axis crossings and the two upper edges. Questions 23–27 share the same figure. The display now indicates continuation at both upper edges and offers a keyboard-accessible table of seven equally spaced sample points. Both representations leave the interpretation to the learner.

**Educational interpretation.** Five of the eight function questions depend on one graph, so a graph-reading difficulty can affect five responses. The exponential and logarithmic area samples four short computations. Skill counts alone do not support a placement threshold. The 75–90 minute estimate, suitability for the intended learners, Spanish vocabulary support and interpretation of results still need an educator and a learner pilot. Manual review remains the grading path.
