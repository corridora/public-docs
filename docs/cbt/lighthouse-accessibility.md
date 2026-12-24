# Lighthouse and accessibility evidence

Request **Run Lighthouse audit** when configuring a compatible test. The audit is
a separate desktop Chromium URL visit with simulated throttling. First-step and
per-step modes each retain their existing test-step charges. They do not reproduce
the selected native browser, authenticated journey state or warmed cache.

Open **Insights** in an authorized private report or selected measured step.
Scores and approved static recommendations remain visible as before. Choose
**Load private audit details** to read bounded rule and element evidence on demand;
opening Insights alone does not load the full evidence or run another scan.

## Rule results

The shared evidence view provides category and result filters. Rules retain a
stable ID, captured title/description, score, reported impact when supplied,
observed element count and bounded selectors/snippets/explanations. Captured
content is rendered as text; markup and links inside the report are not executed.
Only explicitly mapped rules receive static WCAG guidance links.

Results distinguish **failed**, **passed**, **manual**, **inapplicable**,
**informative**, **error** and **unavailable**. Zero scores and zero supplied node
counts stay zero. Missing impact or evidence is **Not supplied**, not an inferred
severity or successful check. A completed audit with no retained rules does not
establish accessibility success. Lighthouse's accessibility score uses automated
weighted audits and does not include manual checks. [Chrome's scoring explanation](https://developer.chrome.com/docs/lighthouse/accessibility/scoring).

The projection reads at most 8 MiB of verified captured JSON. It retains up to
400 rules, traverses up to 5,000 evidence items, and includes at most 20 node
excerpts per rule and 500 overall. Long text is clipped. Truncation is explicit;
marked counts are lower bounds and unvisited evidence remains unavailable.
These counts describe retained node evidence, not a complete unique DOM census.

## Manual review and privacy

The manual checklist covers keyboard operation/traps, focus visibility/order,
screen-reader structure and announcements, alternatives, instructions and error
recovery. These are prompts for the reviewer, not completed checks. Automated
scores do not establish WCAG conformance or broad page/journey coverage.
[W3C evaluation guidance](https://www.w3.org/WAI/test-evaluate/).

Element evidence is private and requires current owner/organization, result review
and manifest access. The API exposes only the bounded projection at
`GET /web/api/v1/cbt/tests/:id/lighthouse`, optionally `?step=0002`. It verifies the
captured bytes and rejects ranges, unknown queries and access to other workspaces.
Raw `lighthouse.json` and unrestricted audit JSON stay administrator-only. Public
reports keep the approved score/count/static-recommendation projection and never
receive node evidence. Switching the report/view or leaving Insights cancels the
pending read and clears its evidence.

Reading this evidence adds no navigation, scan, provider call or test charge.
Optional audit failure leaves the native capture available. Mobile, authenticated
checkpoint and separately pinned axe scans remain separate extensions; this view
makes no new engine or page-state coverage claim. The source requires compatible
hosts and design-system `1.1.0-rc.6`.
