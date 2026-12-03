# KnotBoard

KnotBoard is a full-stack virtual brainstorming workspace application where teams collaborate on interactive sticky-note boards with role-based access control, board capacity management, optimistic locking, and workspace analytics.

## Tech Stack

### Backend (`backend/`)
- **Java 17** & **Spring Boot 3.2.5**
- **Spring Security** & **JWT** (`jjwt` 0.11.5) for stateless authentication
- **Spring Data JPA / Hibernate** with **MySQL** (`mysql-connector-j`)
- **SpringDoc OpenAPI** (Swagger UI) for interactive API documentation
- **Lombok** & **Maven** (with Maven Wrapper `mvnw`)

### Frontend (`frontend/`)
- **React 18** (`react-scripts`)
- **Redux Toolkit** & **React Redux** for global state management
- **React Router v6** for client-side routing
- **Axios** with request/response interceptors for authenticated API communication
- **Testing Library / Jest** for frontend unit and component tests

## Project Structure

```text
.
├── .env.example
├── .gitignore
├── README.md
├── backend/
│   ├── mvnw
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/example/demo/
│       │   ├── config/        # Security, JWT filter, OpenAPI, DataSeeder
│       │   ├── controller/    # Auth, Board, Note, Member, Insight endpoints
│       │   ├── dto/           # Request/response DTOs
│       │   ├── entity/        # JPA entities
│       │   ├── enums/         # DomainRole, BoardStatus
│       │   ├── exception/     # Global exception handling
│       │   ├── repository/    # Spring Data JPA repositories
│       │   ├── service/       # Business logic services
│       │   └── util/          # JWT utilities
│       └── resources/
│           ├── application.properties
│           └── application.properties.example
└── frontend/
    ├── package.json
    ├── public/
    └── src/
        ├── components/        # Board canvas, dashboard, common UI, layout
        ├── services/          # Axios API & domain service modules
        └── store/             # Redux store and slices
```

## Environment Variables

Configure the required environment variables before running the backend. You can copy `.env.example` to `.env` (and export them in your shell or IDE run configuration), or copy `backend/src/main/resources/application.properties.example` as a reference.

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `DB_URL` | No | `jdbc:mysql://localhost:3306/knotboard_db` | JDBC URL for the MySQL database |
| `DB_USERNAME` | No | `root` | MySQL username |
| `DB_PASSWORD` | **Yes** | — | MySQL password |
| `JWT_SECRET` | **Yes** | — | Base64-encoded 256-bit secret key for signing JWTs (e.g. `openssl rand -base64 32`) |
| `JWT_EXPIRATION` | No | `86400000` | JWT token lifetime in milliseconds (24 hours) |
| `SERVER_PORT` | No | `8081` | Backend HTTP port |
| `JPA_SHOW_SQL` | No | `false` | Enable Hibernate SQL logging (`true`/`false`) |
| `SEED_USER_PASSWORD` | No | *(empty)* | Optional password to seed demo users (`facilitator`, `contributor`, `stakeholder`) on an empty database |

## Setup & Running Locally

### Prerequisites
- **Java 17+**
- **MySQL 8+** running locally (with a database named `knotboard_db`, e.g., `CREATE DATABASE knotboard_db;`)
- **Node.js 18+** & **npm**

### 1. Configure Environment Variables
```bash
cp .env.example .env
# Edit .env with your MySQL credentials and a generated JWT_SECRET
export $(grep -v '^#' .env | xargs)
```

### 2. Run the Backend
```bash
cd backend
./mvnw clean compile
./mvnw spring-boot:run
```
- Backend API runs on `http://localhost:8081` (or your configured `SERVER_PORT`).
- Swagger UI is available at `http://localhost:8081/swagger-ui.html`.

### 3. Run the Frontend
```bash
cd frontend
npm install
npm start
```
- Frontend development server runs on `http://localhost:3000`.

### Build & Test Verification
```bash
# Backend compile check
cd backend && ./mvnw clean compile

# Frontend production build
cd frontend && npm run build

# Frontend unit tests
cd frontend && CI=true npm test
```

## API Overview

- **Auth (`/api/auth`)**: `POST /register`, `POST /login`
- **Boards (`/api/boards`)**: `POST /`, `GET /` (paginated), `GET /{id}`, `PUT /{id}/settings`, `DELETE /{id}`
- **Sticky Notes (`/api/notes`)**: `POST /`, `GET /board/{boardId}`, `PUT /{id}/move`, `PUT /{id}/content`, `DELETE /{id}`, `POST /{id}/undo`
- **Members (`/api/members`)**: `POST /invite`
- **Insights (`/api/insights`)**: `GET /board/{id}`, `GET /workspace/stats`
