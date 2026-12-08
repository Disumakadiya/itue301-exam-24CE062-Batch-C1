# MediSlot — Clinic Appointment Booking System (SET B)

Full-stack appointment booking and management platform for MediSlot multi-speciality clinic, built with React (Vite), Express.js, and MongoDB (Mongoose).

## Project Structure

```text
.
├── backend/
│   ├── events/appointmentEvents.js
│   ├── listeners/reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── notFoundHandler.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   ├── utils/cache.js
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx
│   │   │   ├── NavBar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── BookAppointmentPage.jsx
│   │   │   ├── DoctorPanel.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── MyAppointmentsPage.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .env.example
├── .gitignore
├── README.md
└── TASK.md
```

---

## MongoDB Setup Steps

1. Ensure MongoDB Community Server (or MongoDB Atlas) is running locally on `mongodb://127.0.0.1:27017` (or copy your Atlas connection string).
2. Create `backend/.env` from `backend/.env.example`:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/medislot
   JWT_SECRET=your_super_secret_jwt_key_here
   PORT=5000
   ```
3. Seed sample doctors (including 1 unavailable doctor) and test login accounts:
   ```bash
   cd backend
   npm run seed
   ```
   Seeded accounts (`password123`):
   - **Patient**: `patient@medislot.com` (`role: "patient"`)
   - **Doctor**: `doctor@medislot.com` (`role: "doctor"`)
   - **Admin**: `admin@medislot.com` (`role: "admin"`)

---

## Run Instructions

### Backend (`/backend`)
```bash
cd backend
npm install
# Configure backend/.env (see .env.example)
npm run seed
npm start
# or: node server.js
```
The API listens on `http://localhost:5000` (base path `/api/v1`).

### Frontend (`/frontend`)
```bash
cd frontend
npm install
# Create frontend/.env with: VITE_API_URL=http://localhost:5000/api/v1
npm run dev
```
The React app runs at `http://localhost:5173`. To verify production chunks:
```bash
npm run build
```

---

## Task 2: Lazy Loading Bundle Size Measurement

Measured using `npm run build` (`vite build`) in `/frontend`:

| Build Configuration | Main JS Bundle (`dist/assets/index-*.js`) | Gzipped Size | Separate `DoctorPanel` Chunk |
| --- | --- | --- | --- |
| **Before** (eager import of `DoctorPanel`) | `180.75 kB` | `57.79 kB` | None (bundled in main JS) |
| **After** (`React.lazy` + `Suspense` for `DoctorPanel`) | `178.84 kB` | `57.68 kB` | `3.27 kB` (`1.31 kB` gzip) |

---

## Task 3: Richardson Maturity Model Assessment

**Level Reached: Level 2 (Resources + HTTP Verbs + Semantic Status Codes)**

The API exposes distinct resource URIs (`/api/v1/auth`, `/api/v1/doctors`, `/api/v1/appointments`) and uses standard HTTP verbs (`GET`, `POST`, `PATCH`) with meaningful status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not implement Level 3 because JSON responses return resource data directly without embedded HATEOAS hypermedia links (`_links`).

---

## Task 5(b): `GET /api/v1/doctors` Cache Response-Time Evidence

Measured across 3 cache `MISS` requests (after startup and `PATCH /api/v1/doctors/:id` invalidations) and 3 cache `HIT` requests (`X-Cache: MISS` vs `X-Cache: HIT` from server `requestLogger` timings):

| Run | Cache `MISS` (ms) | Cache `HIT` (ms) |
| --- | --- | --- |
| Run 1 | 6.73 | 1.43 |
| Run 2 | 2.91 | 0.72 |
| Run 3 | 2.76 | 0.56 |
| **Average** | **4.13 ms** | **0.90 ms** |

**Interpretation:** Cache hits skip the MongoDB query and network/deserialization round-trip by reading directly from in-memory `node-cache`, cutting server response time by ~78% (~4.6× faster). *(Note: Re-record your own Postman client round-trip times when capturing the Postman screenshots for the submission PDF.)*

---

## Task 5(d): Scaling Analysis (3 Instances Behind a Load Balancer)

Running 3 backend instances behind a load balancer breaks stateful in-process components because requests from users hit different processes with isolated memory. First, `node-cache` becomes inconsistent across instances (invalidating on Instance A leaves stale doctor availability on Instances B and C), so it must be replaced with a shared external cache such as **Redis**. Second, an in-process `EventEmitter` loses background reminder jobs if an instance crashes or restarts mid-delay, so it should be replaced with a durable message queue/broker like **BullMQ (Redis) or RabbitMQ**. Third, the read-then-write slot-clash check (`findOne` followed by `create`) suffers from race conditions when two patients book the same slot on different instances simultaneously; this requires a **MongoDB partial unique index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` where `status !== 'cancelled'` (or a distributed lock/transaction) so the database enforces atomicity. Moving cache, job state, and concurrency locks out of Node.js memory into shared external stores keeps each backend instance completely **stateless** and horizontally scalable.
