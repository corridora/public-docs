# How Cross Browser Test runs a test

Cross Browser Test (CBT) lets you choose a location, configure a browser test, and inspect the result without running anything yourself.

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
