# UniSmart – Smart University Dashboard

**UniSmart** is a full-stack, role-based university academic management platform designed to centralize academic operations, monitor student performance, manage attendance and marks, and identify academically at-risk students.

The platform provides dedicated dashboards for administrators, faculty members and students, combining academic management, analytics and rule-based risk assessment in one system.

## Project Overview

| Detail | Description |
|---|---|
| Project Name | UniSmart – Smart University Dashboard |
| Project Type | Minor Project |
| Institution | Lakshmi Narain College of Technology (LNCT), Bhopal |
| Frontend | React.js, Vite, Tailwind CSS |
| Backend | Python, FastAPI |
| Database | SQLite |
| ORM | SQLAlchemy |
| Authentication | JWT |
| Password Security | bcrypt |
| API Documentation | Swagger UI |
| Project Status | Under Development |

## Team Members

| Name |
|---|
| Payal Warkade |
| Anurag Jaiswal |
| Dhanya Charni |
| Hariom Rai |

## Key Features

### 1. Admin Dashboard
- University-wide academic overview.
- Student and faculty management.
- Department and subject management.
- Attendance and marks monitoring.
- Academic analytics and performance statistics.
- Student risk monitoring.
- Announcement management.
- University settings.

### 2. Faculty Dashboard
- Faculty-specific dashboard.
- Assigned subjects and student information.
- Attendance management.
- Student marks entry and management.
- Academic performance monitoring.
- Student risk monitoring.
- Faculty profile and announcements.

### 3. Student Dashboard
- Personalized academic overview.
- Attendance tracking and subject-wise statistics.
- Marks and academic performance.
- CGPA and SGPA information.
- Academic risk assessment.
- Attendance improvement suggestions.
- Announcements and profile management.

### 4. Authentication and Authorization
- JWT-based authentication.
- Secure password hashing using bcrypt.
- Role-based access for Admin, Faculty and Student.
- Protected frontend routes.
- Backend authorization and access control.
- Authenticated API requests using bearer tokens.

### 5. Academic Risk Assessment
- Rule-based student risk assessment.
- Low, Medium and High risk categories.
- Attendance and academic performance analysis.
- Student improvement recommendations.

**Note:** The current risk assessment uses a rule-based approach. Integration of a trained machine learning model is part of the future development roadmap.

## Technology Stack

| Category | Technology |
|---|---|
| Frontend | React.js 19, Vite |
| Styling | Tailwind CSS 4 |
| Programming Language | JavaScript, Python |
| UI Icons | Lucide React |
| Data Visualization | Recharts |
| Routing | React Router DOM |
| API Communication | Axios |
| Backend Framework | FastAPI |
| ORM | SQLAlchemy |
| Database | SQLite |
| Authentication | JWT (HS256) |
| Password Hashing | bcrypt |
| API Documentation | Swagger UI |
| Testing | Pytest |
| Version Control | Git and GitHub |

## System Architecture

```mermaid
flowchart TD
    A[Admin] --> D[React Frontend]
    B[Faculty] --> D
    C[Student] --> D

    D --> E[Axios API Client]
    E --> F[FastAPI Backend]

    F --> G[JWT Authentication]
    G --> H[Role-Based Authorization]

    H --> I[API Routes]
    I --> J[SQLAlchemy ORM]
    J --> K[(SQLite Database)]

    I --> L[Academic Services]
    L --> M[Risk Assessment Service]
    M --> I

    I --> E
    E --> D
```

## Project Structure

```text
smart-university-dashboard/
│
├── backend/
│   ├── app/
│   │   ├── core/
│   │   │   ├── config.py
│   │   │   └── security.py
│   │   │
│   │   ├── models/
│   │   │   ├── user.py
│   │   │   ├── student.py
│   │   │   ├── faculty.py
│   │   │   ├── department.py
│   │   │   ├── subject.py
│   │   │   ├── attendance.py
│   │   │   ├── mark.py
│   │   │   ├── announcement.py
│   │   │   ├── student_risk.py
│   │   │   └── setting.py
│   │   │
│   │   ├── routes/
│   │   │   ├── auth.py
│   │   │   ├── students.py
│   │   │   ├── faculty.py
│   │   │   ├── departments.py
│   │   │   ├── subjects.py
│   │   │   ├── attendance.py
│   │   │   ├── marks.py
│   │   │   ├── announcements.py
│   │   │   ├── analytics.py
│   │   │   ├── risk.py
│   │   │   └── settings.py
│   │   │
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── database.py
│   │   └── main.py
│   │
│   ├── scripts/
│   │   └── init_db.py
│   ├── tests/
│   │   ├── conftest.py
│   │   └── test_workflows.py
│   ├── .env.example
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

The SQLite database file (`backend/unismart.db`) is generated locally during database initialization and is excluded from Git tracking.

## Installation and Setup

### Prerequisites

- Python 3.10 or later.
- Node.js and npm.
- Git.

### 1. Clone the Repository

```powershell
git clone https://github.com/PayalWarkade/smart-university-dashboard.git

cd smart-university-dashboard
```

### 2. Backend Setup

Navigate to the backend directory:

```powershell
cd backend
```

Create and activate a virtual environment:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```powershell
pip install -r requirements.txt
```

Configure environment variables:

```powershell
Copy-Item .env.example .env
```

Update `JWT_SECRET_KEY` in `backend/.env` with a strong, randomly generated secret before running the application.

### 3. Database Initialization

Initialize the SQLite database and create development sample data:

```powershell
python scripts/init_db.py
```

The initialization process creates the database schema and seeds development data, including:

- Departments.
- Faculty members.
- Students.
- Subjects.
- Attendance records.
- Academic marks.
- Announcements.
- Student risk assessments.

To reset and re-seed the development database:

```powershell
python scripts/init_db.py --reset
```

To configure a custom administrator account:

```powershell
$env:ADMIN_EMAIL="admin@university.edu"
$env:ADMIN_PASSWORD="StrongPassword@123"

python scripts/init_db.py --reset
```

**Production configuration:** Set `ENVIRONMENT=production`, `JWT_SECRET_KEY`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` in the backend environment. Default sample demo accounts are not seeded in production mode.

### 4. Start the Backend

From the `backend` directory:

```powershell
uvicorn app.main:app --reload
```

Backend URLs:

| Service | URL |
|---|---|
| API Base URL | http://127.0.0.1:8000 |
| Health Check | http://127.0.0.1:8000/api/health |
| Swagger Documentation | http://127.0.0.1:8000/docs |

### 5. Frontend Setup

Open a new terminal and navigate to the frontend directory:

```powershell
cd frontend
```

Install dependencies:

```powershell
npm install
```

Configure environment variables:

```powershell
Copy-Item .env.example .env
```

Ensure the API URL is configured:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Start the frontend:

```powershell
npm run dev
```

Frontend URL:

http://127.0.0.1:5173

## Development Login Credentials

The following accounts are available in the seeded development database:

| Role | Email | Password |
|---|---|---|
| Admin | admin@unismart.edu | Admin@123 |
| Faculty | amit.sharma@unismart.edu | Faculty@123 |
| Student | aarav.sharma@unismart.edu | Student@123 |

**Security:** These are development-only credentials. Change them before any public deployment. Never use demo passwords in production.

## Backend API Modules

| Module | Functionality |
|---|---|
| Authentication | Login, current user and logout |
| Departments | Department management |
| Students | Student records and management |
| Faculty | Faculty records and management |
| Subjects | Subject management |
| Attendance | Attendance entry and retrieval |
| Marks | Academic marks management |
| Announcements | University announcements |
| Analytics | Dashboard statistics and academic analytics |
| Risk | Student risk assessment |
| Settings | University configuration |

## Testing and Verification

### Backend Tests

From the backend directory:

```powershell
python -m pytest -v
```

### Frontend Lint

From the frontend directory:

```powershell
npm run lint
```

### Frontend Production Build

```powershell
npm run build
```

## Current Development Status

| Module | Status |
|---|---|
| React frontend setup | Completed |
| Admin dashboard | Implemented |
| Faculty dashboard | Implemented |
| Student dashboard | Implemented |
| Role-based authentication | Implemented |
| JWT authentication | Implemented |
| bcrypt password hashing | Implemented |
| SQLite database integration | Implemented |
| SQLAlchemy models | Implemented |
| Backend API modules | Implemented |
| Attendance management | Implemented |
| Marks management | Implemented |
| Academic analytics | Implemented |
| Announcements | Implemented |
| Rule-based risk assessment | Implemented |
| Backend workflow tests | Implemented |
| Frontend-backend integration | Implemented |
| Trained ML model | Planned |
| Advanced notifications | Planned |
| Production deployment | Planned |

*Status reflects the current implementation and reported development tests; production readiness requires separate security and deployment verification.*

## Future Scope

- Machine learning-based academic risk prediction.
- Personalized AI academic assistant.
- Automated attendance alerts.
- Advanced student performance forecasting.
- Intelligent timetable management.
- Parent dashboard.
- Automated academic reports.
- Mobile application.
- Production deployment and monitoring.

## Contribution Guidelines

Team members are encouraged to:

1. Pull the latest repository changes before starting development.
2. Create separate branches for individual modules.
3. Use meaningful commit messages.
4. Avoid overwriting other contributors' code.
5. Test changes before submitting pull requests.
6. Update documentation when adding new features.
7. Never commit credentials, database files or confidential information.

## Project Status

UniSmart is under active development. Its full-stack foundation includes role-based dashboards, JWT authentication, a FastAPI backend, SQLAlchemy ORM and SQLite database integration.

The current development focus is improving academic functionality, advancing risk prediction, completing end-to-end verification and preparing the platform for deployment.

---

**Developed by Team UniSmart**

Lakshmi Narain College of Technology (LNCT), Bhopal.
