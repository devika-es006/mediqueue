# 🏥 MediQueue — Hospital Appointment & Queue Management System

A full-stack MERN application (MongoDB, Express, React, Node) with Redis caching,
Socket.IO real-time updates, and a lightweight AI slot-recommendation engine.

## Tech Stack
- **Frontend:** React (Vite), Tailwind CSS, React Router, Axios, React Toastify, Socket.IO client
- **Backend:** Node.js, Express.js (MVC), MongoDB + Mongoose, Redis, Socket.IO, JWT, bcrypt, express-validator

## Project Structure
```
hospital-system/
├── backend/
│   ├── controllers/     # request handlers / business logic entry points
│   ├── models/          # Mongoose schemas (User, Appointment)
│   ├── routes/          # Express routers
│   ├── middlewares/     # auth, role, validation, error handling
│   ├── services/        # queue, slot, and AI recommendation logic (Redis + Mongo)
│   ├── utils/           # token generation, response helpers, async wrapper
│   ├── config/          # MongoDB + Redis connections
│   ├── events/          # internal event bus + event name constants
│   ├── socket/          # Socket.IO server + event bridging
│   ├── validators/      # express-validator chains
│   ├── seed/            # seed script for demo data
│   └── server.js
└── frontend/
    └── src/
        ├── api/          # axios instance with JWT interceptor
        ├── context/      # AuthContext
        ├── hooks/        # useSocket (Socket.IO room + listeners)
        ├── components/   # Sidebar, DashboardLayout, Loader, EmptyState, etc.
        └── pages/
            ├── patient/  doctor/  admin/
```

## Prerequisites
- Node.js 18+
- MongoDB running locally (or a connection string) — `mongodb://127.0.0.1:27017`
- Redis running locally — `redis://127.0.0.1:6379`

## Setup

### 1. Backend
```bash
cd backend
cp .env.example .env       # edit values if needed
npm install
npm run seed                # populates demo doctors, patients, admin, appointments
npm run dev                 # starts on http://localhost:5000
```

### 2. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev                 # starts on http://localhost:5173
```

Open **http://localhost:5173** in your browser.

## Demo Accounts (password: `password123`)
| Role    | Email                       |
|---------|------------------------------|
| Admin   | admin@hospital.com           |
| Doctor  | aisha.rao@hospital.com       |
| Doctor  | vikram.shetty@hospital.com   |
| Patient | anjali.kumar@example.com     |
| Patient | suresh.pillai@example.com    |

## The 7 Required APIs

| # | Method | Endpoint                              | Purpose                          |
|---|--------|----------------------------------------|-----------------------------------|
| 1 | POST   | `/api/appointments`                    | Create appointment + queue entry  |
| 2 | GET    | `/api/queue/:doctorId`                 | Get doctor's live queue (Redis)   |
| 3 | PUT    | `/api/appointments/:id/status`         | Update consultation status        |
| 4 | GET    | `/api/queue/:doctorId/next`            | Peek next patient in queue        |
| 5 | DELETE | `/api/appointments/:id`                | Cancel appointment                |
| 6 | GET    | `/api/slots?doctor_id=&date=`          | Available slots (Redis-cached)    |
| 7 | GET    | `/api/ai/recommendation/:doctorId`     | AI-recommended top 5 slots        |

Supporting endpoints: `/api/auth/*`, `/api/doctors`, `/api/appointments/my`,
`/api/appointments/doctor`, `/api/admin/*`.

## Redis Keys
- `doctor:{doctorId}:queue` — list (LPUSH/RPUSH + LRANGE) of JSON queue entries
- `doctor:{doctorId}:slots:{date}` — SETEX-cached array of available slots (60s TTL)

## Socket.IO Events
`appointment_created`, `appointment_cancelled`, `consultation_completed`,
`next_patient_called`, `queue_updated` — broadcast to the `doctor:<id>` room so
both the doctor's and affected patients' dashboards update instantly.

## Business Logic Implemented
- No double booking (partial unique Mongo index + slot-availability check)
- Sequential queue number generation per doctor/date
- Queue rebuild-from-MongoDB when Redis cache is empty (cache-aside pattern)
- Automatic "next patient" notification when a consultation completes
- Redis cache invalidation on booking/cancellation
- Explainable AI slot recommendation (booking frequency − cancellation rate − congestion)

## API Documentation & Testing
Import `postman_collection.json` into Postman. It includes example requests
for all endpoints with `{{baseUrl}}` and `{{token}}` variables — log in first
to capture a token, then set it as the collection variable.

## Notes
- This project was generated in a sandboxed environment without live MongoDB/Redis/npm
  registry access, so dependencies could not be installed or the servers started here.
  The code has been carefully hand-verified for correctness, but please run
  `npm install` locally and report any issues.
