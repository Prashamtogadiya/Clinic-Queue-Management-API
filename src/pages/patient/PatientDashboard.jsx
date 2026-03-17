import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/authContext";

const shortcuts = [
  {
    label: "Book Appointment",
    description: "Schedule a new clinic visit for today or a future date.",
    path: "/patient/book-appointment",
    color: "bg-sky-50 hover:ring-sky-300",
    iconColor: "text-sky-600",
    icon: "📅",
  },
  {
    label: "My Appointments",
    description: "View all upcoming and past appointments with queue token.",
    path: "/patient/appointments",
    color: "bg-violet-50 hover:ring-violet-300",
    iconColor: "text-violet-600",
    icon: "🗓️",
  },
  {
    label: "My Prescriptions",
    description: "Review medicines and notes prescribed by your doctor.",
    path: "/patient/prescriptions",
    color: "bg-emerald-50 hover:ring-emerald-300",
    iconColor: "text-emerald-600",
    icon: "💊",
  },
  {
    label: "My Reports",
    description: "Access diagnosis, test recommendations, and remarks.",
    path: "/patient/reports",
    color: "bg-amber-50 hover:ring-amber-300",
    iconColor: "text-amber-600",
    icon: "📋",
  },
];

const PatientDashboard = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">
          Welcome, {user?.name?.split(" ")[0] || "Patient"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Select a section below to manage your clinic activities.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {shortcuts.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`block rounded-3xl p-6 ring-1 ring-slate-200 shadow-sm transition hover:shadow-md hover:ring-2 ${item.color}`}
          >
            <span className={`text-3xl ${item.iconColor}`}>{item.icon}</span>
            <p className="mt-4 text-base font-semibold text-slate-900">{item.label}</p>
            <p className="mt-1 text-sm text-slate-500 leading-relaxed">{item.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default PatientDashboard;
