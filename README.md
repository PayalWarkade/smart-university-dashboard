
# UniSmart – Smart University Dashboard

An AI-powered academic management system designed to centralize university operations, monitor student performance, manage attendance and identify academically at-risk students.

## Project Overview

UniSmart provides a centralized platform for administrators, faculty members and students through dedicated role-based dashboards.

The system aims to combine academic management, data analytics and machine learning to improve academic monitoring and decision-making.

- **Project Type:** Minor Project
- **Institution:** LNCT, Bhopal
- **Project Status:** Under Development
- **Last Updated:** 14 December 2026

## Team Members

| Name |
|---|
| Payal Warkade |
| Anurag Jaiswal |
| Dhanya Charni |
| Hariom Rai |

## Technology Stack

| Category | Technology |
|---|---|
| Frontend | React.js, Vite |
| Styling | HTML, CSS, Tailwind CSS |
| Icons | Lucide React |
| Data Visualization | Recharts |
| Routing | React Router DOM |
| API Communication | Axios |
| Backend | Python, FastAPI |
| Database | PostgreSQL, Supabase |
| Authentication | Supabase Auth, JWT |
| Machine Learning | Scikit-learn (Planned) |
| Data Processing | Pandas, NumPy |
| Version Control | Git, GitHub |
| API Testing | Swagger UI |
| Frontend Hosting | Vercel (Planned) |
| Backend Hosting | Render (Planned) |

## System Architecture

```mermaid
flowchart TD
    A[Admin] --> D[React Frontend]
    B[Faculty] --> D
    C[Student] --> D
    D --> E[Supabase Authentication]
    D --> F[FastAPI Backend]
    E --> G[PostgreSQL Database]
    F --> G
    F --> H[ML Risk Prediction Model]
    H --> F
```

The diagram represents the intended integrated architecture. Backend API and ML integration are currently pending verification and completion.

## Project Development Status

| Module | Current Status |
|---|---|
| Frontend UI | Mostly Completed |
| Authentication | Implemented and Tested |
| Role-Based Routing | Completed |
| Dynamic Navbar | Completed |
| Admin Dashboard | UI Completed |
| Faculty Dashboard | UI Completed |
| Student Dashboard | UI Completed |
| Attendance Management | Local Prototype Completed |
| Marks Management | Local Prototype Implemented |
| Backend | Initial Setup Confirmed |
| Database | Initial Setup Confirmed |
| Machine Learning | Rule-Based Prototype Available |
| Frontend-Backend Integration | Pending |
| Deployment | Pending |

---

## 1. Frontend Development

### Completed Tasks

- [x] React and Vite project initialization
- [x] Tailwind CSS configuration
- [x] Lavender dashboard theme
- [x] Dashboard layout
- [x] Reusable UI components
- [x] Role-based sidebar navigation
- [x] Dynamic Navbar
- [x] Dynamic username and role display
- [x] Dynamic profile avatar initials
- [x] Dynamic page headings
- [x] Profile dropdown
- [x] Role-specific profile navigation
- [x] Logout functionality
- [x] Login page
- [x] Admin dashboard interface
- [x] Faculty dashboard interface
- [x] Student dashboard interface
- [x] Student management interface
- [x] Faculty management interface
- [x] Attendance management interface
- [x] Marks management interface
- [x] Academic management interface
- [x] Analytics dashboard
- [x] Risk prediction interface
- [x] Announcements interface
- [x] Settings interface
- [x] Unauthorized access page
- [x] 404 Not Found page
- [x] Axios API configuration

### Remaining Frontend Tasks

- [ ] Personalized student dashboard greeting
- [ ] Personalized faculty dashboard greeting
- [ ] Replace sample dashboard statistics
- [ ] Connect frontend pages with backend APIs
- [ ] Display real student records
- [ ] Display real faculty records
- [ ] Integrate attendance with database
- [ ] Integrate marks with database
- [ ] Integrate announcements with database
- [ ] Connect ML prediction API
- [ ] Functional global search
- [ ] Live notifications
- [ ] Final responsive testing
- [ ] Production build and deployment

---

## 2. Authentication and Authorization

Authentication is implemented using Supabase Auth.

### Completed Tasks

- [x] Supabase client configuration
- [x] Environment variable configuration
- [x] Email and password authentication
- [x] AuthContext implementation
- [x] Session management
- [x] User profile retrieval from Supabase
- [x] Admin login
- [x] Faculty login
- [x] Student login
- [x] Role-based dashboard redirection
- [x] Protected routes
- [x] Unauthorized access handling
- [x] Dynamic user information in Navbar
- [x] Logout functionality

### Authentication Flow

```mermaid
flowchart TD
    A[Login Page] --> B[Supabase Auth]
    B --> C[Fetch User Profile]
    C --> D{User Role}
    D -->|Admin| E[Admin Dashboard]
    D -->|Faculty| F[Faculty Dashboard]
    D -->|Student| G[Student Dashboard]
```

### Remaining Tasks

- [ ] Backend JWT token verification
- [ ] Backend role-based authorization
- [ ] Verify Row Level Security policies
- [ ] Complete API security testing

Frontend protected routes are implemented. Database and backend authorization must also be verified before production deployment.

---

## 3. Admin Dashboard

### Implemented Interfaces

- [x] University overview
- [x] Total students statistics
- [x] Average attendance statistics
- [x] Average CGPA statistics
- [x] At-risk students statistics
- [x] Attendance visualization
- [x] Academic risk distribution
- [x] Department-wise performance
- [x] Recent students table
- [x] Student management
- [x] Student search and filtering
- [x] Faculty management
- [x] Academic analytics
- [x] Attendance management
- [x] Marks management
- [x] Announcements management
- [x] Settings

### Pending

- [ ] Real university statistics
- [ ] Database-driven student management
- [ ] Database-driven faculty management
- [ ] Live academic analytics
- [ ] Real risk prediction results

---

## 4. Faculty Dashboard

### Completed Features

- [x] Dedicated faculty dashboard
- [x] Faculty-specific navigation
- [x] Assigned subjects interface
- [x] Student performance overview
- [x] Attendance management
- [x] Marks management
- [x] Academic risk monitoring interface
- [x] Faculty profile
- [x] Role-based access

### Attendance Management

- [x] Subject selection
- [x] Date selection
- [x] Lecture selection
- [x] Student search
- [x] Present and absent marking
- [x] Mark all present
- [x] Attendance statistics
- [x] Attendance validation
- [x] Save and retrieve attendance using localStorage

### Marks Management

- [x] Subject selection
- [x] Examination selection
- [x] Maximum marks configuration
- [x] Student marks entry
- [x] Marks validation
- [x] Percentage calculation
- [x] Grade calculation
- [x] Pass and fail status
- [x] Local marks storage

### Pending

- [ ] Retrieve assigned subjects from database
- [ ] Retrieve actual student lists
- [ ] Save attendance to PostgreSQL
- [ ] Save marks to PostgreSQL
- [ ] Faculty-specific database permissions
- [ ] Real student performance monitoring

---

## 5. Student Dashboard

### Completed Features

- [x] Dedicated student dashboard
- [x] Student-specific sidebar
- [x] Attendance overview
- [x] CGPA overview
- [x] Subject overview
- [x] Academic risk overview
- [x] Subject-wise attendance visualization
- [x] Recent announcements
- [x] Student profile
- [x] Dynamic Navbar

### Student Attendance

- [x] Total lectures
- [x] Attended lectures
- [x] Absent lectures
- [x] Attendance percentage
- [x] Subject-wise attendance
- [x] Attendance target calculator
- [x] Required lectures calculation

### Student Academics

- [x] Subject-wise marks interface
- [x] Grade visualization
- [x] CGPA display
- [x] SGPA visualization
- [x] Academic performance overview

### Student Risk Analysis

- [x] Risk analysis interface
- [x] Rule-based risk calculation
- [x] Low, Medium and High risk categories
- [x] Attendance improvement suggestions
- [x] Academic improvement recommendations

### Student Announcements and Profile

- [x] Announcements interface
- [x] Announcement filtering
- [x] Authenticated profile name
- [x] Authenticated email
- [x] User role display
- [x] Logout functionality

### Pending

- [ ] Personalized dashboard greeting
- [ ] Actual student academic records
- [ ] Real attendance records
- [ ] Real CGPA and SGPA records
- [ ] Database-driven announcements
- [ ] ML-based academic risk prediction
- [ ] Complete student profile information

---

## 6. Backend Development

### Confirmed Completed

- [x] FastAPI project initialization
- [x] Python virtual environment
- [x] Backend dependencies configuration
- [x] Supabase connection configuration
- [x] Initial backend root endpoint
- [x] Backend server successfully started
- [x] Initial backend code merged into main branch

### Pending / Requires Team Verification

- [ ] Student management APIs
- [ ] Faculty management APIs
- [ ] Attendance APIs
- [ ] Marks management APIs
- [ ] Academic performance APIs
- [ ] Dashboard statistics APIs
- [ ] Analytics APIs
- [ ] Announcements APIs
- [ ] Risk prediction APIs
- [ ] JWT verification
- [ ] Role-based API authorization
- [ ] Request validation
- [ ] API error handling
- [ ] Swagger API testing
- [ ] Frontend integration
- [ ] Backend deployment

Backend contributors should update this section according to their latest implementation.

---

## 7. Database Development

### Database Technology

PostgreSQL hosted on Supabase.

### Existing Database Tables

| Table | Purpose |
|---|---|
| profiles | User profiles and roles |
| students | Student information |
| departments | University departments |
| subjects | Academic subjects |
| attendance | Attendance records |
| marks | Academic marks |
| predictions | Academic risk predictions |
| documents | Document information |

### Confirmed Completed

- [x] Supabase project setup
- [x] Initial PostgreSQL database tables
- [x] User profiles table
- [x] User role configuration
- [x] Admin authentication account
- [x] Faculty authentication account
- [x] Student authentication account
- [x] Frontend authentication connection

### Pending / Requires Team Verification

- [ ] Verify complete database schema
- [ ] Verify primary and foreign keys
- [ ] Verify table relationships
- [ ] Verify student-to-profile mapping
- [ ] Populate academic records
- [ ] Review Row Level Security policies
- [ ] Verify role-specific data access
- [ ] Create or verify announcements storage
- [ ] Connect database with backend APIs
- [ ] Database integration testing

---

## 8. Machine Learning Module

### Objective

Identify students who may be academically at risk based on their attendance and academic performance.

### Proposed Input Features

- Attendance percentage
- Academic marks
- CGPA
- Number of backlogs

### Proposed Output

- Low Risk
- Medium Risk
- High Risk

### Completed

- [x] Risk prediction dashboard interface
- [x] Academic risk visualization
- [x] Initial rule-based risk prototype
- [x] Risk classification interface
- [x] Student improvement suggestions

### Pending / Requires Team Verification

- [ ] Academic dataset preparation
- [ ] Data cleaning
- [ ] Data preprocessing
- [ ] Exploratory data analysis
- [ ] Feature selection
- [ ] Model training
- [ ] Model evaluation
- [ ] Save trained model
- [ ] Integrate model with FastAPI
- [ ] Create prediction endpoint
- [ ] Connect prediction endpoint to frontend
- [ ] Store prediction results in database
- [ ] Final prediction testing

**Note:** The current frontend risk calculation is a rule-based prototype. A trained machine learning model has not yet been verified as integrated.

---

## 9. Project Structure

```text
smart-university-dashboard/
│
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── data/
│   │   ├── lib/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── database.py
│   │   └── main.py
│   └── requirements.txt
│
├── database/
├── datasets/
├── documentation/
├── .gitignore
└── README.md
```

The structure may be updated as backend and machine learning development progresses.

---

## 10. Installation and Setup

### Clone Repository

```bash
git clone https://github.com/PayalWarkade/smart-university-dashboard.git

cd smart-university-dashboard
```

### Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

Frontend URL:

http://localhost:5173

### Frontend Environment Variables

Create a `.env.local` file inside the frontend directory.

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
VITE_API_URL=http://127.0.0.1:8000
```

### Backend Setup

From the project root:

```bash
cd backend

python3 -m venv venv

source venv/bin/activate

pip install -r requirements.txt

python -m uvicorn app.main:app --reload
```

Backend URL:

http://127.0.0.1:8000

Swagger API Documentation:

http://127.0.0.1:8000/docs

Configure backend environment variables according to the backend implementation.

Do not upload secret keys, passwords, environment files or virtual environments to GitHub.

---

## 11. Testing Status

| Test Case | Status |
|---|---|
| Admin login | Passed |
| Faculty login | Passed |
| Student login | Passed |
| Admin dashboard redirection | Passed |
| Faculty dashboard redirection | Passed |
| Student dashboard redirection | Passed |
| Unauthorized route protection | Passed |
| Invalid route handling | Passed |
| Logout | Passed |
| Student attendance calculator | Passed |
| Student profile information | Passed |
| Attendance management UI | Passed |
| Dynamic Navbar update | Working |
| Backend root endpoint | Working |
| Marks management detailed testing | Pending |
| Backend API integration | Pending |
| Database CRUD testing | Pending |
| ML prediction testing | Pending |
| End-to-end testing | Pending |
| Production testing | Pending |

---

## 12. Immediate Team Priorities

| Priority | Task | Status |
|---|---|---|
| P0 | Verify and complete backend APIs | Pending verification |
| P0 | Verify database schema and security | Pending verification |
| P0 | Connect frontend and backend | Pending |
| P0 | Replace sample academic data | Pending |
| P0 | Integrate attendance and marks | Pending |
| P0 | Complete ML model integration | Pending |
| P0 | End-to-end testing | Pending |
| P1 | Dashboard personalization | Pending |
| P1 | Frontend deployment | Pending |
| P1 | Backend deployment | Pending |
| P1 | Project documentation | In Progress |
| P2 | Global search | Pending |
| P2 | Live notifications | Pending |

P0 = Critical for core functionality

P1 = Important for final submission

P2 = Additional enhancements

---

## 13. Latest Development Updates

### Frontend

- Completed the main role-based dashboard interfaces.
- Implemented Supabase authentication.
- Implemented protected routes.
- Completed student dashboard modules.
- Implemented faculty attendance and marks interfaces.
- Added role-based sidebar navigation.
- Fixed hardcoded administrator information in Navbar.
- Added dynamic username, role and avatar initials.
- Added dynamic page headings.
- Added role-specific profile navigation.
- Implemented profile dropdown and logout.
- Merged initial frontend development into the main branch.

### Backend

- Initial FastAPI backend setup merged into main.
- Supabase connection configuration added.
- Backend server successfully started.
- Root endpoint verified.

### Current Limitations

- Most academic dashboard statistics use sample data.
- Attendance and marks management currently use localStorage.
- Announcements are not yet connected to a shared database.
- Risk prediction currently uses a rule-based prototype.
- Complete backend API availability requires verification.
- Latest local Navbar changes still need GitHub synchronization if not already pushed.

---

## 14. Final Submission Checklist

- [x] Main frontend interfaces
- [x] Authentication system
- [x] Role-based dashboards
- [x] Protected routes
- [x] Dynamic Navbar
- [x] Initial backend setup
- [x] Initial database setup
- [ ] Complete backend APIs
- [ ] Real database integration
- [ ] Trained ML model
- [ ] Working ML prediction API
- [ ] Frontend-backend integration
- [ ] Security testing
- [ ] Final project testing
- [ ] Frontend deployment
- [ ] Backend deployment
- [ ] Project report
- [ ] Architecture diagram
- [ ] ER diagram
- [ ] Data flow diagram
- [ ] Final presentation
- [ ] Project demonstration

---

## 15. Contribution Guidelines

All team members should:

1. Pull the latest repository changes before development.
2. Create separate branches for individual modules.
3. Avoid overwriting other contributors' code.
4. Use meaningful commit messages.
5. Create pull requests before merging major changes.
6. Update the README after completing assigned tasks.
7. Test individual modules before integration.
8. Never commit confidential credentials.

---

## 16. Future Scope

- AI-powered academic assistant
- Personalized study recommendations
- Automated attendance alerts
- Parent dashboard
- Advanced academic forecasting
- Intelligent timetable management
- Mobile application
- Automated academic reports

---

## Project Status

The core frontend interfaces and authentication system are implemented.

The current development focus is backend API verification, database integration, machine learning integration and final end-to-end testing.

---

**Developed by Team UniSmart**

Lakshmi Narain College of Technology, Bhopal
