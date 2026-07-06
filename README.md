# Smart E-Learning Platform

A full-stack MERN e-learning platform with role-based access, course management, quizzes, certificates, gamification, and smart recommendations.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite, Tailwind CSS, Redux Toolkit, React Router v6 |
| Backend | Node.js, Express.js (MVC) |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs + role-based middleware |
| File Uploads | Multer (local) / Cloudinary (production) |
| PDF | PDFKit (certificate generation) |

## Features

### Student
- Browse, search & filter courses (category, price, difficulty, rating)
- Enroll in free courses / purchase paid courses (Razorpay placeholder)
- Watch video lessons + download PDF notes
- Track progress per course (% completed)
- Attempt auto-graded quizzes + view results
- Rate & review courses
- Discussion forum (ask questions, reply, upvote)
- Gamification: points, badges, leaderboard
- Certificate generation + PDF download with unique ID
- Certificate verification page
- Smart course recommendations

### Instructor
- Create & manage courses (title, description, price, category, difficulty, thumbnail)
- Add sections + lessons (video URL or file upload + PDF notes)
- Create quizzes with multiple-choice questions
- View enrolled students + progress
- Submit courses for admin review
- Instructor dashboard with analytics

### Admin
- Dashboard with platform stats (users, courses, enrollments, revenue)
- Approve / reject courses before publishing
- Manage users (block/unblock, delete)
- Manage categories (create, delete)
- Leaderboard view

## Project Structure

```
smart-elearning/
├── backend/
│   ├── config/          # DB + Cloudinary config
│   ├── controllers/     # Business logic
│   ├── middleware/       # Auth, error handler, validation
│   ├── models/          # Mongoose schemas
│   ├── routes/          # Express routers
│   ├── uploads/         # Local file storage
│   ├── seed.js          # Database seeder
│   └── server.js        # Entry point
└── frontend/
    └── src/
        ├── api/         # Axios instance + service functions
        ├── components/  # Reusable UI components
        ├── pages/       # Route-level page components
        │   ├── student/
        │   ├── instructor/
        │   └── admin/
        └── store/       # Redux slices
```

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### 1. Clone & Install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Backend

Edit `backend/.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/smart_elearning
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173

# Optional: Cloudinary (for production file uploads)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### 3. Seed Database

```bash
cd backend
node seed.js
```

This creates demo accounts:
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@demo.com | admin123 |
| Instructor | instructor@demo.com | instructor123 |
| Student | student@demo.com | student123 |

### 4. Run Development Servers

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current user |
| GET | /api/courses | List courses (with filters) |
| POST | /api/courses | Create course (instructor) |
| POST | /api/enrollments/:courseId | Enroll in course |
| PUT | /api/enrollments/:courseId/progress | Update lesson progress |
| GET | /api/quizzes/course/:courseId | Get course quizzes |
| POST | /api/quizzes/:id/submit | Submit quiz |
| GET | /api/certificates/my | Get my certificates |
| GET | /api/certificates/:id/download | Download certificate PDF |
| GET | /api/certificates/verify/:certId | Verify certificate |
| GET | /api/recommendations | Get personalized recommendations |
| GET | /api/admin/stats | Admin dashboard stats |
| PUT | /api/admin/courses/:id/approve | Approve course |

## Payment Integration

The payment system uses a placeholder. To integrate Razorpay:

1. Install: `npm install razorpay`
2. Add keys to `.env`: `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`
3. Update `backend/controllers/paymentController.js` with actual Razorpay order creation
4. Add Razorpay checkout script to `frontend/index.html`

## Deployment

### Backend (Railway / Render)
1. Set environment variables in dashboard
2. Set `NODE_ENV=production`
3. Deploy from GitHub

### Frontend (Vercel / Netlify)
1. Set `VITE_API_URL` if not using proxy
2. Update `vite.config.js` proxy target for production
3. Deploy from GitHub

### MongoDB Atlas
1. Create cluster at mongodb.com/atlas
2. Update `MONGO_URI` with Atlas connection string
3. Whitelist deployment server IP
