# ProjectFlow - MERN Project and Task Management

ProjectFlow is a complete MERN stack application for project and task management with JWT authentication and role-based access control.

## Folder Structure

```text
.
|-- backend
|   |-- .env.example
|   |-- package.json
|   `-- src
|       |-- app.js
|       |-- server.js
|       |-- config
|       |   `-- db.js
|       |-- controllers
|       |   |-- authController.js
|       |   |-- dashboardController.js
|       |   |-- projectController.js
|       |   |-- taskController.js
|       |   `-- userController.js
|       |-- middleware
|       |   |-- authMiddleware.js
|       |   |-- errorMiddleware.js
|       |   `-- validateRequest.js
|       |-- models
|       |   |-- Project.js
|       |   |-- Task.js
|       |   `-- User.js
|       `-- routes
|           |-- authRoutes.js
|           |-- dashboardRoutes.js
|           |-- projectRoutes.js
|           |-- taskRoutes.js
|           `-- userRoutes.js
`-- frontend
    |-- .env.example
    |-- index.html
    |-- package.json
    |-- vite.config.js
    `-- src
        |-- App.jsx
        |-- main.jsx
        |-- api
        |   `-- axios.js
        |-- components
        |   |-- Layout.jsx
        |   |-- ProtectedRoute.jsx
        |   |-- StatusBadge.jsx
        |   `-- TaskTable.jsx
        |-- context
        |   `-- AuthContext.jsx
        |-- pages
        |   |-- Dashboard.jsx
        |   |-- Login.jsx
        |   |-- ProjectPage.jsx
        |   |-- Projects.jsx
        |   |-- Signup.jsx
        |   `-- Tasks.jsx
        `-- styles.css
```

## Features

- Signup and login with bcrypt password hashing.
- JWT authentication with protected REST endpoints.
- Roles: `Admin` and `Member`.
- Admins can create projects, add or remove members, and create assigned tasks.
- Members can view assigned tasks and update task status.
- Dashboard shows assigned tasks, overdue tasks, and task status summary.
- React frontend with Axios, localStorage JWT persistence, and protected routes.

## API Overview

Base URL: `/api`

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/auth/signup` | Public | Create account |
| POST | `/auth/login` | Public | Login |
| GET | `/auth/me` | Authenticated | Current user |
| GET | `/users` | Admin | List users |
| GET | `/projects` | Authenticated | List projects for logged-in user |
| POST | `/projects` | Admin | Create project |
| GET | `/projects/:id` | Project member/admin | Project details and tasks |
| POST | `/projects/:id/members` | Admin | Add member |
| DELETE | `/projects/:id/members/:userId` | Admin | Remove member |
| GET | `/tasks` | Authenticated | List relevant tasks |
| POST | `/tasks` | Admin | Create task |
| PATCH | `/tasks/:id/status` | Assignee/Admin creator | Update task status |
| GET | `/dashboard` | Authenticated | Dashboard metrics |

## Local Setup

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Set these variables in `backend/.env`:

```env
PORT=5000
MONGO_URI=your-mongodb-uri
JWT_SECRET=your-long-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Set this variable in `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Open `http://localhost:5173`.

## Railway Deployment

### Backend Service

1. Create a new Railway project.
2. Add a service from this repository and set the root directory to `backend`.
3. Add environment variables:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `JWT_EXPIRES_IN=7d`
   - `CLIENT_URL=https://your-frontend-domain`
4. Railway will run:
   - Build: `npm install`
   - Start: `npm start`

### Frontend Service

1. Add another Railway service from the same repository and set the root directory to `frontend`.
2. Add environment variable:
   - `VITE_API_URL=https://your-backend-domain/api`
3. Use:
   - Build command: `npm install && npm run build`
   - Start command: `npm run preview -- --host 0.0.0.0 --port $PORT`

## Notes

- Create at least one Admin account from the signup page to start managing projects.
- A task can only be assigned to a user who is already a member of the selected project.
- In production, use a strong `JWT_SECRET` and a MongoDB Atlas database with restricted credentials.
