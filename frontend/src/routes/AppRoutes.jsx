import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import CustomerLayout from '../layouts/CustomerLayout';
import AdminLayout from '../layouts/AdminLayout';

// Customer Pages (14)
import HomePage from '../pages/customer/HomePage';
import AboutPage from '../pages/customer/AboutPage';
import ServicesPage from '../pages/customer/ServicesPage';
import ServiceDetailsPage from '../pages/customer/ServiceDetailsPage';
import PricingPage from '../pages/customer/PricingPage';
import GalleryPage from '../pages/customer/GalleryPage';
import TeamPage from '../pages/customer/TeamPage';
import OffersPage from '../pages/customer/OffersPage';
import BookAppointmentPage from '../pages/customer/BookAppointmentPage';
import ContactPage from '../pages/customer/ContactPage';
import CustomerLoginPage from '../pages/customer/CustomerLoginPage';
import CustomerSignupPage from '../pages/customer/CustomerSignupPage';
import CustomerProfilePage from '../pages/customer/CustomerProfilePage';
import MyAppointmentsPage from '../pages/customer/MyAppointmentsPage';
import { useSalon } from '../context/SalonContext';

// Admin Pages (15 + unified login)
import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import AdminBookingsPage from '../pages/admin/AdminBookingsPage';
import AdminCalendarPage from '../pages/admin/AdminCalendarPage';
import AdminCustomersPage from '../pages/admin/AdminCustomersPage';
import AdminServicesPage from '../pages/admin/AdminServicesPage';
import AdminCategoriesPage from '../pages/admin/AdminCategoriesPage';
import AdminStaffPage from '../pages/admin/AdminStaffPage';
import AdminGalleryPage from '../pages/admin/AdminGalleryPage';
import AdminOffersPage from '../pages/admin/AdminOffersPage';
import AdminPaymentsPage from '../pages/admin/AdminPaymentsPage';
import AdminReviewsPage from '../pages/admin/AdminReviewsPage';
import AdminReportsPage from '../pages/admin/AdminReportsPage';
import AdminNotificationsPage from '../pages/admin/AdminNotificationsPage';
import AdminSettingsPage from '../pages/admin/AdminSettingsPage';
import AdminProfilePage from '../pages/admin/AdminProfilePage';

function EntryAuthRoute() {
  const { hasRegisteredAccount, customerUser, adminUser } = useSalon();
  if (adminUser.isLoggedIn) return <Navigate to="/admin" replace />;
  if (customerUser.isLoggedIn) return <Navigate to="/home" replace />;
  return hasRegisteredAccount ? <CustomerLoginPage /> : <CustomerSignupPage />;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* 1. First Visit -> Create Account; Returning / Logout -> Login */}
      <Route path="/" element={<EntryAuthRoute />} />
      <Route path="/login" element={<CustomerLoginPage />} />
      <Route path="/signup" element={<CustomerSignupPage />} />

      {/* 2. Customer Website & Account Routes (Home Page at /home) */}
      <Route element={<CustomerLayout />}>
        <Route path="/home" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/services/:id" element={<ServiceDetailsPage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/team" element={<TeamPage />} />
        <Route path="/offers" element={<OffersPage />} />
        <Route path="/book" element={<BookAppointmentPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/profile" element={<CustomerProfilePage />} />
        <Route path="/my-appointments" element={<MyAppointmentsPage />} />
      </Route>

      {/* Admin Auth redirects to unified Login */}
      <Route path="/admin/login" element={<Navigate to="/" replace />} />

      {/* Admin Dashboard Routes */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboardPage />} />
        <Route path="bookings" element={<AdminBookingsPage />} />
        <Route path="calendar" element={<AdminCalendarPage />} />
        <Route path="customers" element={<AdminCustomersPage />} />
        <Route path="services" element={<AdminServicesPage />} />
        <Route path="categories" element={<AdminCategoriesPage />} />
        <Route path="staff" element={<AdminStaffPage />} />
        <Route path="gallery" element={<AdminGalleryPage />} />
        <Route path="offers" element={<AdminOffersPage />} />
        <Route path="payments" element={<AdminPaymentsPage />} />
        <Route path="reviews" element={<AdminReviewsPage />} />
        <Route path="reports" element={<AdminReportsPage />} />
        <Route path="notifications" element={<AdminNotificationsPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
        <Route path="profile" element={<AdminProfilePage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
