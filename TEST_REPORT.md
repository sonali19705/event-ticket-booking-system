# Test report — EventEase

## Final Verified Results

| Measure | Result |
|---|---:|
| Test suites | 4/4 passed |
| Total test cases | 62 |
| Passed tests | 62 |
| Failed tests | 0 |
| Statement coverage | 96.78% |
| Branch coverage | 90% |
| Function coverage | 98.46% |
| Line coverage | 99.10% |
| Execution time | 9.116 seconds |

## Additional RBAC Testing

Two additional test cases were introduced to
strengthen role-based access control:

- Admin cannot book tickets.
- Admin cannot access customer booking history.

Both tests passed successfully after implementing
customer-only authorization middleware.

The existing cancellation ownership tests also pass.

See [Latest RBAC coverage report](reports/13-rbac-coverage.txt),
[Previous coverage report](reports/12-final-coverage.txt),
[Build output](reports/10-frontend-build.txt), and
[Initial browser smoke output](reports/11-browser-smoke.txt).

## Cases by feature

| Suite | Coverage of behavior |
| --- | --- |
| Authentication (11) | valid registration, hashed password, JWT, duplicate email, invalid account fields, role escalation prevention, login and incorrect/missing credentials |
| Events (23) | protected access, admin authorization, valid creation, duplicate code, invalid event fields, upcoming order, past admin records, search by all fields, inclusive ranges, invalid ranges, update and deletion |
| Bookings (27) | protected access, multiple ticket booking, price snapshot, invalid count, excess count, sold out, past/missing/deleted event, simultaneous booking attempts, rollback on failed insert, admin-only additions, invalid added seats, owner's list, cancellation, ownership, past cancellation, soft-deletion history, concurrent cancellation |
| Persistence (1) | registered accounts, bookings, and changed inventory survive database close and reopen |

## TDD evidence

These are actual historical RED, GREEN and refactor outputs, generated at their corresponding phases; failures in RED reports are intentional.

- Authentication: [RED](reports/01-auth-red.txt), [GREEN](reports/02-auth-green.txt), [refactor](reports/03-auth-refactor.txt)
- Events: [RED](reports/04-events-red.txt), [GREEN](reports/05-events-green.txt), [refactor](reports/06-events-refactor.txt)
- Bookings: [RED](reports/07-bookings-red.txt), [GREEN](reports/08-bookings-green.txt), [refactor/coverage](reports/09-final-coverage.txt)

Initial auth RED fails because the app modules do not yet exist. Event and booking RED runs exercise the existing API and fail on the not-yet-implemented routes. The final suite adds persistence and concurrent cancellation regressions.

## Reproduce tests

```sh
npm ci
npm test
npm run coverage
npm run build
```

The coverage HTML report is produced at `server/coverage/index.html`. No environment credentials are needed for these tests.

## Browser smoke verification

Real headless Chromium against the production build and a separate, seeded local SQLite file. The test checks registration, dashboard, sold-out disabled button, combined filters, two-ticket price and availability, confirmed booking list, cancellation and inventory restoration, 390px responsive layout, admin sign-in, creation, editing, adding seats, deletion and uncaught JS errors. Ten real screenshots are included.

To rerun the optional browser check, ensure Python 3 and Playwright are installed (`python -m pip install playwright`, then `python -m playwright install chromium`), create a **separate fresh demo database** using the README seed steps, build and run the server, then supply admin credentials as environment variables. The script creates and cancels test bookings and creates/edits/removes a test event. It expects a fresh seed with six sample events, so do not run it against a database with real data. Example PowerShell:

```powershell
$env:ADMIN_EMAIL="admin@example.com"
$env:ADMIN_PASSWORD="your-local-seed-password"
python scripts/browser_smoke.py
```

Set `CHROMIUM_PATH` if using a manually installed binary and `EVENTEASE_BASE_URL` if the app is served from another URL. This smoke test is optional; Jest is the mandatory backend suite.
