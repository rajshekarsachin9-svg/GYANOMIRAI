# Verification guide

Run `npm test` and `npm run build` before deployment.

Automated engine checks cover the 18-career catalogue, valid targets and weights, weighted score rounding and capping, missing skills, absent requirements, prerequisite ordering, milestone resource references, availability validation, progress preservation, obsolete milestones and transferable progress when changing careers.

Manual acceptance scenarios:

1. Open a new local workspace, onboard with no skills, choose a career and generate a roadmap. Confirm there are no invented achievements.
2. Add a skill twice: the existing skill must not duplicate. Change its level, remove it and save.
3. Refresh and verify persisted profile, favourites, target and roadmap.
4. Change weekly availability: duration changes and completion stays intact.
5. Complete a milestone and log hours. Regenerate after skill changes, review obsolete items and cancel first; original data remains. Confirm next; previous version remains readable.
6. Switch careers: carry matching skill milestones; do not carry unrelated project completion.
7. Compare one, two and three careers. A fourth selection must explain the limit.
8. Filter resources until no results remain; the empty state must be useful.
9. Register two test accounts using email addresses you own. Confirm email and sign in. Verify incomplete onboarding redirects correctly, logout clears the active account, and refresh retrieves the saved state.
10. In account B, attempt to query account A's profile, skills, roadmaps and milestones through the public API. Expect zero rows or permission failure. Attempt a cross-owner insert/update and cross-owner milestone link; expect denial. Never use a service-role client for this test.
11. Sign in in two tabs. Save in tab A, then attempt a stale save in B. Expect a conflict message and no overwrite.
12. Disable network before saving: expect an error, no false success, and the last saved state after refresh. Revoke or expire a session and confirm protected routes require login.
13. Test phone, tablet and desktop widths; keyboard navigation, visible focus, reduced-motion mode and numeric skill labels.
14. Test Vercel direct URLs and email confirmation redirects on the actual deployed origin.

Do not call the deployment production-verified until account isolation, email/session lifecycle, browser interactions and actual hosting have been tested.
