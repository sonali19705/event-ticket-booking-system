# EventEase — Event Ticket Booking System

EventEase is a full-stack, responsive event ticket booking system developed for the **Incubyte TDD Kata: Event Ticket Booking System**. It enables customers to discover upcoming events, search and filter listings, book multiple tickets, and manage or cancel their own bookings. Administrators manage events and seat availability through a dedicated dashboard.

The application follows a REST API architecture, uses a persistent SQLite database, and implements JWT authentication, role-based access control (RBAC), transactional inventory management, and test-driven development.

> **Demo scope:** Booking totals are calculated and recorded, but no external payment gateway or real-money transaction is involved. Seeded events are fictional demonstration data.

## Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Local Setup](#local-setup)
- [Architecture and Database](#architecture-and-database)
- [REST API](#rest-api)
- [Project Structure](#project-structure)
- [Testing and TDD](#testing-and-tdd)
- [Application Screenshots](#application-screenshots)
- [My AI Usage](#my-ai-usage)
- [Git History and Submission](#git-history-and-submission)

## Features

### Customer

- Register and log in securely.
- Discover upcoming events with event details, ticket prices and available seats.
- Search by event name and filter by venue, category, date range and price range.
- Select and book multiple tickets for an event.
- View personal booking history and booking status.
- Cancel their own confirmed bookings before the event starts.
- Receive clear validation messages for unavailable events, insufficient seats and invalid ticket quantities.

### Administrator

- Log in with an administrator account.
- Discover and filter upcoming events.
- View the dedicated **Manage Events** dashboard, including past events.
- Create, edit and remove events.
- Increase available seat inventory.
- Cannot book tickets, view customer booking history or cancel bookings.

### Role-Based Access Control

| Functionality | Customer | Administrator |
| --- | :---: | :---: |
| Discover upcoming events | Yes | Yes |
| Search and filter events | Yes | Yes |
| Book tickets | Yes | No |
| View own bookings | Yes | No |
| Cancel own bookings | Yes | No |
| Create, edit and delete events | No | Yes |
| Add seats | No | Yes |

Both the frontend and backend enforce the role restrictions. Customer-only navigation and booking buttons are hidden for administrators, while API middleware rejects unauthorized requests with HTTP 403. Public registration always creates a customer account.

### Business Rules

- **Unique event codes:** Duplicate event codes, including case-insensitive duplicates, are rejected.
- **Ticket quantity:** Only positive whole-number ticket counts are accepted, and the requested quantity cannot exceed available seats.
- **Upcoming events:** Events that have started cannot be booked. Sold-out events have disabled booking buttons for customers.
- **Booking totals:** The total is calculated from the ticket price at booking time and the selected ticket quantity. Later changes to event prices do not change existing totals.
- **Inventory consistency:** A successful booking reduces available seats. Cancellation restores the exact number of booked seats.
- **Cancellation:** Only the customer who owns a confirmed booking can cancel it, and only before the event begins. Repeated cancellation is rejected.
- **Persistent history:** Soft deletion removes an event from listings while preserving existing booking records.
- **Automatic refresh:** The Discover dashboard polls the events API every 10 seconds to refresh upcoming events and seat availability across sessions. This is periodic synchronization, not WebSocket-based real-time messaging.

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, HTML5 |
| Styling | CSS3, Tailwind CSS 4 |
| Backend | Node.js 24, Express 5 |
| Database | SQLite (Node.js built-in `node:sqlite`) |
| Authentication | JSON Web Tokens (JWT, HS256) and bcryptjs |
| API communication | Fetch API, JSON REST endpoints |
| Backend testing | Jest and Supertest |
| Browser smoke testing | Python Playwright and Chromium |
| Version control | Git and GitHub |
| Development approach | Test-Driven Development (Red–Green–Refactor) |

SQLite provides persistent relational storage without requiring a cloud database account or an additional database server, making local setup straightforward.

## Local Setup

### Prerequisites

- **Node.js 24.x** (required for the built-in SQLite driver).
- npm (included with Node.js).
- Git.
- A terminal and a modern web browser.
- Internet access for installing npm dependencies.

Verify the installed tools:

```bash
node -v
npm -v
git --version
```

### 1. Obtain the project

Clone the submitted public GitHub repository, or extract the provided project archive. Open the project root in VS Code or another editor. The root directory contains `package.json`, `client/` and `server/`.

For a GitHub submission, copy the repository's HTTPS clone URL from its **Code** menu:

```bash
git clone <repository-url>
cd <repository-directory>
```

If the project was received as a ZIP, simply open its extracted `eventease` folder instead.

### 2. Install dependencies

From the project root:

```bash
npm ci
```

The npm workspaces configuration installs both frontend and backend dependencies using the committed lockfile.

### 3. Configure the environment

```bash
npm run setup
```

This creates `server/.env` with a randomly generated JWT secret and administrator password. The command prints the credentials and does not overwrite an existing environment file.

To customize configuration, use the supplied [environment template](server/.env.example) and set the desired values in `server/.env` before seeding.

| Variable | Purpose |
| --- | --- |
| `PORT` | Backend port (default: `5000`) |
| `JWT_SECRET` | Random JWT signing secret, at least 32 characters |
| `DB_PATH` | SQLite file path relative to the server directory (default: `./data/eventease.sqlite`) |
| `CLIENT_ORIGIN` | Permitted frontend origin (default: `http://localhost:5173`) |
| `ADMIN_NAME` | Seed administrator name |
| `ADMIN_EMAIL` | Seed administrator email (default: `admin@example.com`) |
| `ADMIN_PASSWORD` | Private seed administrator password (minimum 8 characters) |

**Security:** Never commit `server/.env`, generated secrets, personal credentials, or local database files.

### 4. Initialize and seed the database

```bash
npm run seed
```

The seed command creates the file-backed database and adds an administrator account and six sample events. Event dates are generated relative to the seed execution date. The default database is stored at `server/data/eventease.sqlite`.

Seeding is idempotent: existing administrator accounts and event codes are not duplicated or reset.

### 5. Run the backend

Open terminal 1 in the project root:

```bash
npm run server
```

- Backend: [http://localhost:5000](http://localhost:5000)
- API base URL: `http://localhost:5000/api`
- Health check: [http://localhost:5000/health](http://localhost:5000/health)

Expected health-check response:

```json
{
  "status": "ok"
}
```

### 6. Run the frontend

Keep the backend running and open terminal 2 in the same project root:

```bash
npm run client
```

Open **[http://localhost:5173](http://localhost:5173)**.

Vite proxies requests to `/api` to the local Express backend. No extra frontend API configuration is needed when using the default ports.

### 7. Log in and explore

| Account | Credentials |
| --- | --- |
| Customer | Register using a new email and password from the registration page |
| Administrator | Default email: `admin@example.com`; password: the generated `ADMIN_PASSWORD` in `server/.env` |

**Customer workflow:** Register → Discover events → Select event → Choose ticket quantity → Confirm booking → My Bookings → Cancel booking if eligible.

**Administrator workflow:** Sign in → Manage Events → Create, update, delete an event or add seats → Discover upcoming events.

Create events using future dates to display them in Discover. The management list also includes past events. To verify automatic refresh across roles, keep a customer dashboard open and add a future event from a separate administrator session; the customer list refreshes within the normal polling interval.

### Production build and local preview

After installing dependencies, configuring the environment and seeding:

```bash
npm run build
npm start
```

Open [http://localhost:5000](http://localhost:5000). Express serves the compiled React application and the REST API on a single port.

### Troubleshooting

- If `node:sqlite` is unavailable, install Node.js 24.x. An experimental SQLite warning on supported versions does not by itself indicate a failure.
- If port 5000 or 5173 is already in use, stop the conflicting process or configure matching ports and proxy settings.
- If administrator login fails, check `server/.env`. Seeding does not reset an existing administrator password.
- If the frontend cannot connect, ensure that the backend is running.
- If a newly created event is not displayed in Discover, check its date/time and clear filters. Past events remain available in Manage Events.
- If deploying independently hosted frontend and backend services, configure `VITE_API_URL` with the API base URL (including `/api`) before building, and set the backend's `CLIENT_ORIGIN`.

## Architecture and Database

```text
React SPA
    |
    | HTTP REST requests + JWT Bearer token
    v
Express Routes
    |
    v
Authentication and Role Authorization Middleware
    |
    v
Authentication, Event and Booking Services
    |
    | Parameterized SQL and transactions
    v
Persistent SQLite Database
```

### Data Model

| Entity | Main fields |
| --- | --- |
| Users | id, name, email, hashed password, role |
| Events | id, eventCode, name, venue, category, dateTime, ticketPrice, seatsAvailable, deletedAt |
| Bookings | id, userId, eventId, tickets, totalPrice, bookingDate, status |

A user can have multiple bookings, and an event can have multiple bookings. Foreign keys preserve references between users, events and bookings.

### Design Decisions

- **Separation of responsibilities:** Express routes delegate business logic to services, while authentication and authorization are handled by reusable middleware.
- **Transactional inventory:** SQLite `BEGIN IMMEDIATE` acquires a write transaction before inventory validation. Seat updates and booking creation or cancellation commit together; failures roll back both changes. This prevents overbooking and duplicate cancellation.
- **Accurate monetary calculations:** Ticket prices and booking totals are stored as integer minor units (paisa) internally, avoiding floating-point rounding issues. The API returns rupee values.
- **Soft deletion:** Deleted events no longer appear in event listings, but historical booking records and valid cancellations are retained. Event codes remain unique.
- **Authentication and authorization:** Passwords are hashed using bcryptjs. JWTs identify users, and middleware checks current database roles. Customers cannot assign themselves administrator privileges.
- **Session handling:** The frontend stores the session in sessionStorage and clears it on sign-out or expired authentication.
- **Polling:** The dashboard periodically re-fetches the filtered event list without requiring a page reload, providing near-real-time updates across independent customer/admin sessions.
- **Local-first storage:** SQLite WAL mode and foreign-key constraints support reliable local persistence. A horizontally scaled production deployment would need an appropriate shared data architecture.

## REST API

Base URL: `http://localhost:5000/api`

All protected endpoints require an `Authorization: Bearer <JWT>` header.

| Method | Endpoint | Access | Success response |
| --- | --- | --- | --- |
| POST | `/auth/register` | Public | 201 — user and token |
| POST | `/auth/login` | Public | 200 — user and token |
| GET | `/events` | Customer or admin | 200 — upcoming events |
| GET | `/events/search` | Customer or admin | 200 — filtered upcoming events |
| POST | `/events` | Admin | 201 — created event |
| PUT | `/events/:id` | Admin | 200 — updated event |
| DELETE | `/events/:id` | Admin | 204 — event removed |
| POST | `/events/:id/add-seats` | Admin | 200 — updated event |
| POST | `/events/:id/book` | Customer | 201 — booking and updated event |
| GET | `/bookings/me` | Customer | 200 — own bookings |
| POST | `/bookings/:id/cancel` | Customer and booking owner | 200 — cancelled booking and updated event |
| GET | `/events/manage` | Admin | 200 — all non-deleted events, including past events (additional admin endpoint) |

### Example: Create an event

`POST /api/events` (administrator token required). Choose a valid future date for a bookable event:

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

### Example: Search and filter

```text
GET /api/events/search?name=tech&venue=Ahmedabad&category=Conference&startDate=2027-06-01&endDate=2027-06-30&minPrice=100&maxPrice=1000
```

Filters can be combined. Searches are case-insensitive. Date-only bounds use UTC calendar dates, including the complete end date. Event date-times are stored in UTC ISO-8601 format and displayed in the browser's local timezone.

### Example: Book tickets

`POST /api/events/:id/book` (customer token required).

```json
{
  "tickets": 2
}
```

### Example: Add seats

`POST /api/events/:id/add-seats` (administrator token required).

```json
{
  "seats": 50
}
```

### Error handling

API errors return a consistent JSON structure:

```json
{
  "message": "Not enough seats available."
}
```

| Status | Meaning |
| --- | --- |
| 400 | Invalid request input |
| 401 | Missing or invalid token, or incorrect credentials |
| 403 | Insufficient role permissions or forbidden booking access |
| 404 | Event or booking record not found |
| 409 | Business-rule conflict, such as duplicate code, insufficient seats or repeated cancellation |
| 500 | Unexpected server error |

## Project Structure

```text
eventease/
├── client/
│   ├── src/                  # React pages, UI components, API client and styles
│   │   ├── App.jsx
│   │   ├── Auth.jsx
│   │   ├── Events.jsx
│   │   ├── Bookings.jsx
│   │   ├── Admin.jsx
│   │   └── Actions.jsx
│   ├── index.html
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── routes/           # Express REST endpoints
│   │   ├── middleware/       # JWT and role authorization
│   │   ├── services/         # Business rules
│   │   ├── app.js
│   │   ├── database.js
│   │   ├── server.js
│   │   ├── validation.js
│   │   └── seed.js
│   ├── tests/                # Jest and Supertest suites
│   └── .env.example
├── scripts/                  # Environment setup and browser smoke test
├── screenshots/              # Application screenshots
├── reports/                  # Test runs and TDD evidence
├── prompts/                  # Original AI conversation records
├── .gitignore
├── package.json
├── package-lock.json
├── TEST_REPORT.md
└── README.md
```

## Testing and TDD

### Run the tests

From the project root:

```bash
npm test
npm run coverage
npm run build
```

Jest and Supertest exercise the backend APIs using isolated, temporary file-backed SQLite databases. No local demo credentials are required for the test suite.

### Latest Test Results

The following results were obtained from the local `npm run coverage` execution on 12 December 2026, after introducing customer-only authorization.

| Measure | Result |
| --- | ---: |
| Test suites passed | 4/4 |
| Total tests | 62 |
| Passed tests | 62 |
| Failed tests | 0 |
| Statement coverage | 96.78% |
| Branch coverage | 90.00% |
| Function coverage | 98.46% |
| Line coverage | 99.10% |
| Execution time | 9.116 seconds |

```text
PASS tests/bookings.test.js
PASS tests/events.test.js
PASS tests/auth.test.js
PASS tests/persistence.test.js

Test Suites: 4 passed, 4 total
Tests:       62 passed, 62 total
Snapshots:   0 total
```

### Test Coverage by Feature

| Suite | Tests | Main scenarios |
| --- | ---: | --- |
| Authentication | 11 | Registration, duplicate email, invalid input, login, password hashing, token generation and privilege escalation prevention |
| Event management | 23 | Admin authorization, CRUD, unique event codes, validation, upcoming events, combined search and filter ranges |
| Booking and inventory | 27 | Ticket quantity, capacity, sold-out and past events, price snapshots, concurrency, rollback, seat additions and cancellation; customer-only access and admin denial |
| Persistence | 1 | Accounts, bookings and inventory survive database reopening |
| **Total** | **62** | **All passing** |

For the detailed report, see [TEST_REPORT.md](TEST_REPORT.md). Jest also generates an HTML coverage dashboard at `server/coverage/index.html` each time coverage runs.

### Red–Green–Refactor Workflow

Development follows TDD:

1. **RED:** Write a test describing the expected behavior and run it before implementation.
2. **GREEN:** Implement the minimum functionality required for the tests to pass.
3. **REFACTOR:** Improve structure, readability and maintainability while keeping the tests passing.

The initial development history includes separate test, implementation and refactor commits for authentication, event management and booking logic. Additional authorization tests and subsequent role separation are recorded in later development history.

Original historical outputs are preserved in [reports/](reports/), including:

- [Authentication RED](reports/01-auth-red.txt), [GREEN](reports/02-auth-green.txt) and [refactor](reports/03-auth-refactor.txt)
- [Event RED](reports/04-events-red.txt), [GREEN](reports/05-events-green.txt) and [refactor](reports/06-events-refactor.txt)
- [Booking RED](reports/07-bookings-red.txt), [GREEN](reports/08-bookings-green.txt) and [refactor/coverage](reports/09-final-coverage.txt)
- [Initial browser smoke verification](reports/11-browser-smoke.txt) and [original 60-test coverage](reports/12-final-coverage.txt)

The historical RED outputs intentionally contain failures; the latest backend results are the 62-test results above.

### Browser Verification

The original browser smoke script, `scripts/browser_smoke.py`, exercised registration, event discovery, combined filtering, booking, cancellation, seat restoration, responsive layout, administrator login and event management against the running application. The initial recorded browser output predates the later RBAC and polling updates. The latest role-based behavior should also be checked manually using separate customer and administrator sessions.

## Application Screenshots

The following images are captured from the running application using demo data. Screenshots are stored in the [screenshots/](screenshots/) directory.

### 1. Login

![EventEase login page](screenshots/01-login.png)

### 2. Registration

![Customer registration page](screenshots/02-register.png)

### 3. Customer Dashboard

![Upcoming events dashboard](screenshots/03-event-dashboard.png)

### 4. Search and Filters

![Search and filtering interface](screenshots/04-search-filter.png)

### 5. Ticket Booking

![Ticket quantity and booking confirmation](screenshots/05-book-ticket.png)

### 6. My Bookings

![Customer booking history](screenshots/06-my-bookings.png)

### 7. Booking Cancellation

![Cancelled booking status](screenshots/07-cancelled-booking.png)

### 8. Administrator Dashboard

![Admin event management dashboard](screenshots/09-admin-dashboard.png)

### 9. Create Event

![Administrator create event form](screenshots/10-admin-create-event.png)

### 10. Responsive Mobile Layout

[View mobile dashboard screenshot](screenshots/08-mobile-dashboard.png)

## My AI Usage

### AI Tool Used

**ChatGPT (OpenAI)** was used as an AI development assistant throughout this assessment.

### How I Used AI

I used ChatGPT to help interpret the assessment requirements, choose the technology stack, design the architecture and database schema, and generate substantial portions of the initial implementation. This included backend services, REST APIs, authentication, booking transactions, React components, Tailwind styling, local setup scripts, automated tests and documentation.

I set up and ran the project locally, reviewed the workflows and requested improvements after examining the application. In particular, I identified that the administrator interface included customer booking features and worked through the changes with ChatGPT to separate the roles at both the frontend and backend levels.

Specific uses included:

- Breaking the assessment into manageable development stages.
- Generating initial positive, negative and business-rule test cases and using test-driven development to guide implementation.
- Designing SQLite transactions for seat inventory and booking consistency.
- Implementing JWT authentication, bcrypt password hashing and role checks.
- Improving customer-only booking authorization and role-specific navigation.
- Diagnosing a test-scope error in Jest and correcting the test placement.
- Troubleshooting cross-session event updates and introducing periodic API polling.
- Preparing setup documentation, reviewing coverage results and improving the README.

### Verification and Learning

I ran the application locally and executed the test suite and coverage commands. Following the authorization changes, the latest local coverage run passed all **62 tests** across four suites.

AI helped accelerate development and offered approaches to solving implementation issues, but I did not treat generated code as automatically correct. Testing and local review were necessary to identify mistakes, improve authorization and verify behavior. I am responsible for understanding the implemented logic, including role checks, database relationships, transactional booking and cancellation, API error handling, and the trade-offs of using polling rather than WebSockets.

### Transparency and Original AI History

AI-assisted commits use the co-author trailer:

```text
Co-authored-by: ChatGPT <AI@users.noreply.github.com>
```

The root [prompts/](prompts/) directory is reserved for the complete original AI conversation history required by the assessment. Every assessment-related session must be included exactly as exported or saved by the tool, or through the permitted public share links. Where export is unavailable, the complete conversation must be copied to a file named for the tool.

A prompt summary, reconstructed transcript or edited list of questions is not a substitute. Only credentials, personal information and local file paths may be redacted as allowed by the assessment.

## Git History and Submission

This project was created in a fresh repository specifically for the Event Ticket Booking System kata. Its initial commit is `8643ace` (12 December 2026), and the implementation was generated for this assessment rather than copied or adapted from an earlier Incubyte submission. The Git history preserves the actual development stages, including AI-assisted test, implementation and refactor commits.

Inspect the history:

```bash
git log --oneline --reverse
git log --format=full
```

### Submission options

**Option 1 — Public GitHub repository**

Submit the public repository URL containing the final source code, screenshots, test report, original AI chat records and Git history. Before submission:

```bash
git status
git remote -v
git push
```

If configuring a new repository for the first time, create an empty public GitHub repository and run:

```bash
git remote add origin <public-repository-url>
git push -u origin main
```

Confirm the repository is publicly accessible and that the complete Git history is present.

**Option 2 — Git bundle**

If the repository is to remain private, commit all final changes first, then generate and verify a Git bundle from the project root (replace the filename with the candidate's full name):

```bash
git status
git bundle create Your-Full-Name.bundle --all
git bundle verify Your-Full-Name.bundle
```

Upload the verified bundle through the assessment's submission link. Uncommitted files are not included in a Git bundle.

### Deployment

The project is configured to run locally in development and as a production build. A public deployment is optional; no live deployment URL is claimed here.