# PairUp — Find Your People. Share Your Passion.

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) application that connects people based on shared hobbies, skills, location, and availability.

## Tech Stack
- **Frontend:** React.js, Vite, CSS, React Router, Axios, Lucide React
- **Backend:** Node.js, Express.js (MVC Architecture)
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT & bcryptjs

## Features
- **Authentication:** Register, Login, Logout, JWT-protected routes, and password hashing.
- **User Profiles:** Profile picture, bio, location, interests, skills, experience level, availability, preferences, and full edit capability.
- **Homepage:** Startup-style landing page with Hero CTAs, live featured activities, 7 popular categories, How It Works, Why Choose PairUp, and Footer.
- **Explore Activities:** Search & filter by category (`Sports`, `Travel`, `Fitness`, `Gaming`, `Learning`, `Music`, `Entertainment`), location, date, and status; join/leave activities; full CRUD for creators.
- **Find a Partner:** Smart compatibility matching ranked by shared interests, location, and availability.
- **Partner Requests:** Send, accept, reject, or cancel requests with duplicate-request protection.
- **Dashboard:** Profile summary, created & joined activities, sent & received requests, and MongoDB-backed notifications.
- **Reviews & Ratings:** Rate and review partners after accepted requests or shared activities.
- **Chat:** Real-time-polled messaging stored in MongoDB between accepted partners.

---

## Setup & Startup Instructions

### 1. Prerequisites
- Node.js (v18+ recommended)
- MongoDB running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas URI)

### 2. Environment Variables
Copy the `.env.example` files if `.env` files are not already configured:
- Backend (`backend/.env.example` -> `backend/.env`):
  ```env
  PORT=5001
  MONGO_URI=mongodb://127.0.0.1:27017/pairup
  JWT_SECRET=your_super_secret_jwt_key_change_in_production
  JWT_EXPIRES_IN=7d
  CLIENT_URL=http://localhost:5173
  ```
- Frontend (`frontend/.env.example` -> `frontend/.env`):
  ```env
  VITE_API_URL=http://localhost:5001/api
  ```

### 3. Install Dependencies
```bash
# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

### 4. Seed Sample Data
Make sure MongoDB is running, then run:
```bash
cd backend
npm run seed
```
Demo account credentials created by seed:
- **Email:** `aarav@pairup.dev`
- **Password:** `password123`

### 5. Run the Application
Open two terminals:
- **Terminal 1 (Backend):**
  ```bash
  cd backend
  npm run dev
  ```
  Backend runs on `http://localhost:5001`.

- **Terminal 2 (Frontend):**
  ```bash
  cd frontend
  npm run dev
  ```
  Frontend runs on `http://localhost:5173`.
