# ISIMM HR Management

HR and administration app for an institute: departments, employees, teachers, courses, leave requests and attendance.

**Stack:** React + Vite + Tailwind, Express 5, MongoDB (Mongoose), JWT.

## Screenshots

| Login | Departments |
| --- | --- |
| ![Login](docs/screenshots/login.png) | ![Departments](docs/screenshots/departments.png) |

| Employees | Attendance |
| --- | --- |
| ![Employees](docs/screenshots/employees.png) | ![Attendance](docs/screenshots/attendance.png) |

![Leave requests](docs/screenshots/leaves.png)

## Setup

Requirements: Node.js 22 (or 20.19+) and MongoDB.

```bash
# API
cd server
npm ci
cp .env.example .env    # then fill in JWT_KEY, ADMIN_EMAIL, ADMIN_PASSWORD
npm run seed            # creates the admin (run again to reset the password)
npm run dev             # http://localhost:3100

# Web app, in a second terminal
cd frontend
npm ci
cp .env.example .env
npm run dev             # http://localhost:5173
```

Generate a JWT key with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

After seeding, you can remove `ADMIN_PASSWORD` from `.env`.

## Configuration

| Variable | Where | Purpose |
| --- | --- | --- |
| `PORT` | server | API port (default 3100) |
| `MONGODB_URI` | server | Database connection string |
| `JWT_KEY` | server | Token signing key, 32+ characters |
| `CLIENT_ORIGIN` | server | Allowed frontend origins, comma-separated |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | server | Used only by `npm run seed` |
| `VITE_API_URL` | frontend | API base URL, without `/api` |

## Roles

| Action | admin / RH | teacher | employee |
| --- | :-: | :-: | :-: |
| Manage employees, teachers, departments, attendance | ✓ | | |
| Manage courses | ✓ | ✓ | |
| View departments and courses | ✓ | ✓ | ✓ |
| Approve or reject leave | ✓ | | |
| Request leave | | | ✓ |
| Add salaries | ✓ | | |
| View own salary history | | | ✓ |
| View own profile, change own password | ✓ | ✓ | ✓ |

The server enforces these rules; the frontend route guards are only for navigation.

## Tests

```bash
cd server && npm test                                   # API and authorization tests
cd frontend && npm run lint -- --quiet && npm run build
```

The API tests use a temporary in-memory MongoDB, downloaded on the first run.

## Known limitations

- Teachers cannot request leave yet (leave is linked to employee records only).
- Dashboard statistics and the timetable are placeholder data.
- Uploaded profile images are public to anyone who has the URL.
- No login rate limiting, and changing a password does not revoke existing tokens.
- Deleting a department removes its employees but not their login accounts.
