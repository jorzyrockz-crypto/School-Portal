# SchoolDesk · DepEd School Management

Responsive school-portal prototype for Philippine public schools. The public school site and the staff portal run locally; no Firebase project is configured or deployed by default.

## Local development

```sh
npm install
npm run dev
```

Open `/` for the public website and `/admin` for the staff login. With Firebase variables unset, `/admin` offers the Demo Mode role selector and records persist in browser local storage. Run `npm test`, `npx tsc --noEmit`, and `npm run build` for the local verification gates.

## Data model and repository

`src/domain/models.ts` defines the shared Demo/Firebase interfaces and pure domain helpers. `src/services/dataService.ts` is the typed mode switch; Firebase code is loaded lazily through `src/services/firebaseAdapter.ts`. Legacy Demo Mode records are migrated on load to add stable personnel, section, learner and inquiry IDs, preserving existing stored records.

Firebase Mode stores normalized core records at:

- `schools/{schoolId}` — school profile, branding and school year.
- `schools/{schoolId}/personnel/{staffId}` — staff UID, role metadata, section assignment IDs and ancillary roles.
- `schools/{schoolId}/sections/{sectionId}` — grade, section, year, adviser and active/archive state.
- `schools/{schoolId}/learners/{learnerId}` — learner record with authoritative `sectionId`.
- `schools/{schoolId}/attendance/{schoolYear}_{sectionId}_{date}` — per-section daily status map.
- `schools/{schoolId}/inquiries/{inquiryId}` — create-only public submissions, then staff-managed status.
- `schools/{schoolId}/parentLinks/{parentUid}` — trusted parent-to-learner mapping; rules prevent clients from editing it.

Finance, public calendar, and governance records use school-scoped subcollections as well. Demo mode keeps the same relational IDs and legacy migration behavior in one browser-local store; it is simulated and is not shared or authenticated.

## Personnel, sections, roster and inbox

School heads can create, edit and deactivate personnel records; create, edit and archive sections; select a real staff adviser; review/filter enrollment and feedback inquiries; and convert an enrollment inquiry into a prefilled learner form. Conversion still requires a valid 12-digit LRN and an active section. SF1 import previews workbook rows, rejects invalid/duplicate LRNs, requires selecting an authoritative section, and binds the imported records to its `sectionId`. Attendance remains section-aware and the existing SF2-style view is still only a draft, not an official DepEd form.

The public website and public enrollment/feedback forms remain accessible without staff login. Firebase inquiry documents are publicly create-only; only authorized school staff can read and update their status.

## Firebase setup (no project connected here)

1. Create a Firebase project and web app. Copy `.env.example` to `.env.local`; set `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_APP_ID`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, and the school’s `VITE_SCHOOL_ID`. Restart Vite after changing environment variables. These are browser configuration values, **not secrets**; never add Admin SDK credentials to Vite.
2. Enable Email/Password in Firebase Authentication and create Firestore and Storage.
3. Use a trusted Admin SDK script or Cloud Function to assign Firebase custom claims: `{schoolId, role, sectionIds}`. Roles are `school_head`, `finance_ao`, `teacher`, and `parent_client`. A teacher’s `sectionIds` must contain the authoritative section document IDs. Also provision staff UID links and parent `parentLinks` using trusted code. The client cannot grant itself claims or parent links.
4. Deploy and review `firestore.rules` and `storage.rules`. Create a school-head account and configure the school profile before inviting users. Verify role and section claims, parent links, inquiry review, logo upload and offline behavior in the emulator and project.
5. Before real student data is used, complete school privacy review, data-retention/backup planning, incident response, and a production security review. Firebase browser keys do not replace server-side identity provisioning or operational security.

## Test suite and Emulator

Unit tests run with:

```sh
npm test
```

Emulator-backed rules tests are in `tests/firestore.rules.test.ts`. Install Java (JDK 21 recommended), then run:

```sh
npx firebase-tools emulators:exec --only firestore --project demo-schooldesk "vitest run tests/firestore.rules.test.ts"
```

The same command is available as `npm run test:rules` if Firebase CLI is installed locally. Rules tests are skipped by ordinary `npm test` when `FIRESTORE_EMULATOR_HOST` is absent. The Firebase CLI runs through `npx` in this environment, but Java is unavailable, so Emulator tests cannot start; unit tests run, but rules still require Emulator verification.

## Milestones 3–5 preview implementation status

The Academics workspace supports per-section subject lists (configured on the Section record, with clearly disclosed draft defaults when none are set), per-subject editable WW/PT/QA weight overrides (sum-checked and school-head controlled in Firebase Mode), quarterly scoring that leaves unentered components blank rather than converting them to a failing grade, school-year-filtered gradebook with CSV/XLSX exports, annual card calculations, Card Release summaries with print/CSV/XLSX/Messenger-copy output, and honors decisions that require all learning areas to pass and use whole-number average thresholds from DepEd Order No. 36, s. 2016 ([official order](https://www.deped.gov.ph/wp-content/uploads/2016/06/DO_s2016_036.pdf)); official form and current-policy validation remains outstanding; Document Studio, Planning, and Finance are lazy-loaded too; the public CSM survey is available at `/csm`, and the staff consolidation view is available from the CSM workspace. Governance now includes editable QBED snapshot fields with source/as-of metadata, structured priority-tagged SWOT items, and a 2026–2028 SIP proposal tracker with objectives, expected outcomes, success indicators, responsible teams, lifecycle status, three-year totals, and active contribution-fund source choices. SIP CSV/XLSX exports include these planning fields. Finance now has MOOE, funds/project sources, member obligations, member claims/account timeline, QR/receipt handling, read-only transparency, account statements, and custodian handover print snapshots in Demo Mode. SIP budget commitments reduce the funds’ selectable available balance so new proposals cannot exceed the remaining contribution-fund availability. New utility logic and a small unit suite cover grade calculations, finance arithmetic, CSM rating totals, and document metadata/print-page helpers. New normalized Firestore matchers and Storage upload matchers are present; document/finance records have initial adapter collection wiring.

This is **not a complete implementation of the Milestones 3–5 brief**. Finance claim approval now uses a Firestore transaction to atomically update a fund/obligation balance, mark the claim approved, and post one ledger record; Demo Mode mirrors this in local state. Custodian QR uploads support size/type validation and Demo data URLs or Firebase Storage. However member-initiated own-claim submission, optional image receipt upload (Storage in Firebase Mode, compressed local data URL in Demo Mode), and a read-only member My Account view with privacy-filtered claim/transaction queries are now available; verified member identity/provisioning, receipt validation/review workflow, robust project allocation/reservation, and trusted server-side claim verification are still missing, and the full SIP/QBED planning and CSM service catalog still require review against the currently approved Citizen's Charter. The CSM catalog is seeded with five Internal and nineteen External starter entries and is editable by school heads in the workspace; this starter list is not a verified official catalog. Public survey skip logic now marks CC2/CC3 not applicable when CC1 is No and marks CC3 not applicable when CC2 is No; the admin rollup reports CC skip-logic validity alongside SQD rating totals. The report card and narrative layouts are clearly marked drafts; official SF9/SF10 validation and print-view QA remain outstanding. Narrative reports support up to six compressed photo uploads with editable per-photo captions; Firebase uploads are stored in school Documents paths with staff-scoped Storage rules. Saved Document Studio drafts can be reopened or explicitly removed; Firestore deletion is authorized by the existing owner/head rule. CSV and XLSX exports are available for grade sheets, CSM consolidation, MOOE liquidation, and the three-year SIP plan. Emulator rules tests and browser breakpoint checks have not been run here. A local attempt to execute the Firestore Emulator was blocked because Java is not installed in the environment. Finance member assessments now reject duplicate member/month records; disbursement and claim approval checks enforce member/obligation matching, remaining assessed balance, and cash-available constraints. Firestore claim-create rules now require a real fund or an obligation owned by the signed-in member; the rules test suite includes a cross-member claim denial case. Statements now show obligation due as a liability (collections reduce the member balance) and no longer mix obligation disbursements into that member balance. Saved drafts can be removed from Document Studio; member finance claims are now submitted only from the member view, the reviewer sees receipt links and provides a required reason when rejecting a claim, and Firestore rules reject claims against another member's obligation. Latest local verification: `npx tsc --noEmit`, `npm test` (15 passed; 7 Emulator tests skipped), `npm run build`, and `git diff --check` passed. Treat all new workflows as preview/demo functionality until emulator, responsive/print QA, and security review are completed.

## Security status

The rules now target normalized learner, section, personnel, daily-attendance, inquiry and parent-link collections. Teachers are constrained by `sectionIds` custom claims for learner, section, grade and attendance reads/writes; parents can read only linked learner IDs. Public inquiry create is schema/size restricted and has no public read/update/delete. Finance writes are scoped to finance documents; school-head has school-scoped management access.

**Do not treat a successful build or local unit tests as production approval.** The Emulator suite was not available here, and the rules have not been compiled or run against Firebase. Before live cutover, test every role/query and Storage path in the Emulator, implement a trusted claims/parent-link provisioning workflow, verify the public inquiry schema against deployed forms, and review the full data model and school privacy requirements. Demo role switching is never an authorization boundary.
