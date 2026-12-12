# Pilot API and operation

## Local operation

Use Node 26.13.1. Provision one database in a private directory outside the repository. Use an absolute path whose parent already exists. The init command creates a new file and prints the instructor credential and one credential for each team. Share each through a private channel.

```text
node scripts/serve-pilot.mjs init <absolute-db> Cedar Maple
node scripts/serve-pilot.mjs serve <absolute-db>
node scripts/serve-pilot.mjs rotate-instructor <absolute-db>
```

The `init` command provisions the original `professional-pilot-v1` ruleset. To start a new local session with targeted training and instructor-selected issues, run `node scripts/serve-pilot.mjs init-targeted <absolute-db> Cedar Maple` to provision `professional-pilot-v2`. Both versions use the same `serve` and credential commands. Existing database files retain their original ruleset.

Open the printed loopback URL. The default port is 4175 and `PORT` can override it. Use three independent browser contexts and enter the corresponding credential in each. The browser keeps the credential in session storage for refresh. The instructor can rotate either team credential in the instructor view. Credential rotation invalidates the previous credential and preserves session state. Credentials expire 24 hours after issuance.

For access from separate computers, provide private HTTPS forwarding to the loopback service. Preserve the external Host header for the same-origin check. Keep the database and backups in an operator-controlled directory, set retention before invitations and keep request credentials and decisions out of forwarding logs. Separate-computer access remains a rehearsal gate.

## Routes

Send `Authorization: Bearer <credential>`. POST routes accept same-origin JSON with a 4096-byte request limit. Poll `GET /api/session` for the current role-scoped snapshot. Responses use `Cache-Control: no-store`.

| Method and path | Role | Body |
| --- | --- | --- |
| GET /api/session | Either | — |
| GET /api/workbook | Instructor | — |
| POST /api/submit | Team | `quarter` and a version-specific `decision` |
| POST /api/resolve | Instructor | `quarter` |
| POST /api/publish | Instructor | `quarter` and, in v2 Q1–Q5, `nextIssue` |
| POST /api/rotate-team | Instructor | `teamId` of `a` or `b` |

Absent, invalid or expired access returns 401. A valid credential with the wrong role returns 403. Invalid command data returns 400. A stale quarter, invalid phase or conflicting duplicate returns 409. Resolved details are visible to the instructor until publication. The shared published projection contains the quarter and two alias/QES pairs.

The workbook endpoint returns coaching prompts, hints, timing and synthetic worked examples in either ruleset and at any session phase. The workbook payload is separate from the session snapshot and is served with no-store headers.

### Versioned decisions and issues

The v1 decision contains the five whole-block counts `training`, `process`, `complaints`, `technology` and `risk`. A v2 decision includes those counts and these fields.

| Field | V2 value |
| --- | --- |
| `trainingFocus` | `standard-work`, `error-prevention`, `tools-workflow` or `cross-training`. Use `null` at zero training blocks. Cross-training allows at most two blocks. |
| `trainingDirection` | `a-to-b` or `b-to-a` for a cross-training purchase. Use `null` for other focuses and zero training blocks. |
| `transferShifts` | Whole shifts up to the available matching coverage and receiving cell shortage. Use zero when there is no eligible transfer. Eligibility comes from the preceding quarter’s training. |

V2 opens Q1 with `{"kind":"opening-disruption"}`. After resolving Q1–Q5, the instructor supplies `nextIssue` with `kind` equal to `normal`, `demand-surge`, or `quality-problem`, or with `kind` equal to `staffing-shortage` and `cell` equal to `a` or `b`. The same successful command releases results and locks the issue as the next quarter opens. Both teams receive the same locked issue, with their own coverage and decisions scoped to their respective snapshots. V1 publication and v2 Q6 publication take only `quarter`.

## Final standings

Following Q6 publication, each authenticated snapshot adds `finalStandings` with `outcome` and `teams`. The outcome is `single-winner`, `shared-winners`, or `no-winner`. Each team row contains only `alias`, `qes` (the two-decimal final mean), `eligible`, and `rank` (a number for eligible teams and `null` otherwise). Rank 1 identifies the winner or joint winners. The field is absent during decisions and while Q6 awaits publication. Existing role-specific result fields retain their previous visibility.

Before separate-computer access, confirm an owner-controlled HTTPS endpoint restricts access to the three invited computers and preserves the external Host header for same-origin validation. Keep the Node service bound to loopback. Record the approved forwarding limits and how the operator will detect connectivity or forwarding errors. Monitoring can record service health and status counts. Exclude credentials, authorization headers, request bodies and team decisions from logs. See [rehearsal procedure](VALIDATION.md).
