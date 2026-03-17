import React from "react";
import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/authContext";
import ClinicPage from "./pages/admin/ClinicPage";
import UsersPage from "./pages/admin/UsersPage";
import AddPrescriptionPage from "./pages/doctor/AddPrescriptionPage";
import AddReportPage from "./pages/doctor/AddReportPage";
import DoctorQueue from "./pages/doctor/DoctorQueue";
import Login from "./pages/Login";
import AppointmentDetail from "./pages/patient/AppointmentDetail";
import BookAppointment from "./pages/patient/BookAppointment";
import MyAppointments from "./pages/patient/MyAppointments";
import MyPrescriptions from "./pages/patient/MyPrescriptions";
import MyReports from "./pages/patient/MyReports";
import PatientDashboard from "./pages/patient/PatientDashboard";
import QueuePage from "./pages/receptionist/QueuePage";
import TVDisplayPage from "./pages/receptionist/TVDisplayPage";

const defaultPaths = {
  admin: "/admin/clinic",
  patient: "/patient/dashboard",
  receptionist: "/receptionist/queue",
  doctor: "/doctor/queue",
};

const RoleRedirect = () => {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={defaultPaths[user?.role] ?? "/login"} replace />;
};

const RoleLayout = () => (
  <div className="min-h-screen bg-slate-100">
    <Navbar />
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <Outlet />
    </main>
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <RoleLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="clinic" replace />} />
          <Route path="clinic" element={<ClinicPage />} />
          <Route path="users" element={<UsersPage />} />
        </Route>

        <Route
          path="/patient"
          element={
            <ProtectedRoute allowedRoles={["patient"]}>
              <RoleLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<PatientDashboard />} />
          <Route path="book-appointment" element={<BookAppointment />} />
          <Route path="appointments" element={<MyAppointments />} />
          <Route path="appointments/:id" element={<AppointmentDetail />} />
          <Route path="prescriptions" element={<MyPrescriptions />} />
          <Route path="reports" element={<MyReports />} />
        </Route>

        <Route
          path="/receptionist"
          element={
            <ProtectedRoute allowedRoles={["receptionist"]}>
              <RoleLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="queue" replace />} />
          <Route path="queue" element={<QueuePage />} />
          <Route path="tv-display" element={<TVDisplayPage />} />
        </Route>

        <Route
          path="/doctor"
          element={
            <ProtectedRoute allowedRoles={["doctor"]}>
              <RoleLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="queue" replace />} />
          <Route path="queue" element={<DoctorQueue />} />
          <Route path="add-prescription" element={<AddPrescriptionPage />} />
          <Route path="add-prescription/:appointmentId" element={<AddPrescriptionPage />} />
          <Route path="add-report" element={<AddReportPage />} />
          <Route path="add-report/:appointmentId" element={<AddReportPage />} />
        </Route>

        <Route path="/" element={<RoleRedirect />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
