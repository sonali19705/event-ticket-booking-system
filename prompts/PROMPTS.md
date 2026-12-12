# AI-Assisted Development Prompts

## Project: EventEase – Event Ticket Booking System

## AI Tool: ChatGPT (OpenAI)

The following prompt descriptions document the areas
in which AI assistance was used during the development,
debugging, testing and documentation of the application.

## Prompt 1: Requirement Analysis

Analyze the Event Ticket Booking System assessment
requirements and identify the mandatory functionalities,
business rules, API endpoints, testing requirements
and submission deliverables.

## Prompt 2: Technology Stack and Project Development

Develop the initial full-stack Event Ticket Booking
System according to the assessment requirements using
React, Node.js, Express.js and a persistent database.

Include authentication, event management, ticket booking,
cancellation, automated tests and local setup instructions.

## Prompt 3: Database Design

Explain the database structure required for managing
users, events and bookings.

Use primary keys, foreign keys and database constraints
to maintain consistency and prevent duplicate event codes.

## Prompt 4: Authentication and Authorization

Implement JWT-based authentication for registration
and login, using secure password hashing.

Ensure that administrator-only endpoints are protected
using role-based authorization middleware.

## Prompt 5: Event Management

Implement event management functionality including:

- Creating events
- Updating event details
- Deleting events
- Viewing upcoming events
- Searching and filtering events
- Adding available seats

Validate event information and handle duplicate event codes.

## Prompt 6: Ticket Booking

Implement ticket booking with business rules that prevent
booking past events, invalid ticket quantities and booking
more tickets than the available seat inventory.

Ensure that booking creation and seat inventory updates
are executed within a database transaction.

## Prompt 7: Booking Cancellation

Implement booking cancellation functionality.

Ensure that only the booking owner can cancel their
confirmed booking before the event begins.

Restore the booked seats and prevent duplicate cancellation.

## Prompt 8: Test-Driven Development

Generate meaningful automated test cases for authentication,
event management, ticket booking and cancellation.

Follow the Red-Green-Refactor approach and use Jest
and Supertest to verify the backend APIs.

## Prompt 9: Local Setup

Provide step-by-step instructions to configure the
environment variables, initialize the database,
install dependencies and run the backend and frontend.

## Prompt 10: Customer and Administrator Separation

Why should administrators have access to customer
functionalities such as booking and cancelling tickets?

Separate customer and administrator responsibilities
in both the frontend and backend using role-based
access control.

## Prompt 11: Additional Authorization Tests

Add test cases to verify that administrators cannot:

- Book event tickets
- Access customer booking history
- Perform customer-specific cancellation operations

Ensure existing customer functionalities continue
to work correctly.

## Prompt 12: Debugging Jest Test Errors

The additional authorization test cases are failing
with ReferenceError because the test helpers and
variables are not defined.

Identify the cause of the error and explain how
to resolve the test scope issue.

## Prompt 13: Frontend Role-Based Navigation

Update the App.jsx component to display navigation
options based on the authenticated user's role.

Only customers should have access to My Bookings,
while administrators should have access to Manage Events.

Preserve existing functionality and improve code formatting.

## Prompt 14: Event Booking Interface

Update the Events.jsx component to conditionally
display booking buttons based on the user's role.

Customers should be able to book available events,
while administrators should only view event information.

Preserve the existing search and filtering functionality.

## Prompt 15: Event Dashboard Synchronization

New events created by an administrator are visible
in the management dashboard but are not immediately
displayed in other active sessions.

Implement periodic API polling to automatically update
upcoming events and available seat inventory.

## Prompt 16: Git and Version Control

Explain how to preserve the existing Git commit history
when publishing the project to a fresh GitHub repository.

Maintain descriptive commits for tests, implementation,
refactoring, bug fixes and documentation without
rewriting the development history.

## Prompt 17: Automated Testing and Coverage

Review the latest Jest test results and coverage report.

Verify the additional role-based authorization tests
and update the testing documentation using the actual
results obtained from the local environment.

## Prompt 18: Application Documentation

Prepare a comprehensive README according to the
assessment requirements, including:

- Project overview
- Technology stack
- Features and business rules
- Local setup instructions
- REST API documentation
- Application screenshots
- TDD workflow
- Test coverage results
- My AI Usage section
- Submission instructions

## Final Verification

The application was run locally and the updated
backend test suite produced the following results:

- Total tests: 62
- Passed tests: 62
- Failed tests: 0
- Statement coverage: 96.78%
- Branch coverage: 90%
- Function coverage: 98.46%
- Line coverage: 99.10%

## AI Usage Transparency

ChatGPT was used for initial code generation,
technical assistance, implementation improvements,
debugging, testing and documentation.

This document contains paraphrased descriptions
of AI-assisted development activities. It is not
an unedited export of the original AI conversation.