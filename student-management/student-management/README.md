# Student Management System

Spring Boot 4 + MySQL backend with a plain HTML/CSS/JS dashboard served by the same app.

## Run locally

1. Start MySQL and create nothing by hand (the `local` profile creates the database).
2. Set your MySQL password and start the app:

   ```bash
   export LOCAL_DB_PASSWORD=your-mysql-password      # Windows PowerShell: $env:LOCAL_DB_PASSWORD="..."
   ./mvnw spring-boot:run -Dspring-boot.run.profiles=local
   ```

3. Open http://localhost:8080 and log in. Default account: `admin` / `admin123`
   (change it right away with the **Change Password** button).

Without the `local` profile the app reads `MYSQLHOST`, `MYSQLPORT`, `MYSQLDATABASE`, `MYSQLUSER`
and `MYSQLPASSWORD`; each falls back to a local MySQL default, so the old
"Failed to parse the host:port pair '${MYSQLHOST}:${MYSQLPORT}'" startup error is gone.

## Configuration (environment variables)

| Variable | Purpose | Default |
| --- | --- | --- |
| `MYSQLHOST` `MYSQLPORT` `MYSQLDATABASE` `MYSQLUSER` `MYSQLPASSWORD` | Database | localhost / 3306 / student_management / root / empty |
| `PORT` | HTTP port | 8080 |
| `ADMIN_USERNAME` `ADMIN_PASSWORD` | First admin account (created only if missing) | admin / admin123 |
| `TOKEN_SECRET` | Signs login tokens. **Set this in production**, otherwise a random one is made at each start and everyone is logged out on restart | random |
| `TOKEN_TTL_MINUTES` | Login lifetime | 480 |
| `APP_CORS_ALLOWED_ORIGINS` | Only if the UI is hosted on another origin | empty (off) |

## API

All `/students` routes and `/users/change-password` need `Authorization: Bearer <token>`.

| Method | Path | Notes |
| --- | --- | --- |
| POST | `/users/login` | `{username, password}` returns `{token, username, role}` |
| POST | `/users/change-password` | `{currentPassword, newPassword}` (min 8 characters) |
| GET | `/students` | Optional `name`, `rollNo`, `email`, `department`, `sort` (`marksHigh`, `marksLow`, `nameAZ`, `nameZA`) |
| GET | `/students/stats` | Totals, average/highest/lowest marks, top 3 |
| GET | `/students/{id}` | 404 if missing |
| POST | `/students` | 201; 400 on validation errors; 409 on duplicate roll number |
| PUT | `/students/{id}` | Same rules as POST |
| DELETE | `/students/{id}` | 204; **admin only** |

Errors are JSON: `{ "status": 409, "error": "Conflict", "message": "Roll number already exists" }`.

## Tests

```bash
./mvnw test
```

Tests use an in-memory H2 database, so MySQL is not needed.

## Deploy (Railway / Docker)

The included `Dockerfile` builds and runs the jar. Set the `MYSQL*` variables, `TOKEN_SECRET` and
`ADMIN_PASSWORD` on the host.
