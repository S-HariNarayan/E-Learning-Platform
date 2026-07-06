import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { getMe } from './store/slices/authSlice';
import { initTheme } from './store/slices/themeSlice';

import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import ProtectedRoute from './components/common/ProtectedRoute';
import Spinner from './components/common/Spinner';

import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import CourseList from './pages/CourseList';
import CourseDetail from './pages/CourseDetail';
import LearnPage from './pages/LearnPage';
import QuizPage from './pages/QuizPage';
import CertificatePage from './pages/CertificatePage';
import VerifyCertificate from './pages/VerifyCertificate';
import ProfilePage from './pages/ProfilePage';
import PaymentPage from './pages/PaymentPage';
import LeaderboardPage from './pages/LeaderboardPage';

import StudentDashboard from './pages/student/Dashboard';
import InstructorDashboard from './pages/instructor/Dashboard';
import CreateCourse from './pages/instructor/CreateCourse';
import EditCourse from './pages/instructor/EditCourse';
import CourseStudents from './pages/instructor/CourseStudents';

import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import AdminCourses from './pages/admin/Courses';
import AdminCategories from './pages/admin/Categories';

import AIAssistant from './components/common/AIAssistant';

export default function App() {
  const dispatch = useDispatch();
  const { initialized } = useSelector((s) => s.auth);

  useEffect(() => {
    dispatch(initTheme());
    if (localStorage.getItem('token')) dispatch(getMe());
    else dispatch({ type: 'auth/getMe/rejected' });
  }, [dispatch]);

  if (!initialized && localStorage.getItem('token')) return <Spinner fullScreen />;

  return (
    <BrowserRouter>
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/courses" element={<CourseList />} />
            <Route path="/courses/:id" element={<CourseDetail />} />
            <Route path="/verify/:certId" element={<VerifyCertificate />} />
            <Route path="/leaderboard" element={<LeaderboardPage />} />

            <Route element={<ProtectedRoute />}>
              <Route path="/learn/:courseId" element={<LearnPage />} />
              <Route path="/quiz/:quizId" element={<QuizPage />} />
              <Route path="/certificates" element={<CertificatePage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/payment/:courseId" element={<PaymentPage />} />
            </Route>

            <Route element={<ProtectedRoute role="student" />}>
              <Route path="/dashboard" element={<StudentDashboard />} />
            </Route>

            <Route element={<ProtectedRoute role="instructor" />}>
              <Route path="/instructor/dashboard" element={<InstructorDashboard />} />
              <Route path="/instructor/courses/create" element={<CreateCourse />} />
              <Route path="/instructor/courses/:id/edit" element={<EditCourse />} />
              <Route path="/instructor/courses/:id/students" element={<CourseStudents />} />
            </Route>

            <Route element={<ProtectedRoute role="admin" />}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<AdminUsers />} />
              <Route path="/admin/courses" element={<AdminCourses />} />
              <Route path="/admin/categories" element={<AdminCategories />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
        <AIAssistant />
      </div>
    </BrowserRouter>
  );
}
