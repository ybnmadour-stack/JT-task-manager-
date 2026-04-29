# JT Task Manager

A greyscale glass-style React + Express + SQLite task manager.

## What is included

- React frontend using Vite
- Express backend API
- SQLite database setup
- Register and login with JWT authentication
- Add, view, complete, and delete tasks
- Due dates stored as `due_date` in SQLite
- Dashboard calendar preview
- Full calendar page with previous/next month controls
- Overdue, due today, upcoming, completed, and no-date labels
- Render backend deployment file included: `render.yaml`

## Project structure

```txt
task-manager-react/
  Backend/
    config/db.js              SQLite connection, tables, migrations, task functions
    middleware/authMiddleware.js
    routes/authRoutes.js      Register/login routes
    routes/taskRoutes.js      CRUD task routes
    server.js                 Express server
    .env.example              Backend environment variables
  src/
    components/TaskCard.jsx
    components/Navbar/Navbar.jsx
    pages/AddTask.jsx
    pages/Calendar.jsx
    pages/TaskDetails.jsx
    pages/TaskList.jsx
    pages/Auth/Login.jsx
    pages/Auth/Register.jsx
    pages/Home/Home.jsx
    services/api.js
    utils/dateUtils.js
    App.jsx
    App.css
  .env.example                Frontend API URL
  render.yaml                 Render backend deploy config
```

## Run backend locally

```bash
cd Backend
npm install
copy .env.example .env
npm run dev
```

Backend runs on:

```txt
http://localhost:5000
```

## Run frontend locally

Open a second terminal:

```bash
npm install
copy .env.example .env
npm run dev
```

Frontend runs on:

```txt
http://localhost:5173
```

## Important database notes

The SQLite database is created automatically when the backend starts.

The task table includes:

```sql
id INTEGER PRIMARY KEY AUTOINCREMENT,
title TEXT NOT NULL,
description TEXT,
due_date TEXT,
completed INTEGER DEFAULT 0,
user_id INTEGER NOT NULL,
created_at TEXT DEFAULT CURRENT_TIMESTAMP,
updated_at TEXT DEFAULT CURRENT_TIMESTAMP
```

If your old database had no `due_date` column, this version automatically adds it on startup.

## Deploy notes

### Backend on Render

Use the included `render.yaml`. After deployment, set:

```txt
FRONTEND_URL=https://your-frontend-link.vercel.app
SQLITE_FILE=/opt/render/project/src/Backend/data/database.sqlite
```

### Frontend on Vercel/Netlify

Set this environment variable:

```txt
VITE_API_URL=https://your-render-backend.onrender.com/api
```

Then deploy the frontend folder.
