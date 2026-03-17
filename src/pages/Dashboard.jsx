import React from "react";
import { useAuth } from "../context/authContext";
import AdminDashboard from "./AdminDashboard";
import DoctorDashboard from "./DoctorDashboard";
import PatientDashboard from "./PatientDashboard";
import ReceptionistDashboard from "./ReceptionistDashboard";

const dashboards = {
  admin: AdminDashboard,
  doctor: DoctorDashboard,
  patient: PatientDashboard,
  receptionist: ReceptionistDashboard,
};

const Dashboard = () => {
  const { user } = useAuth();
  const RoleDashboard = dashboards[user?.role];

  if (!RoleDashboard) {
    return null;
  }

  return <RoleDashboard />;
};

export default Dashboard;