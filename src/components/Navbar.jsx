import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContext";

const navItems = {
  admin: [
    { label: "My Clinic", path: "/admin/clinic" },
    { label: "Users", path: "/admin/users" },
  ],
  patient: [
    { label: "Dashboard", path: "/patient/dashboard" },
    { label: "Book Appointment", path: "/patient/book-appointment" },
    { label: "My Appointments", path: "/patient/appointments" },
    { label: "My Prescriptions", path: "/patient/prescriptions" },
    { label: "My Reports", path: "/patient/reports" },
  ],
  receptionist: [
    { label: "Queue", path: "/receptionist/queue" },
    { label: "TV Display", path: "/receptionist/tv-display" },
  ],
  doctor: [
    { label: "Today's Queue", path: "/doctor/queue" },
    { label: "Add Prescription", path: "/doctor/add-prescription" },
    { label: "Add Report", path: "/doctor/add-report" },
  ],
};

const roleBadgeStyle = {
  admin: "bg-slate-900 text-white",
  doctor: "bg-sky-600 text-white",
  receptionist: "bg-amber-500 text-white",
  patient: "bg-emerald-600 text-white",
};

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const items = navItems[user?.role] || [];

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? "bg-slate-900 text-white"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    }`;

  const mobileLinkClass = ({ isActive }) =>
    `block px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? "bg-slate-900 text-white"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    }`;

  return (
    <nav className="sticky top-0 z-50 bg-white shadow-sm border-b border-slate-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <div className="flex shrink-0 items-center gap-3 min-w-0">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold leading-none text-slate-900">
                {user?.clinicName || "Clinic"}
              </p>
              <p className="mt-0.5 text-xs text-slate-400">{user?.clinicCode || ""}</p>
            </div>
            <span
              className={`shrink-0 inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium capitalize ${
                roleBadgeStyle[user?.role] || "bg-slate-100 text-slate-700"
              }`}
            >
              {user?.role}
            </span>
          </div>

          <div className="hidden items-center gap-1 lg:flex">
            {items.map((item) => (
              <NavLink key={item.path} to={item.path} end={false} className={linkClass}>
                {item.label}
              </NavLink>
            ))}
            <button
              type="button"
              onClick={handleLogout}
              className="ml-3 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
            >
              Logout
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            className="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 lg:hidden"
          >
            {menuOpen ? (
              <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            ) : (
              <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
                  clipRule="evenodd"
                />
              </svg>
            )}
          </button>
        </div>

        {menuOpen && (
          <div className="border-t border-slate-100 pb-4 pt-3 lg:hidden">
            <div className="space-y-1">
              {items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={false}
                  onClick={() => setMenuOpen(false)}
                  className={mobileLinkClass}
                >
                  {item.label}
                </NavLink>
              ))}
              <button
                type="button"
                onClick={handleLogout}
                className="block w-full rounded-lg px-4 py-2.5 text-left text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
              >
                Logout
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
