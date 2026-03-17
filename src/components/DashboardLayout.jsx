import React from "react";
import { useAuth } from "../context/authContext";
import StatusBadge from "./StatusBadge";

const DashboardLayout = ({ title, description, children }) => {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-6 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.25em] text-slate-500">Clinic Queue Management</p>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight">{title}</h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-500">{description}</p>
            </div>

            <div className="grid gap-3 rounded-3xl bg-slate-50 p-4 ring-1 ring-slate-200 sm:min-w-80">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-slate-900">{user?.name}</p>
                  <p className="text-xs text-slate-500">{user?.email}</p>
                </div>
                <StatusBadge value={user?.role || "patient"} />
              </div>

              <div className="grid gap-1 text-sm text-slate-600">
                <p>Clinic: {user?.clinicName || "-"}</p>
                <p>Code: {user?.clinicCode || "-"}</p>
              </div>

              <button
                type="button"
                onClick={logout}
                className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
              >
                Logout
              </button>
            </div>
          </div>
        </header>

        {children}
      </div>
    </div>
  );
};

export default DashboardLayout;