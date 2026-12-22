# How Cross Browser Test runs a test

Cross Browser Test (CBT) lets you choose a location, configure a browser test, and inspect the result without running anything yourself.

## Why Telescope and CBT use Playwright

[Telescope by Cloudflare](https://github.com/cloudflare/telescope) uses
Playwright to control real browsers. CBT builds on that foundation with managed
locations, scheduling, saved performance reports and controlled report access.
Playwright provides the browser automation; Telescope and CBT decide what to
measure, how to configure a run and which captured evidence to retain.

That foundation has several practical advantages:

- **Coverage across browser engines.** Playwright provides a common automation
  API for Chromium, Firefox and WebKit, plus supported Chrome and Edge channels.
  This makes it possible to investigate how the same page behaves across
  engines using a familiar workflow. CBT lists the browsers installed and
  verified at each location. [Playwright browser support](https://playwright.dev/docs/browsers)
- **Repeatable browser sessions.** Browser contexts separate cookies and browser
  storage between independent runs. CBT starts each repetition with a fresh
  context and can retain the session for a repeat view, helping you compare
  first visits with visits that reuse the browser cache and session state.
  [Browser context isolation](https://playwright.dev/docs/browser-contexts)
- **Journeys through an application.** Playwright can navigate, click and wait
  for elements, so a capture can follow a journey through multiple pages or
  interactions. Its actionability checks help actions run when controls are
  ready, reducing failures caused by racing page updates. CBT's
  [supported journey configuration](README.md#repeat-a-test-or-measure-a-journey)
  defines the bounded form, navigation and assertion actions available through
  the managed API and version 8 Scripting editors. [Playwright auto-waiting](https://playwright.dev/docs/actionability)
- **Evidence from the session being measured.** Browser request events, HAR
  capture, console messages, screenshots and video give Telescope and CBT a
  basis for connecting network activity with what appeared on screen. Optional
  Playwright traces, when captured and accessible, add browser actions and DOM
  snapshots for investigating a run afterward.
  [Network APIs](https://playwright.dev/docs/network) · [Tracing API](https://playwright.dev/docs/api/class-tracing)
- **Consistent emulated device settings.** Playwright's device profiles bring
  together viewport, pixel ratio, user agent and supported touch/mobile settings.
  Recording those settings helps teams repeat a particular layout and input
  configuration. CBT exposes compatible installed profiles as an **emulated
  device**. [Device emulation](https://playwright.dev/docs/emulation)
- **A maintained automation ecosystem.** Playwright supplies browser integration,
  documentation and debugging tools that Telescope and CBT can build on.
  Familiarity with its page and locator APIs also helps teams adapt existing
  automation ideas to performance journeys. Location operators control Playwright
  and browser updates; reports record the browser version used for a capture.
  [Playwright library](https://playwright.dev/docs/library)

An emulated device reproduces selected browser settings; it does not reproduce
a phone's physical processor, memory or radio. On Linux, CBT's `safari` option
uses Playwright WebKit. Available timing metrics and controls vary by engine;
CBT's CPU slowdown and browser network profiles require Chromium. Keep the
browser version, location and test settings consistent when comparing runs.
See [run configuration](run-configuration.md#throttling) for the supported controls.

Telescope and CBT use the Playwright library. Playwright Test fixtures,
assertions and HTML reporting are separate test-runner features. CBT's capture
options and report permissions determine which diagnostics are available.

## Configure and run

Open [Cross Browser Test](https://app.corridora.ai/cbt), select an available
location, and configure the test. You can run anonymously after a security check, or sign in for your account allowance. Anonymous tests have 5 daily and 25 monthly test steps, limited by browser and network across locations. The test runs from the selected location with your configured options.

Use the [run configuration guide](run-configuration.md) for browser settings, request customization, and test variables.

## Results and access

Saved results are available in [Results](https://app.corridora.ai/cbt/results).
Private account results require an authorized workspace account. Private anonymous reports require the original browser cookie and report URL; clearing cookies loses access. The report is publicly available only when it has been explicitly marked as public.

Mark request headers as **Sensitive** to use their values during the test while
excluding them from saved configuration and HAR headers for public and private
tests. Header names match case-insensitively. Marking `Authorization` or `Cookie`
also protects configured HTTP-auth or cookie values. Protected values must be
entered again for another test.

Request and response body capture are separate options, both off by default.
Public reports omit bodies even when a private capture includes them. Screenshots
and video retain visible page content; review these before making a test public.

See [Run a test](README.md#run-a-test), [report routes](public/README.md), and
[3rd Party Notices](3rd-party.md).
