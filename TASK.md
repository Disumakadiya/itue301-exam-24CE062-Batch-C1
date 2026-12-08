# SET B: MediSlot Clinic Appointment Booking System — Task Tracker

## In Progress
- *(None — all Set B implementation & automated verification tasks complete; ready for manual testing & screenshot capture)*

## Pending (Manual User Verification & Submission)
- [ ] User manual walkthrough in browser & Postman + capturing the 7 submission PDF screenshots (`[RollNo]_SetB_Report.pdf`)
- [ ] User GitHub repository initialization, commits, and submission

## Completed
- [x] Verified local environment (`Node v24.18.0`, `npm 11.16.0`, MongoDB listening on `127.0.0.1:27017`)
- [x] **Step 1**: Project scaffolding & `TASK.md` tracker setup
- [x] **Step 2**: Backend setup (`/backend`), `.env` & `.env.example`, Mongoose schemas (`User`, `Doctor`, `Appointment`) with indexes & `seed.js` (Task 4)
- [x] **Step 3**: Express middleware pipeline (`requestLogger`, `authGuard`, `authorize`, `validateAppointment`, 404 & global `errorHandler`) & 8 REST endpoints at `/api/v1/` (Task 3 & Task 4)
- [x] **Step 4**: In-memory caching (`node-cache` + `X-Cache` header + invalidation) & EventEmitter async reminder (`appointmentEvents`, `reminderListener`) (Task 5)
- [x] **Step 5**: Verified all backend endpoints, validation, 409 clash check, caching MISS/HIT, and async reminder logs
- [x] **Step 6**: React + Vite frontend (`/frontend`) — `AuthContext`, `NavBar`, `ProtectedRoute`, `AppointmentCard`, `LoginPage`, `BookAppointmentPage`, `MyAppointmentsPage`, `DoctorPanel` (Task 1 & Task 2)
- [x] **Step 7**: Measured eager vs lazy-loaded `npm run build` bundle sizes (Task 2) and ran final backend verification after all edits
- [x] **Step 8**: Completed `README.md` with run steps, MongoDB setup, Richardson Maturity Model level, bundle-size table, cache timing table, and scaling analysis
- [x] **Step 9**: Created importable Postman Collection ([MediSlot_SetB.postman_collection.json](file:///c:/Users/DISU%20MAKADIYA/Downloads/AWF%2024CE062/MediSlot_SetB.postman_collection.json)) with auto-saved tokens, IDs, and cache/clash tests
