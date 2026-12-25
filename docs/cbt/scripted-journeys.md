# Scripted journeys

Managed CBT scripted journeys require a system administrator signed in with a
browser session. Organization-administrator roles and API keys do not grant
this permission. Saved-script retries and scheduled journeys use the same gate.

Use **Advanced settings → Scripting** on a compatible version 10 location to
measure a sequence in one browser session. The guided **Add step** dialog and
**Script text** editor describe the same ordered actions. The starting URL opens
first; add up to ten actions after it. Each selector targets one element with a
single CSS selector. Ambiguous selectors fail rather than selecting an arbitrary
match.

| Action | Behavior | Script text |
| --- | --- | --- |
| Navigate | Open an HTTP(S) URL or a path relative to the starting URL | `navigate /products` |
| Click | Wait for actionability, then click | `click #submit` |
| Wait | Wait until an element is visible | `wait #summary` |
| Fill | Replace an input, textarea or editable element's contents; an empty value clears it | `fill ["#email", "%email%"]` |
| Select | Choose a native select option by its value | `select ["#region", "eu"]` |
| Set checkbox | Set a checkbox's state; check a radio with `true` | `check ["#terms", true]` |
| Assert visible | Wait for an element to be visible | `assert-visible #summary` |
| Assert exact text | Wait for visible rendered text to equal the supplied value, including case and whitespace | `assert-text ["#summary", "Welcome aboard"]` |

Actions with two arguments use a JSON pair, preserving spaces, quotes and empty
values without a shell parser. Selectors and literal values are limited to 512
characters each and cannot contain control characters. Expanded variables are
bounded to 4,096 characters. Variables are substituted within fields; they cannot
introduce a second command or executable code.

## Form journeys and credentials

For example, define `email` and `password` as typed parameters in **Variables**,
mark confidential parameters **Secret value**, and use:

```text
fill ["#email", "%email%"]
fill ["#password", "%password%"]
check ["#remember", false]
click #sign-in
assert-visible #account
assert-text ["#account", "Welcome aboard"]
```

Marked secret parameter values use the existing encrypted managed execution
envelope, are omitted from reusable settings and captured configuration, and
must be supplied again for a fresh rerun. The local controller keeps these values
in transient execution memory. Known literal/URL-encoded copies are filtered from
retained textual network fields, console/error metadata and native timing labels.
Binary response bodies are omitted when secret parameters are supplied.

Literal action values are saved with the journey. Screenshots, video, downloaded
content and page-generated transformations can expose information; marking a
parameter does not redact visible page content or infer every credential. Use
test accounts and review captures before sharing. Body capture remains an
independent opt-in. Playwright traces retain their separate access restrictions.

## Results, limits and accounting

Each action has a measured step in the journey report with its status and scoped
artifacts. A failed or timed-out assertion stops the journey; later steps are
skipped and available partial evidence is retained. Assertions report the failed
step without copying expected or actual text into the assertion error.

The configured timeout bounds each action and the existing total journey budget
still applies. Repeat view replays the sequence in the same browser context with
its cookies and warm cache; use pages whose state permits that replay. Repetitions
start independent executions. Form interactions and assertions add no fixed
navigation charge. Explicit navigations reserve the normal navigation charge;
additional committed navigations caused by clicks, forms or redirects are
accounted for through the existing observed-navigation rules.

Library and managed API configuration uses the same `scriptSteps` JSON. For example:

```json
{
  "scriptSteps": [
    { "type": "fill", "selector": "#search", "value": "shoes" },
    { "type": "select", "selector": "#region", "value": "eu" },
    { "type": "check", "selector": "#terms", "checked": true },
    { "type": "click", "selector": "#submit" },
    { "type": "assert-text", "selector": "#status", "value": "Done" }
  ]
}
```

Managed execution requires the matching option protocol across the API, runner
and form. These actions do not add arbitrary uploaded JavaScript, conditionals,
loops, automatic retries, parallel tabs or a recorder.

[Configuration and variables](run-configuration.md#scripting) ·
[Reports](reports.md) · [Features](features.md)
