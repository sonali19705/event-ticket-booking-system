# EventEase – Event Ticket Booking System

EventEase is a full-stack event ticket booking application developed for the Incubyte TDD assessment. Customers can discover upcoming events, search and filter listings, book tickets, view their bookings and cancel eligible bookings. Administrators can create, update and delete events and manage seat availability.

**Live Application:** [EventEase on Railway](https://event-ticket-booking-system-production-9c883d87.up.railway.app)

**GitHub Repository:** [Source Code](https://github.com/sonali19705/event-ticket-booking-system)

## Features

- Secure customer registration and login using JWT and bcrypt.
- Role-based access for administrators and customers.
- Event search and filtering by name, venue, category, date and price.
- Multiple-ticket booking with seat availability validation.
- Booking history and cancellation with automatic seat restoration.
- Admin event management and seat additions.
- Persistent SQLite database and automatic dashboard refresh every 10 seconds.
- Responsive user interface.

## Technology Stack

- **Frontend:** React, Vite, Tailwind CSS and CSS
- **Backend:** Node.js 24, Express.js
- **Database:** SQLite
- **Authentication:** JWT and bcryptjs
- **Testing:** Jest and Supertest
- **Deployment:** Railway

## Local Setup

### Prerequisites

Install Node.js 24.x, npm and Git.

### 1. Clone the repository

```bash
git clone https://github.com/sonali19705/event-ticket-booking-system.git
cd event-ticket-booking-system
```

### 2. Install dependencies and configure the environment

Run these commands from the project root:

```bash
npm ci
npm run setup
npm run seed
```

The setup command creates `server/.env` with a generated JWT secret and administrator password. The seed command initializes the SQLite database at `server/data/eventease.sqlite` and creates an administrator account and sample events.

### 3. Start the backend

Open a terminal in the project root:

```bash
npm run server
```

Backend: http://localhost:5000

### 4. Start the frontend

Open a second terminal in the project root:

```bash
npm run client
```

Frontend: http://localhost:5173

### 5. Login

- **Customer:** Register a new account from the registration page.
- **Administrator:** Use `admin@example.com` and the `ADMIN_PASSWORD` generated in `server/.env`, unless customized.

Create events with a future date and time to make them visible on the Discover dashboard. Keep credentials and the `.env` file private.

### Production build

```bash
npm run build
npm start
```

The production frontend and backend are served together at http://localhost:5000. The deployed Railway application uses a separate persistent SQLite database.

## Application Screenshots

### Login

![Login](screenshots/01-login.png)

### Registration

![Registration](screenshots/02-register.png)

### Customer Dashboard

![Upcoming events](screenshots/03-event-dashboard.png)

### Search and Filters

![Search and filters](screenshots/04-search-filter.png)

### Ticket Booking

![Book tickets](screenshots/05-book-ticket.png)

### My Bookings

![My bookings](screenshots/06-my-bookings.png)

### Booking Cancellation

![Cancellation](screenshots/07-cancelled-booking.png)

### Admin Dashboard

![Manage events](screenshots/09-admin-dashboard.png)

### Create Event

![Create event](screenshots/10-admin-create-event.png)

[View responsive mobile screenshot](screenshots/08-mobile-dashboard.png)

## Testing and TDD

The project follows the Red–Green–Refactor approach. Tests cover authentication, event management, booking, cancellation, role-based authorization and database persistence.

Run the tests from the project root:

```bash
npm test
npm run coverage
```

### Latest Test Results

| Metric | Result |
| --- | --- |
| Test suites passed | 4/4 |
| Tests passed | 62/62 |
| Tests failed | 0 |
| Statement coverage | 96.78% |
| Branch coverage | 90.00% |
| Function coverage | 98.46% |
| Line coverage | 99.10% |

See [TEST_REPORT.md](TEST_REPORT.md) for the detailed test report and [reports/](reports/) for historical TDD evidence.

## My AI Usage

### AI Tool Used

ChatGPT (OpenAI).

### How I Used AI

I used ChatGPT to help understand the assessment requirements, plan the architecture and database schema, and generate substantial portions of the initial application, including backend APIs, React components, automated tests and documentation. I also used it to troubleshoot authorization, dashboard refresh, date filtering and Railway deployment.

I ran the application locally, tested its workflows, identified issues and worked through improvements with ChatGPT. The final backend test suite passed all 62 tests.

### Reflection

AI accelerated development and helped me understand test-driven development, role-based access control, database transactions and deployment. Reviewing and testing generated code helped me identify incorrect behavior and verify the implementation. I am responsible for understanding and explaining the submitted code.

The [prompts/](prompts/) directory is designated for the original AI conversation history required by the assessment.