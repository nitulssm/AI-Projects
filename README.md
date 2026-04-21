# Expense & Budget Tracker

React frontend with Node.js backend serving a simple expense API.

## Setup

1. Install dependencies:
   ```bash
   npm run install:all
   ```

2. Run development servers:
   ```bash
   npm run dev
   ```

3. Open the React app in your browser at `http://localhost:5173`.

## Backend

- Server: `backend/index.js`
- API route: `GET /api/expenses`

## Frontend

- App: `frontend/src/App.jsx`
- Vite config proxy: forwards `/api` to backend
