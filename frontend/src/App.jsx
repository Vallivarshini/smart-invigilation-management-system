import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { setCredentials, logout, setLoading } from './redux/slices/authSlice.js';
import { authService } from './services/auth.service.js';
import AuthLayout from './layouts/AuthLayout.jsx';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Unauthorized from './pages/Unauthorized.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import TeacherList from './pages/TeacherList.jsx';
import TeacherForm from './pages/TeacherForm.jsx';
import DepartmentList from './pages/DepartmentList.jsx';
import RoomList from './pages/RoomList.jsx';
import ExamList from './pages/ExamList.jsx';
import AssignmentList from './pages/AssignmentList.jsx';
import LeaveList from './pages/LeaveList.jsx';
import MyDuties from './pages/MyDuties.jsx';

export const App = () => {
  const dispatch = useDispatch();
  const { isLoading } = useSelector((state) => state.auth);

  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        dispatch(setLoading(false));
        return;
      }

      dispatch(setLoading(true));
      try {
        const response = await authService.getCurrentUser();
        dispatch(setCredentials({
          user: response.data.user,
          token
        }));
      } catch (error) {
        // Axios interceptor will also dispatch logout on 401
        dispatch(logout());
      } finally {
        dispatch(setLoading(false));
      }
    };

    restoreSession();
  }, [dispatch]);

  if (isLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-500 border-t-transparent"></div>
          <p className="text-sm font-medium text-slate-500">Initializing system...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        {/* Public Auth Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
        </Route>

        {/* Protected Dashboard Routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          
          {/* Teacher management pages (restricted to Admin/HOD) */}
          <Route 
            path="teachers" 
            element={
              <ProtectedRoute allowedRoles={['Admin', 'HOD']}>
                <TeacherList />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="teachers/add" 
            element={
              <ProtectedRoute allowedRoles={['Admin', 'HOD']}>
                <TeacherForm />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="teachers/edit/:id" 
            element={
              <ProtectedRoute allowedRoles={['Admin', 'HOD']}>
                <TeacherForm />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="departments" 
            element={
              <ProtectedRoute allowedRoles={['Admin', 'HOD']}>
                <DepartmentList />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="rooms" 
            element={
              <ProtectedRoute allowedRoles={['Admin', 'HOD']}>
                <RoomList />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="exams" 
            element={
              <ProtectedRoute allowedRoles={['Admin', 'HOD']}>
                <ExamList />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="assignments" 
            element={
              <ProtectedRoute allowedRoles={['Admin', 'HOD']}>
                <AssignmentList />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="leaves" 
            element={
              <ProtectedRoute allowedRoles={['Admin', 'HOD', 'Teacher']}>
                <LeaveList />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="my-duties" 
            element={
              <ProtectedRoute allowedRoles={['Teacher']}>
                <MyDuties />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="profile" 
            element={
              <div className="bg-white border border-slate-200 p-8 rounded-2xl shadow-sm">
                <h1 className="text-xl font-bold text-slate-900">User Profile</h1>
                <p className="text-sm text-slate-500 mt-2">Placeholder for user profile settings.</p>
              </div>
            } 
          />
          <Route 
            path="settings" 
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <div className="bg-white border border-slate-200 p-8 rounded-2xl shadow-sm">
                  <h1 className="text-xl font-bold text-slate-900">System Settings</h1>
                  <p className="text-sm text-slate-500 mt-2">Placeholder for global invigilation system configurations.</p>
                </div>
              </ProtectedRoute>
            } 
          />
        </Route>

        {/* Error Pages */}
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
};

export default App;
