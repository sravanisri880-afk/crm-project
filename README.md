# Organization CRM

Production-ready CRM foundation for managing leads, clients, contacts, sales, recruitment, employees, projects, tasks, services, quotations, invoices, payments, documents, notifications, reports, and audit logs.

This repository currently contains **Part 01: Project Foundation** only. CRM business modules will be implemented in later parts.

## Technology Stack

### Frontend

- React
- TypeScript
- Vite
- Material UI
- React Router
- Redux Toolkit
- Axios

### Backend

- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose

### Development

- ESLint
- Prettier
- dotenv
- Vitest
- Supertest

## Folder Structure

```text
organization-crm/
├── frontend/          React + Vite application
├── backend/           Express + TypeScript API
├── docs/              Project documentation
├── .env.example       Environment variable template
├── .gitignore
└── README.md
```

## Installation

Prerequisites:

- Node.js 20+
- npm
- MongoDB running locally if you want the API health check to report `database: "connected"`

Clone the project, then install dependencies in each package:

```bash
cd organization-crm

cd frontend
npm install

cd ../backend
npm install
```

## Environment Variables

Copy the example file and fill in local values. Do not commit a real `.env` file.

```bash
cp .env.example .env
```

| Variable | Description |
| --- | --- |
| `PORT` | Backend HTTP port (default `5000`) |
| `NODE_ENV` | `development`, `test`, `production`, or Vercel `preview` |
| `MONGODB_URI` | MongoDB connection string |
| `CORS_ORIGIN` | Comma-separated frontend origins allowed by CORS |
| `VITE_API_URL` | Frontend Axios base URL |
| `JWT_SECRET` | Access token secret (used in a later part) |
| `JWT_REFRESH_SECRET` | Refresh token secret (used in a later part) |
| `JWT_EXPIRES_IN` | Access token lifetime |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token lifetime |
| `CLIENT_URL` | Frontend origin used in email links |
| `SMTP_HOST` | SMTP server for verification, password reset, and notifications (optional in development) |
| `SMTP_PORT` | SMTP port (default `587`) |
| `SMTP_SECURE` | Set to `true` for TLS on port 465 |
| `SMTP_USER` / `SMTP_PASS` | SMTP credentials |
| `SMTP_FROM` | From address for outbound mail |

The application does not hard-code secrets. If SMTP is not configured, the API logs email content in development instead of sending it.

## Running the Frontend

```bash
cd frontend
npm run dev
```

The app is available at [http://localhost:5173](http://localhost:5173).

## Running the Backend

```bash
cd backend
npm run dev
```

The API is available at [http://localhost:5000](http://localhost:5000).

The API process starts even if MongoDB is unavailable. Connection success, failure, and disconnection are logged, and the health endpoint reports the current database status.

## Running Tests

Frontend:

```bash
cd frontend
npm run test
```

Backend:

```bash
cd backend
npm run test
```

Lint and production builds:

```bash
cd frontend
npm run lint
npm run build

cd ../backend
npm run lint
npm run build
```

## API Health Endpoint

`GET /api/health`

Example response:

```json
{
  "success": true,
  "message": "CRM API is running",
  "database": "connected",
  "environment": "development",
  "timestamp": "2026-08-24T06:42:00.000Z"
}
```

The health payload does not include secrets, credentials, or stack traces.

If MongoDB is not running, `database` will be `"disconnected"` and the API will still respond.
