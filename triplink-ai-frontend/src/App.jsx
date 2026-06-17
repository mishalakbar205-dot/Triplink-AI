import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import OtpPage from './pages/auth/OtpPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import InterestsPage from './pages/onboarding/InterestsPage';
import PreferencesPage from './pages/onboarding/PreferencesPage';

// Layout & Protected Components
import AppLayout from './components/layout/AppLayout';
import ProtectedRoute from './components/auth/ProtectedRoute';
import HomePage from './pages/HomePage';
import DiscoverPage from './pages/DiscoverPage';
import PlannerPage from './pages/PlannerPage';
import MyTripsPage from './pages/MyTripsPage';
import TripDetailsPage from './pages/TripDetailsPage';
import PlaceDetailPage from './pages/PlaceDetailPage';
import RoutePage from './pages/RoutePage';
import CompanionProfilePage from './pages/CompanionProfilePage';
import ChatPage from './pages/ChatPage';
import DiaryPage from './pages/DiaryPage';
import ProfilePage from './pages/ProfilePage';
import FullMapPage from './pages/FullMapPage';
import HelpPage from './pages/HelpPage';

// Admin Components
import AdminLayout from './components/layout/AdminLayout';
import AdminProtectedRoute from './components/auth/AdminProtectedRoute';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';

function App() {
  return (
    <>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/otp" element={<OtpPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/trip/setup" element={<Navigate to="/planner" replace />} />
        
        {/* Onboarding Routes */}
        <Route path="/onboarding/interests" element={<InterestsPage />} />
        <Route path="/onboarding/preferences" element={<PreferencesPage />} />

        {/* Publicly Accessible Dashboard-Style Routes */}
        <Route element={<AppLayout />}>
          <Route path="/discover" element={<DiscoverPage />} />
          <Route path="/place/:id" element={<PlaceDetailPage />} />
        </Route>

        {/* Protected Dashboard Routes wrapped in AppLayout */}
        <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
          <Route path="/home" element={<HomePage />} />
          <Route path="/planner" element={<PlannerPage />} />
          <Route path="/trips" element={<MyTripsPage />} />
          <Route path="/trips/:id" element={<TripDetailsPage />} />
          <Route path="/place/:id/route" element={<RoutePage />} />
          <Route path="/companion/:id" element={<CompanionProfilePage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/chat/:id" element={<ChatPage />} />
          <Route path="/diary" element={<DiaryPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/trips/:id/map/:day" element={<FullMapPage />} />
          <Route path="/help" element={<HelpPage />} />
          <Route path="/settings" element={<div className="p-8">Settings Page</div>} />
        </Route>

        {/* Admin Dashboard Routes */}
        <Route element={<AdminProtectedRoute><AdminLayout /></AdminProtectedRoute>}>
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/users" element={<AdminUsersPage />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
