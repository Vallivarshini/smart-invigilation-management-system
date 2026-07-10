# Smart Invigilation Management System

The **Smart Invigilation Management System** automates the allocation of examination invigilation duties for universities and colleges. By transitioning from manual spreadsheets to an automated constraint-based scheduling engine, it resolves scheduling conflicts, balances workloads evenly, respects teacher leaves, and prevents double-bookings.

---

## 🚀 Key Features

1. **Centralized Authentication**: Role-based access control (Admin, HOD, Teacher) with JWT session tokens and "Remember Me" token restoration (1 day standard, 7 days extended).
2. **Teacher Profile Management**: Tracks designation, subject areas, leave dates, session preferences, and workload limits. Includes CSV parsing.
3. **Department & Room Setup**: Registers active departments and examination halls. Automatic room classification triggers standard/large room sizes (capacities $\ge 60$ require two invigilators).
4. **Exam Timetable Scheduler**: Coordinates dates, times, and student numbers. Protects venues against double-bookings and room capacity overruns.
5. **Invigilation Duty Allocation Engine**: Wipes and regenerates assignments using a deterministic, workload-balancing greedy algorithm:
   - Priority: Lowest workload $\rightarrow$ Session preference match $\rightarrow$ Employee ID sort.
   - Respects availability and active leaves automatically.
   - Instantly logs warnings for unallocated/conflicted slots.
6. **Leave Management & Alerts**: Allows teachers to request time off. Approvals dynamically append dates to the teacher's profile and check for assignment overlaps before saving.

---

## 🛠️ Technology Stack

- **Frontend**: React.js, Vite, Tailwind CSS, Redux Toolkit, React Router, React Hook Form, Framer Motion, Lucide Icons.
- **Backend**: Node.js, Express.js.
- **Database**: MongoDB Atlas, Mongoose ODM.
- **Auth & Validation**: JSON Web Tokens (JWT), bcryptjs, express-validator.

---
## 🌐 Live Demo

**Frontend (Vercel):**  
https://smart-invigilation-management-syste.vercel.app/

**Backend API (Render):**  
https://smart-invigilation-management-system-1.onrender.com

## 📂 Folder Structure

```
smart-invigilation/
├── backend/
│   ├── config/              # Database & environment configurations
│   ├── controllers/         # Express endpoint request handlers (MVC)
│   ├── middlewares/         # central error handlers, auth filters, upload configs
│   ├── models/              # Mongoose schemas (User, Teacher, Room, Exam, Assignment, Leave)
│   ├── routes/              # API route maps
│   ├── services/            # Core business & scheduling algorithm services
│   ├── validators/          # express-validator request rules
│   ├── scripts/             # Database seeders and test suites
│   ├── server.js            # Node startup script
│   └── app.js               # Express application wrapper
├── frontend/
│   ├── public/              # Static public assets
│   ├── src/
│   │   ├── components/      # Shared components (Sidebar, ProtectedRoutes, Modals)
│   │   ├── context/         # React Contexts (Toasts, Theme)
│   │   ├── pages/           # Pages (Login, Dashboard, TeacherList, RoomList, ExamList, LeaveList)
│   │   ├── redux/           # Redux Toolkit global store and slices
│   │   ├── services/        # Axios API fetch modules
│   │   ├── App.jsx          # Route manager
│   │   └── main.jsx         # App root entry point
│   ├── vercel.json          # Vercel SPA redirection rule
│   └── vite.config.js       # Vite build configurations
```

---

## ⚙️ Environment Variables

### Backend Configuration (`backend/.env`)
Create a `.env` file inside the `backend` folder:
```ini
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/smart-invigilation
JWT_SECRET=your_super_jwt_secret_key_string
JWT_EXPIRE=1d
JWT_REMEMBER_EXPIRE=7d
CLIENT_URL=http://localhost:5173
```

### Frontend Configuration (`frontend/.env`)
Create a `.env` file inside the `frontend` folder:
```ini
VITE_API_URL=http://localhost:5000/api/v1
```

---

## 🚀 Installation & Local Startup

### Prerequisites
- Node.js (v18+)
- MongoDB database (local or Atlas cluster URI)

### Setup Steps
1. **Clone the Repository** and navigate to the project directory.
2. **Install Dependencies**:
   ```bash
   # Install root and backend dependencies
   cd backend
   npm install

   # Install frontend dependencies
   cd ../frontend
   npm install
   ```
3. **Database Seeding**:
   Populate default test data (1 Admin, 1 HOD, 2 Teachers, 4 Departments, 4 Subjects, 4 Rooms):
   ```bash
   cd ../backend
   npm run seed
   ```
4. **Start Development Servers**:
   - Run Backend: `npm run dev` (starts on port 5000)
   - Run Frontend: `npm run dev` (starts on port 5173)

---

## 🚦 Backend REST API Endpoints

### 🔑 Authentication (`/api/v1/auth`)
* `POST /register` - Register a new user account.
* `POST /login` - Log in (normal or Remember Me).
* `GET /me` - Get profile of the current logged-in user.

### 👩‍🏫 Teachers (`/api/v1/teachers`)
* `GET /` - List teachers (paginated, sorted, searchable).
* `POST /` - Register teacher (Admin/HOD).
* `PUT /:id` - Edit teacher profile (Admin/HOD).
* `DELETE /:id` - Soft-delete teacher record (Admin/HOD).
* `POST /import` - Bulk upload teachers via CSV (Admin/HOD).

### 🏢 Departments (`/api/v1/departments`)
* `GET /` - List departments with dynamic teacher counts.
* `POST /` - Add department (Admin/HOD).
* `PUT /:id` - Edit department (Admin/HOD).
* `DELETE /:id` - Delete department (blocked if teachers/subjects are mapped).

### 🚪 Rooms & Venues (`/api/v1/rooms`)
* `GET /` - List rooms (Active/Inactive filters).
* `POST /` - Add exam room (Admin/HOD; evaluates standard/large status).
* `PUT /:id` - Edit room capacity/floor (Admin/HOD).
* `DELETE /:id` - Remove room (Admin/HOD).

### 📝 Exams (`/api/v1/exams`)
* `GET /` - List exams timetable.
* `POST /` - Add exam (validates room capacity and scheduling overlaps).
* `PUT /:id` - Reschedule exam details (Admin/HOD).
* `DELETE /:id` - Delete exam record (Admin/HOD).
* `POST /import` - Bulk import exam schedules via CSV (Admin/HOD).

### 📅 Assignments (`/api/v1/assignments`)
* `GET /` - List current active duties.
* `POST /generate` - Run allocation engine (Admin/HOD; wipes table and allocates invigilators).

### 🚪 Leave Requests (`/api/v1/leaves`)
* `POST /` - Apply for leaves (Teacher).
* `GET /` - View leave request history.
* `GET /conflicts` - Audit assignment overlaps for dates (Admin/HOD).
* `PUT /:id/status` - Approve or reject leave request (Admin/HOD).

---

## 🌐 Production Deployment Guide

### Backend: Render
1. Create a **Web Service** on Render connected to your repository.
2. Root Directory: `backend`
3. Build Command: `npm install`
4. Start Command: `npm start`
5. Configure Environment Variables in the Render dashboard:
   - `MONGODB_URI`, `JWT_SECRET`, `NODE_ENV=production`, `CLIENT_URL` (set to your Vercel URL).

### Frontend: Vercel
1. Create a **Project** on Vercel connected to your repository.
2. Root Directory: `frontend`
3. Framework Preset: **Vite**
4. Configure Environment Variables:
   - `VITE_API_URL` (set to your Render service API URL `/api/v1`).
5. Vercel automatically reads the `vercel.json` rewrite file to manage routing correctly.
