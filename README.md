# PayDesk — Employee Payroll Management System

![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?logo=nodedotjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-Styling-06B6D4?logo=tailwindcss&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-Authentication-7557D3)

**Simplifying employee management and payroll operations.**

## Overview

PayDesk is a full-stack employee payroll management application designed to centralize employee records, salary information and payroll operations. It combines a responsive React dashboard with an Express REST API and a Neon-hosted PostgreSQL database.

## Features

- User registration and login with JWT-based authentication and bcrypt password hashing.
- Password visibility controls and confirmation validation during registration.
- Employee record creation, retrieval and search.
- Payroll run and payroll item management interface.
- Dashboard statistics, record filtering and refresh controls.
- Dark-themed, responsive user interface with loading and error feedback.
- Parameterized employee and authentication queries to reduce SQL injection risk.

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React.js, Vite, Tailwind CSS, Lucide React |
| Backend | Node.js, Express.js |
| Database | PostgreSQL, Neon |
| Authentication | JSON Web Tokens (JWT), bcrypt |
| Database tooling | node-postgres (`pg`), DBeaver |
| Deployment targets | Vercel (frontend), Render (backend) |

## Architecture

```mermaid
flowchart TD
    A[React + Vite Client] -->|HTTPS / REST API / JWT| B[Node.js + Express API]
    B --> C[Authentication and Controllers]
    C -->|Parameterized SQL| D[(Neon PostgreSQL)]
```

## Project Structure

Illustrative structure; adjust backend paths to match your checkout.

```text
PayDesk/
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── style.css
│   ├── package.json
│   ├── vite.config.js
│   └── vercel.json
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   └── routes/
│   ├── app.js
│   └── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js (22 recommended), npm and Git
- A PostgreSQL database or Neon project
- Database tables matching the backend controllers

Clone the repository using its GitHub clone URL, then open the project directory.

### Backend Setup

```bash
cd backend
npm install
```

Create a backend `.env` file. Example configuration (match variable names to your database configuration module):

```dotenv
PORT=backend_server_port_number
DATABASE_URL=your_database_connection_string
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=frontend_url
```

Initialize the database using your project's SQL schema or migrations before starting the API. Keep credentials out of Git.

```bash
npm start
```

### Frontend Setup

In a separate terminal, from the repository root:

```bash
cd client
npm install
```

Create `client/.env`:

```dotenv
VITE_API_URL=http://localhost:5000
```

```bash
npm run dev
```

Open `http://localhost:5173`.

## REST API

Base path: `/api/auth`. The following routes reflect the frontend integration; confirm registration and optional mutation routes against the backend router.

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/user/register` | Register an account |
| POST | `/user/login` | Authenticate and receive JWT |
| GET | `/employees` | Retrieve employee records |
| POST | `/employees` | Create an employee |
| GET | `/payroll_runs` | Retrieve payroll runs |
| GET | `/payroll_items` | Retrieve payroll items |
| POST | `/payroll_runs` | Create payroll run (requires matching backend route) |
| POST | `/payroll_items` | Create payroll item (requires matching backend route) |
| DELETE | `/:table/:id` | Delete a record (requires matching backend route) |

Protected requests use:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

## Database Design

| Table | Purpose |
| --- | --- |
| `users` | Account email and password hash |
| `employees` | Employee codes, names, departments, designations and monthly salaries |
| `payroll_runs` | Payroll periods and run status |
| `payroll_items` | Employee-level payroll entries and net pay |

Payroll items reference employees and payroll runs in the intended relational model. Verify foreign keys, constraints and column definitions against the actual database schema.

## Testing and Production Build

From `client/`:

```bash
npm ci
npm run lint
npm run build
npm run preview
```

The lint command requires the configured lint script; `npm ci` requires a committed lockfile. Test authentication, protected API requests, record creation and database persistence before deploying.

## Deployment

### Frontend — Vercel

- Import the GitHub repository and set the root directory to `client`.
- Select Vite, build command `npm run build`, and output directory `dist`.
- Set `VITE_API_URL` to the deployed backend HTTPS URL.

### Backend — Render

- Create a Node.js web service using the backend directory.
- Configure the install and start commands to match `package.json`.
- Add database credentials, JWT secret and the deployed frontend origin as environment variables.
- Configure CORS to allow the frontend origin and use the hosting platform's assigned port.

## Security and Future Enhancements

- Enforce role-based authorization and administrator-approved registration before exposing payroll data publicly.
- Consider secure HttpOnly cookies instead of browser localStorage for session tokens.
- Add request validation, rate limiting, pagination and dedicated database count queries.
- Add automated API integration tests, audit logs and downloadable payroll reports.
- Keep database credentials and JWT secrets server-side; never expose them through `VITE_` variables.

## Project Status

PayDesk is a portfolio project under development. Deployment, optional payroll mutation endpoints and production security controls should be verified before use with real employee data.

---

**PayDesk** | Built with React, Express and PostgreSQL.
