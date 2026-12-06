# Enquiry completion browser evidence

Training hub enquiry form on the local production build with synthetic contact data. The screenshots show the form section and contact links during the automated browser checks. The fixed site header is hidden for the section captures.

- [Desktop · 1440 px](training-1440.png)
- [Tablet · 768 px](training-768.png)
- [Mobile · 390 px](training-390.png)
- [Small mobile · 320 px](training-320.png)

Node 22.23.5 ran TypeScript, ESLint, the production build and the Chromium fixture suite. Chromium passed 67 checks with nine viewport/profile skips. The enquiry spec verified all ten training entry points, error and retry, consent, dialog keyboard dismissal and focus return, and routing to the existing proposal, yacht, Cabin and Sail & Stay forms. The suite used local fixtures. A separate test of the server route intercepted Resend to verify provider failure, retry, the stable provider key and the approved bookings envelope.

The Cloud browser download domains denied local WebKit installation. GitHub Actions runs the Chromium and WebKit profiles. The Cloud environment also denied some existing remote image requests. The captures cover the enquiry UI, and deployed photography remains subject to preview review.
