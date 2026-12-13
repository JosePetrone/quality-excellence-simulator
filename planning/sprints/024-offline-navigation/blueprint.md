# Sprint 024 blueprint

Derive a new self-contained 024 generator and replay from 023. Limit frame adaptations to offline use. Toggle the whole action strip in focusView. Suppress redundant instructor navigation including compact controls. Provide direct Session Control focus and scroll independent of hidden links. Track debrief navigation and reset stale return state on step, role and destination changes. Keep workbook cleanup and result jumps. Move the original team button into sticky navigation outside session-links. Account for both outer and inner scroll offsets and compact heights.

## Flight evidence

Local flight at 0883434 with unrelated untracked playthrough. Only presentation changes. No data trace needed because recordings, permissions and simulation are unchanged. Source of truth is scripts/generate-sprint-023-demo.mjs (frame adapter, focusView, draw, syncReturn) and embedded src/pilot.html, pilot.css and pilot-view.js. Return currently depends on an open workbook and simulated link click. At step 26 debrief must return with the workbook closed. At step 10 a single closed Cedar purchase must produce Expand while Maple remains independent. Check actual short viewport overlap and focus in Chrome. Human assistive technology evidence remains open.
