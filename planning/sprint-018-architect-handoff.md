# Sprint 018 Architect kickoff

Plan an instructor setup screen before Quarter 1 for selecting simulation complexity and the number of quarters. The owner identified both settings as priorities after reviewing the Sprint 017 offline simulator. Today the pilot and offline replay start at Quarter 1 with a Professional six-quarter session.

## Scope to resolve in discovery

- Recommend the smallest useful set of selectable complexity levels and supported quarter counts. Keep Professional and six quarters as the compatibility baseline. The original intake names Foundational, Professional and Executive. Discover which levels this sprint should support and specify observable gameplay differences before offering them. Separate complexity from difficulty and starting conditions where the existing domain treats them separately.
- Define when and where the instructor sets up a new session, how teams join, when settings lock, and what existing sessions see when reopened. Keep setup authority with the instructor or operator under the existing pilot access model.
- Trace the selected length through quarter progression, next-issue selection, training and investment timing, published charts, standings, Final Debrief and the offline demo. Define terminal-quarter behavior and instructions for pacing a shorter session. Show the agreed setup flow in the credential-free offline demo using the current role-pane format.
- Preserve existing deployment and invitation boundaries. Treat configurable starting business conditions as an open question unless the owner adds them in discovery.

## Owner-approved application refinements

The owner approved bringing these refinements from the Sprint 017 offline simulator into the application. Use the current offline file as the visual and interaction reference.

- Give the seven participant trend cards navy backgrounds, white plots and text, and a distinct icon accent per measure. Keep the larger title, icon, official quarter result and baseline, with a shallower plot and visible quarter labels. Preserve exact values and sparse ticks.
- Give all seven ISO 9001 Learning Insights cards matching navy backgrounds, white text and the corresponding chart icon accents. Preserve clause mappings, observed values, teaching distinctions and the shared Final Debrief renderer.
- Alternate two light blue row backgrounds on participant numeric rows, including observed outcomes, submitted investment blocks, financial results and detailed results. Check text contrast and tracking across columns.
- Keep the Instructor Workbook hidden when Session Control opens. Show it only on explicit instructor navigation and hide it when returning to Session Control. Verify the session screen can be shared without exposing workbook content, and retain the existing server-side instructor access check.
- Verify the offline simulator still switches from Full view to Cedar on one selection. The multi-pane selector is specific to the offline simulator. The live app already opens in the authenticated role.

Check the approved styling and workbook behavior in the live app as well as the offline demo, at desktop and narrow widths. Recommend an order or staged acceptance if the setup work and application refinements need separate verification.

## References and verification

Read the [Sprint 017 briefing](ARCHITECT_BRIEFING.md), [open questions](QUESTIONS.md), [pilot architecture](../docs/ARCHITECTURE.md), [original intake in the Architect starter](../architect-chat-starter-prompt.md), [rehearsal guidance](../docs/FACILITATED_REHEARSAL.md) and [Sprint 017 offline simulator](../docs/demo/qualityedge-sprint-017-offline.html). Trace the current six-quarter dependencies in the simulation, pilot store, standings and browser view before choosing the approach.

Define acceptance for existing saved sessions and the default six-quarter path, one approved alternate length through final publication, the configured complexity's observable behavior, wrong-role and rejected settings, reload and replay, and instructor plus both teams at desktop and narrow widths. Check that the terminal quarter has no next issue and that delayed purchases do not imply a benefit inside the completed session. Keep local evidence and the live rehearsal decision distinct.

Prepare the plan and wait for the owner's explicit `go` before creating the Architect Pack or starting implementation.
