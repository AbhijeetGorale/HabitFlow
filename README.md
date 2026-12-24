# HabitFlow – Habit Tracking Web Application (MERN Stack)

HabitFlow is a full-stack habit tracker. Users create an account, add daily habits, tick them off each day, and see their current and longest streaks. Each user's habits are private to their own account.

**Problem it solves:** building a habit is easier when you can see your streak. HabitFlow keeps check-ins in one place and calculates streaks automatically.

**Author:** Abhijeet Gorale

## Features

- Register and log in with email and password (passwords hashed with bcrypt, login via JWT)
- Create, view, edit and delete habits
- Tick a habit off for today (tick again to undo)
- Streaks: current streak, longest streak, "done today" status
- Dashboard stats: total habits, done today, best current streak, longest streak ever
- Private data: every habit belongs to one user and other users cannot read, edit or delete it
- Validation on both the client and the server, with clear error messages
- Central error handling on the API (400, 401, 404, 500 and invalid ids)
- Automated tests for the streak logic and the API

## Technologies Used

| Layer | Technology |
|---|---|
| Database | MongoDB (MongoDB Atlas) with Mongoose |
| Backend | Node.js, Express.js 5 |
| Frontend | React (Vite), React Router, Axios |
| Auth and validation | JSON Web Tokens, bcryptjs, express-validator |
| Testing | Jest, Supertest |
| Dev tools | VS Code, Code0 extension, Thunder Client, Git and GitHub |

## Application Architecture

```
HabitFlow/
├── client/                      React app (Vite)
│   └── src/
│       ├── components/          HabitForm, HabitItem, ProtectedRoute
│       ├── context/             AuthContext (login state)
│       ├── pages/               Login, Register, Dashboard
│       ├── services/            api.js (axios + token + error messages)
│       ├── App.jsx              routes
│       └── main.jsx
├── server/                      Express API
│   ├── src/
│   │   ├── config/              db.js (MongoDB connection)
│   │   ├── controllers/         authController, habitController
│   │   ├── middleware/          auth (JWT), validate, errorHandler
│   │   ├── models/              User, Habit (Mongoose schemas)
│   │   ├── routes/              authRoutes, habitRoutes
│   │   ├── utils/               AppError, streak calculation
│   │   ├── app.js               Express app
│   │   └── server.js            starts the server
│   └── tests/                   streak.test.js, api.test.js
└── docs/screenshots/
```

**How a request flows:** React page → `api.js` (adds the token) → Express route → validation → `protect` middleware (checks the JWT) → controller → Mongoose model → MongoDB. Errors anywhere are sent to `errorHandler`, which returns one consistent JSON format.

**Data model:** a `User` has a name, a unique email and a hashed password. A `Habit` belongs to a user (`user` id) and stores its `completedDates` as an array of `YYYY-MM-DD` strings. Streaks are calculated from those dates on each request, so they are never stored and cannot go out of date.

### API endpoints

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Create an account | No |
| POST | `/api/auth/login` | Log in | No |
| GET | `/api/auth/me` | Current user | Yes |
| GET | `/api/habits` | List my habits | Yes |
| POST | `/api/habits` | Create a habit | Yes |
| PUT | `/api/habits/:id` | Edit a habit | Yes |
| DELETE | `/api/habits/:id` | Delete a habit | Yes |
| POST | `/api/habits/:id/toggle` | Tick or untick a day (default: today) | Yes |
| GET | `/api/habits/stats` | Dashboard statistics | Yes |

## Setup and Installation

**Requirements:** Node.js 20.19 or newer, Git, and a free MongoDB Atlas cluster.

1. Clone the repository:

```bash
git clone https://github.com/AbhijeetGorale/HabitFlow.git
cd HabitFlow
```

2. Set up the server:

```bash
cd server
npm install
```

Create `server/.env` (copy `server/.env.example`) and fill in your values:

```
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
CLIENT_URL=http://localhost:5173
```

In MongoDB Atlas, allow your IP address under **Network Access**, otherwise the server cannot connect.

3. Set up the client:

```bash
cd ../client
npm install
```

Create `client/.env` (copy `client/.env.example`):

```
VITE_API_URL=http://localhost:5000/api
```

## Running the Application

Use two terminals.

```bash
# Terminal 1: API on http://localhost:5000
cd server
npm run dev

# Terminal 2: React app on http://localhost:5173
cd client
npm run dev
```

Open http://localhost:5173, create an account, and add your first habit.

### Running the tests

```bash
cd server
npm test
```

The tests include 12 unit tests for the streak logic and 22 API tests (auth, habits, validation, and privacy between users). The API tests use a separate database named `habitflow_test` on the same Atlas cluster and delete it afterwards, so real data is never touched.

## Screenshots

| Login | Dashboard |
|---|---|
| ![Login](docs/screenshots/login.png) | ![Dashboard](docs/screenshots/dashboard.png) |

| Validation error | Test results |
|---|---|
| ![Validation error](docs/screenshots/validation-error.png) | ![Tests](docs/screenshots/tests.png) |


## AI Development Experience

I used the **Code0 (CodeZero) VS Code extension**, with GitHub Copilot as its AI provider, to understand code, review it, and think through test cases while building HabitFlow. I treated its answers as suggestions: I checked each one against the code or by running it myself.

**Other AI use:** I also used a general-purpose AI chat assistant for planning the project and for step-by-step guidance on setup and code. I ran, tested and reviewed everything that went into the project and can explain each file.

## Code0 Usage Log

### 1. Understanding the database connection (`db.js`)
- **How Code0 helped:** explained that `connectDB()` reads `MONGO_URI`, connects with Mongoose, logs on success, and calls `process.exit(1)` on failure.
- **What I verified:** read the file line by line against the explanation and ran the server to see `MongoDB connected`.
- **Outcome:** I understand why the app stops when there is no database.

### 2. Understanding the custom error class (`AppError.js`)
- **How Code0 helped:** explained that `AppError` extends `Error` and carries an HTTP status code, and pointed out that it has no default status code.
- **What I verified:** confirmed in the code that the constructor takes `(message, statusCode)` with no default. My first question was answered about the wrong file because another file was open, so I asked again with the full file path.
- **Outcome:** every `throw new AppError(...)` passes a status code, which the error handler turns into the HTTP response.

### 3. Checking the streak logic (`streak.js`)
- **How Code0 helped:** explained each helper and suggested three test cases for `calculateCurrentStreak`, including one where today is not done yet.
- **What I verified:** worked out all three cases by hand and they matched. I also noted that dates use UTC, which can affect users in India shortly after midnight.
- **Outcome:** the cases became automated tests in `server/tests/streak.test.js`, and the UTC point is listed under Known Limitations.

### 4. Reviewing access control in the habit controller
- **How Code0 helped:** confirmed that every query filters by `req.user._id` and that `findOwnedHabit` matches both the habit id and its owner, returning 404 for someone else's habit. It also noticed that the habit routes were not mounted yet, which I then fixed.
- **What I verified:** registered a second user and tried to edit the first user's habit with the second user's token. The API returned 404 "Habit not found" and the habit was unchanged. I then wrote automated tests for the same cases.
- **Outcome:** habits are private per user, and this is covered by tests.

## Known Limitations

- **Dates use UTC.** A check-in made shortly after midnight in India (before 5:30 AM IST) may count for the previous day.
- No password reset, email verification or account deletion.
- The login token is stored in the browser's `localStorage`, which is simple but not the most secure option. An httpOnly cookie would be safer.
- No rate limiting on the login and register endpoints.
- The habit list has no pagination or search, so it is meant for a small number of habits.
- The API tests need network access to MongoDB Atlas, so they fail if your IP address is not on the Atlas allow list.
- The app has not been deployed. It runs locally.