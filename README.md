# EventEase — Event Ticket Booking System

A full-stack, responsive event ticket booking SPA built for the **Incubyte TDD Kata: Event Ticket Booking System**. Customers can discover upcoming events, filter by event details, reserve tickets and view or cancel their own bookings. Administrators can manage event details, remove events and increase seat inventory.

> Local demonstration: bookings record a ticket purchase price, but there is **no external payment gateway or real-money transaction**. All seeded events are fictional sample records for evaluation.

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, HTML5, CSS3, Tailwind CSS 4, Vite |
| Backend | Node.js 24, Express 5 |
| Database | Persistent SQLite via Node's built-in `node:sqlite` |
| Authentication | bcryptjs password hashing, JWT (HS256) Bearer tokens |
| Tests | Jest, Supertest, isolated file-backed SQLite databases |
| Version control | Fresh Git repository with Red–Green–Refactor commits |

SQLite is intentionally used so that the application runs without an Atlas account, cloud credentials or a separate database server. It meets the assessment's persistent database requirement.

## Prerequisites

- Node.js **24.x** (required for the built-in SQLite driver); npm is included.
- Git.
- A terminal (Windows PowerShell, macOS Terminal, or Linux shell).
- Internet access for the initial dependency installation. No external service is required after installation.

Check your installation:

```sh
node -v
npm -v
git --version
```

## Local setup (Windows, macOS or Linux)

1. Extract the ZIP using **Extract All**, open the extracted `eventease` directory in VS Code, and open its integrated terminal. It should contain `package.json`, `server` and `client`.
2. Install all frontend and backend dependencies at the root:

   ```sh
   npm ci
   ```

3. Generate the private local configuration and random admin password:

   ```sh
   npm run setup
   ```

   The script creates `server/.env` and prints the admin email and password. Keep them private. It does not overwrite an existing file. The default admin email is `admin@example.com`. To choose your own admin login, edit `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `server/.env` **before** seeding. Use at least eight characters. Do not commit this file. The template `server/.env.example` documents all settings.

4. Initialize the on-disk database and seed an administrator plus six demo events:

   ```sh
   npm run seed
   ```

   This is idempotent: existing admin accounts and event codes are not duplicated or reset. Demo dates are relative to when you seed. The database is created automatically at `server/data/eventease.sqlite`.

5. Start the backend in terminal 1:

   ```sh
   npm run server
   ```

   API: http://localhost:5000/api  
   Health check: http://localhost:5000/health

6. Open a second terminal in the **same root directory**, then start React:

   ```sh
   npm run client
   ```

   Open **http://localhost:5173** in a browser. Vite proxies `/api` to the backend, so no additional API URL configuration is needed with the defaults.

7. Test both roles:
   - Customer: select **Create an account**, register using your name and a new email/password, search for an event, choose a ticket count, confirm the booking, then open **My Bookings** and cancel it.
   - Administrator: sign out, sign in with the generated admin credentials from `server/.env`, then open **Manage Events**. Create, edit, add seats or remove an event. Registration always creates a regular customer; clients cannot self-assign administrator access.

### Alternative: one-port production preview

After steps 1–4:

```sh
npm run build
npm start
```

Open http://localhost:5000. Express serves the built React app and API together; you do not need the Vite server.

### Environment configuration

| Variable | Description |
| --- | --- |
| PORT | Backend port (default 5000) |
| JWT_SECRET | Random secret, at least 32 characters |
| DB_PATH | SQLite database path relative to server (default `./data/eventease.sqlite`) |
| CLIENT_ORIGIN | Frontend origin permitted for direct cross-origin requests |
| ADMIN_NAME | Seed administrator's display name |
| ADMIN_EMAIL | Seed administrator email |
| ADMIN_PASSWORD | Seed administrator password (private) |

If changing the backend port for split development, also change the proxy target in `client/vite.config.js`. For independently hosted frontends, set `VITE_API_URL` to the API base URL (including `/api`) before building and configure `CLIENT_ORIGIN`. No deployment is claimed in this package.

**Troubleshooting:** If the SQLite module is missing, use Node.js 24.x rather than older Node versions. If port 5000 or 5173 is occupied, stop the existing process or configure matching ports. If login fails, verify the seeded admin email/password; seed does not reset an existing password. If Vite cannot reach the API, ensure terminal 1 is running.

## Features and assessment traceability

| PDF requirement | Implementation |
| --- | --- |
| Registration + login, token-based protection | Auth routes, bcrypt, JWT middleware, customer/admin authorization |
| Persistent database | Three relational SQLite tables, foreign keys, unique codes |
| Admin create/update/delete | Protected event endpoints and Manage Events UI |
| Upcoming events | API orders future nondeleted events by date |
| Search/filter | Event name, venue, category, dates and prices; filters can be combined |
| Unique event code | Trimmed, case-insensitive unique code; duplicates return HTTP 409 |
| Multiple tickets | Positive integer count, availability validation, confirmed booking records |
| Seat count consistency | SQLite transactions protect seat decrement, insert, cancellation and restoration |
| Prevent past booking | Server rejects events at or before the current instant; UI disables unavailable booking |
| Price snapshot | Integer minor-unit price calculation at booking time; later price changes leave historical totals unchanged |
| Own bookings | Authenticated owner's listing only |
| Cancellation | Owner only, before event starts, one cancellation per booking |
| Admin add seats | Positive whole-number addition; ordinary users denied |
| Responsive SPA | Login/register, discovery, filters, ticket modal, customer history, admin forms |
| TDD | Test-first commits, actual failed and passing reports, coverage, refactors |
| Git and AI coauthorship | Fresh repository, descriptive commits, ChatGPT trailers |
| Documentation and screenshots | README, test reports, screenshots from actual browser |
| AI chat history | **Original chat export must be added by the candidate before submission** |

## API reference

Base URL: `http://localhost:5000/api`. Protected routes require `Authorization: Bearer <JWT>`.

| Method | Endpoint | Access | Request / success |
| --- | --- | --- | --- |
| POST | /auth/register | Public | name, email, password → 201, user and token |
| POST | /auth/login | Public | email, password → 200, user and token |
| POST | /events | Admin | event fields → 201, event |
| GET | /events | Signed-in | upcoming events → 200 array |
| GET | /events/search | Signed-in | optional search query → 200 array |
| PUT | /events/:id | Admin | changed event fields → 200, updated event |
| DELETE | /events/:id | Admin | 204 |
| POST | /events/:id/book | Signed-in | `{"tickets":2}` → 201, booking and updated event |
| POST | /events/:id/add-seats | Admin | `{"seats":50}` → 200, event |
| GET | /bookings/me | Signed-in | own bookings → 200 array |
| POST | /bookings/:id/cancel | Booking owner | 200, cancelled booking and updated event |
| GET | /events/manage | Admin (additional UI endpoint) | all nondeleted events, including past → 200 array |

Example event (choose a future date when sending):

```json
{
  "eventCode": "EE-107",
  "name": "Tech Meetup",
  "venue": "Ahmedabad",
  "category": "Conference",
  "dateTime": "2027-06-15T12:30:00.000Z",
  "ticketPrice": 299.99,
  "seatsAvailable": 30
}
```

Example searching: `GET /api/events/search?name=tech&venue=Ahmedabad&category=Conference&startDate=2027-06-01&endDate=2027-06-30&minPrice=100&maxPrice=1000`. Search is case-insensitive and combines supplied fields. Date-only filter bounds use UTC calendar dates and include the entire end date. The UI displays event times in the browser's local timezone. All full date-time values are stored as UTC ISO-8601 strings.

Errors use a consistent JSON shape, e.g. `{"message":"Not enough seats available."}`. Typical status codes: 400 invalid input, 401 no/invalid token or wrong credentials, 403 forbidden, 404 missing record, 409 business-rule conflict, 500 unexpected failure.

## Architecture

```text
React SPA (client/src)
  | fetch + JWT Bearer
Express REST routes (server/src/routes)
  | authentication / role middleware
Services (authService, eventService, bookingService)
  | parameterized SQL / transactions
SQLite file (users, events, bookings)
```

### Data model

- **users**: id, name, unique email, bcrypt password hash, role.
- **events**: id, unique eventCode, name, venue, category, dateTime, ticketPrice (integer minor units internally), seatsAvailable, deletedAt.
- **bookings**: id, userId (FK), eventId (FK), tickets, totalPrice (integer minor units internally), bookingDate, status.

### Design decisions

- `BEGIN IMMEDIATE` acquires a SQLite write transaction before checking inventory; successful updates and booking inserts commit together, and exceptions roll back. The same pattern prevents duplicate cancellation. File-backed SQLite with WAL and foreign keys is suitable for this local kata; a horizontally scaled production system would require an appropriate shared database.
- Price is stored internally in integer paisa for exact arithmetic; the API returns rupee amounts. No charge or payment processing is performed.
- Event deletion is soft deletion: the event disappears from upcoming and admin lists; history and valid cancellations are preserved. Event codes remain unique even after deletion.
- A user cannot register as an admin; the private seed command creates admin access. JWT claims use the user's ID, and authorization checks the current database role.
- The frontend uses sessionStorage for token storage and clears it on sign-out or expired authentication. For a production deployment, consider HTTPS, rate limiting, appropriate token storage/session design, and monitoring.
- The booking and seat count validation includes an upper bound of 1,000,000 per request or event creation; excessively large totals are rejected rather than risking unsafe integer arithmetic.

## Project structure

```text
eventease/
├── client/
│   ├── src/             # React pages, modal actions, API client, styles
│   ├── index.html
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── routes/      # API endpoints
│   │   ├── middleware/  # JWT and admin role checks
│   │   ├── services/    # Business rules
│   │   ├── database.js  # Schema and transactions
│   │   ├── app.js       # Express API factory
│   │   ├── server.js    # Process entry point
│   │   └── seed.js      # Local demo data
│   ├── tests/           # Jest and Supertest
│   └── .env.example
├── scripts/             # Local setup and optional browser smoke test
├── screenshots/         # Actual browser screenshots
├── reports/             # Red, green, refactor, coverage and browser output
├── prompts/             # Place original AI history here
├── package.json
├── package-lock.json
├── TEST_REPORT.md
└── README.md
```

## Testing and TDD

Run from the root folder:

```sh
npm test
npm run coverage
npm run build
```

The delivered suite has **60 passing tests in 4 suites**, including authentication, event management, bookings, cancellation, concurrent requests, rollback and persistence across database reopening. See [TEST_REPORT.md](TEST_REPORT.md), [final coverage output](reports/12-final-coverage.txt) and [browser smoke output](reports/11-browser-smoke.txt). Jest regenerates a detailed HTML report at `server/coverage/index.html`.

The Git history contains separate test-first RED commits, implementations (GREEN) and refactors. The reports preserve real test run outputs, including intended historical failures. To inspect:

```sh
git log --oneline --reverse
git log --format=full
```

The optional browser smoke test uses Python Playwright and an installed Chromium binary; see TEST_REPORT.md. It is not required for launching the app.

## Screenshots

All screenshots were captured from the actual running application with demo data.

### Login

![Login](screenshots/01-login.png)

### Registration

![Registration](screenshots/02-register.png)

### Customer dashboard

![Event dashboard](screenshots/03-event-dashboard.png)

### Search and filters

![Filter](screenshots/04-search-filter.png)

### Choose ticket quantity

![Booking](screenshots/05-book-ticket.png)

### My Bookings

![My Bookings](screenshots/06-my-bookings.png)

### Cancellation

![Cancelled booking](screenshots/07-cancelled-booking.png)

### Administrator dashboard

![Manage events](screenshots/09-admin-dashboard.png)

### Create event

![Create event](screenshots/10-admin-create-event.png)

[Mobile dashboard (390px viewport)](screenshots/08-mobile-dashboard.png)

## My AI Usage

**Transparency note:** The supplied code, tests, interface, test execution, screenshots and documentation were developed substantially by **ChatGPT** in response to the candidate's request to build this kata in the same development style as the previous assessment. This fresh repository contains original generated code, not copied or adapted code from earlier submissions. AI assistance is marked in the Git commit trailers.

Specific AI-assisted activities:
- Interpreting the PDF and mapping requirements to the API and SPA.
- Selecting a file-backed database and designing a three-table schema, role-based authentication, and the transactional inventory workflow.
- Generating the initial repository structure, then writing and executing failing tests before implementing authentication, event management and bookings.
- Implementing and refactoring the Express API, React/Tailwind SPA and local setup scripts.
- Debugging the browser environment, running customer and administrator workflows, reviewing screenshots and fixing lingering sign-out notification state.
- Writing the setup documentation, coverage report and submission checklist.

Workflow impact: AI accelerated boilerplate generation, test case design, feature implementation and debugging. Running the tests and browser workflow identified problems rather than assuming generated code was correct. The design uses explicit database transactions and backend validation rather than relying only on UI restrictions.

**Candidate action required:** Review the code, run it locally, make any changes you understand and can explain, and add your own honest first-person reflection about how you actually used and verified the AI output. Do not claim work that you did not perform. Export or copy each complete original AI chat session to `prompts/` exactly as the tool exports/saves it (or use the permitted share links). A summary or manually reconstructed prompt list is not sufficient.

## Submission checklist

1. Run the app, tests and build locally; review the results and understand the design choices.
2. Add all original, unedited AI chat histories to `prompts/` (only allowed redactions). The included placeholder is not a transcript.
3. Personalize the My AI Usage reflection honestly. Update screenshots only if you made changes.
4. Configure your Git author identity before new commits, since the delivered history records AI-assisted development:

   ```sh
   git config user.name "Your Name"
   git config user.email "your-email@example.com"
   git status
   git add README.md prompts/
   git commit -m "docs: add original AI history and personal reflection" -m "Co-authored-by: ChatGPT <AI@users.noreply.github.com>"
   ```

   If a commit has no AI assistance, the co-author trailer is not required. Do not rewrite the actual TDD history or backdate commits.

5. Create a new EMPTY public repository on GitHub (no README or .gitignore added in that remote). From this root:

   ```sh
   git remote add origin https://github.com/YOUR-USERNAME/YOUR-NEW-REPOSITORY.git
   git branch -M main
   git push -u origin main
   ```

   Submit the resulting public link. Alternatively, create the Git bundle only after all required files and transcripts are committed:

   ```sh
   git status
   git bundle create Your-Full-Name.bundle --all
   git bundle verify Your-Full-Name.bundle
   ```

   Upload the verified bundle through the assessment's submission link. A ZIP is only a delivery package, not one of the PDF's specified submission formats.

6. Optional: deploy if desired; not required. The package contains no actual deployment or external accounts.
