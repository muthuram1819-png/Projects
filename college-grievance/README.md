# CampusCare – College Student Grievance Portal

Full-stack project based on the features developed in the previous conversation, rebuilt as a clean final version.

## Technology
- Backend: Java 21, Spring Boot 3.4.5, Spring Web, Spring Data JPA, Spring Security, JWT, MySQL
- Frontend: React, Vite, Lucide icons
- API: REST + JSON

## Features
### Student
- Register and sign in
- Submit a grievance with category, title and description
- View own submissions and current status
- Read admin remarks

### Admin
- Sign in using an account whose database role is `ADMIN`
- View all student grievances
- Search by title, category, student or case ID
- Filter by status
- Update status (`SUBMITTED`, `IN_PROGRESS`, `RESOLVED`, `REJECTED`)
- Add admin remarks
- Dashboard summary counts

## 1. Requirements
- Java 21
- Maven (or Maven wrapper if you add one)
- Node.js 20+
- MySQL 8+

## 2. Create database
In MySQL Workbench run:
```sql
CREATE DATABASE grievance_portal;
```

## 3. Configure backend
Open `backend/src/main/resources/application.properties` and change:
```properties
spring.datasource.username=root
spring.datasource.password=CHANGE_ME
app.jwt.secret=CHANGE_THIS_TO_A_LONG_RANDOM_SECRET_KEY_AT_LEAST_32_BYTES
```
Use a private random JWT secret of at least 32 characters. Never commit real passwords or secrets.

Run from the `backend` directory:
```bash
mvn spring-boot:run
```
Backend: `http://localhost:8080`

Hibernate creates/updates the tables on startup (`ddl-auto=update`).

## 4. Configure and run frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Frontend: `http://localhost:5173`

## 5. Create an admin account
1. Register normally through the app.
2. In MySQL Workbench run (replace the email with the account you registered):
```sql
UPDATE users SET role='ADMIN' WHERE email='admin@college.edu';
```
3. Sign out and sign in again. The app reads the role returned by the login API.

Do not expose an admin-registration endpoint publicly.

## API endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Student registration |
| POST | `/api/auth/login` | Login; returns JWT and user profile |
| POST | `/api/grievances` | Submit grievance (JWT required) |
| GET | `/api/grievances/my` | Current student's grievances |
| GET | `/api/admin/grievances` | Admin: all grievances |
| PUT | `/api/admin/grievances/{id}/status` | Admin: update status and remarks |

Protected endpoints use `Authorization: Bearer <token>`. Student identity is derived from the authenticated token rather than a client-supplied student ID.

## Important security note
This is a learning/demo application. The included JWT filter validates tokens, protects authenticated endpoints, and restricts `/api/admin/**` to accounts carrying the `ADMIN` role. Before production, add rate limiting, HTTPS, password reset, audit logging, token revocation/rotation, and more complete automated tests. Keep database and JWT secrets private.

## Project structure
```text
college-grievance-portal/
  backend/
    pom.xml
    src/main/java/com/college/grievance/
      config/
      controller/
      dto/
      entity/
      repository/
      security/
      service/
    src/main/resources/application.properties
  frontend/
    src/
      api.js
      App.jsx
      App.css
    package.json
    vite.config.js
  README.md
```

## Existing project compatibility
The previous learning version used the same database name, table names, and core fields (`users`, `grievances`, `student_id`, title, description, category, status, admin remarks). Back up your existing database before pointing this version at it. Existing plaintext passwords (if any) will not work with BCrypt; register fresh accounts or migrate them safely.
