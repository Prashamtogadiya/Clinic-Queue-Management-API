import React, { useEffect, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import SectionCard from "../components/SectionCard";
import StatusBadge from "../components/StatusBadge";
import { adminService } from "../services/cmsServices";
import { formatDateTime, getErrorMessage, safeArray, summarizeClinic } from "../utils/cms";

const initialForm = {
  name: "",
  email: "",
  password: "",
  role: "doctor",
  phone: "",
};

const AdminDashboard = () => {
  const [clinic, setClinic] = useState(null);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    const loadAdminData = async () => {
      setLoading(true);
      setError("");

      try {
        const [clinicResponse, usersResponse] = await Promise.all([adminService.getClinic(), adminService.getUsers()]);

        if (ignore) {
          return;
        }

        setClinic(clinicResponse);
        setUsers(safeArray(usersResponse));
      } catch (loadError) {
        if (!ignore) {
          setError(getErrorMessage(loadError, "Unable to load admin data."));
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    void loadAdminData();

    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setFeedback("");

    try {
      await adminService.createUser({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
        phone: form.phone.trim(),
      });

      setFeedback(`${form.role} created successfully.`);
      setForm(initialForm);
      setReloadKey((value) => value + 1);
    } catch (submitError) {
      setError(getErrorMessage(submitError, "Unable to create user."));
    } finally {
      setSubmitting(false);
    }
  };

  const clinicStats = summarizeClinic(clinic, users);

  return (
    <DashboardLayout
      title="Admin Dashboard"
      description="Manage clinic-level users, review clinic counts, and create new doctors, receptionists, and patients for your assigned clinic."
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {clinicStats.map((item) => (
          <article key={item.label} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <p className="text-sm text-slate-500">{item.label}</p>
            <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">{item.value}</p>
          </article>
        ))}
      </div>

      {error ? <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}
      {feedback ? <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{feedback}</p> : null}

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <SectionCard
          title="Clinic Overview"
          description="Live clinic summary for the authenticated admin user."
          action={
            <button
              type="button"
              onClick={() => setReloadKey((value) => value + 1)}
              className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Refresh
            </button>
          }
        >
          <dl className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-slate-50 p-4">
              <dt className="text-sm text-slate-500">Clinic Name</dt>
              <dd className="mt-2 text-lg font-semibold text-slate-900">{clinic?.name || clinic?.clinicName || "-"}</dd>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <dt className="text-sm text-slate-500">Clinic Code</dt>
              <dd className="mt-2 text-lg font-semibold text-slate-900">{clinic?.code || clinic?.clinicCode || "-"}</dd>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <dt className="text-sm text-slate-500">Clinic ID</dt>
              <dd className="mt-2 text-lg font-semibold text-slate-900">{clinic?.id || clinic?.clinicId || "-"}</dd>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <dt className="text-sm text-slate-500">Last Loaded</dt>
              <dd className="mt-2 text-lg font-semibold text-slate-900">{loading ? "Loading..." : formatDateTime(new Date())}</dd>
            </div>
          </dl>
        </SectionCard>

        <SectionCard title="Create User" description="Create a new receptionist, doctor, or patient within this clinic.">
          <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
            <label className="text-sm font-medium text-slate-700">
              Name
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-400"
                required
              />
            </label>

            <label className="text-sm font-medium text-slate-700">
              Email
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-400"
                required
              />
            </label>

            <label className="text-sm font-medium text-slate-700">
              Password
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                minLength={6}
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-400"
                required
              />
            </label>

            <label className="text-sm font-medium text-slate-700">
              Role
              <select
                name="role"
                value={form.role}
                onChange={handleChange}
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-400"
              >
                <option value="doctor">Doctor</option>
                <option value="receptionist">Receptionist</option>
                <option value="patient">Patient</option>
              </select>
            </label>

            <label className="md:col-span-2 text-sm font-medium text-slate-700">
              Phone
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-400"
                placeholder="Optional contact number"
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="md:col-span-2 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {submitting ? "Creating user..." : "Create user"}
            </button>
          </form>
        </SectionCard>
      </div>

      <SectionCard title="Clinic Users" description="All users created under this clinic, scoped to the authenticated admin.">
        {loading ? (
          <p className="text-sm text-slate-500">Loading users...</p>
        ) : users.length === 0 ? (
          <p className="text-sm text-slate-500">No users found for this clinic yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead>
                <tr className="text-left text-slate-500">
                  <th className="pb-3 font-medium">Name</th>
                  <th className="pb-3 font-medium">Email</th>
                  <th className="pb-3 font-medium">Role</th>
                  <th className="pb-3 font-medium">Phone</th>
                  <th className="pb-3 font-medium">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {users.map((entry) => (
                  <tr key={entry.id}>
                    <td className="py-3 font-medium text-slate-900">{entry.name}</td>
                    <td className="py-3">{entry.email}</td>
                    <td className="py-3">
                      <StatusBadge value={entry.role} />
                    </td>
                    <td className="py-3">{entry.phone || "-"}</td>
                    <td className="py-3">{formatDateTime(entry.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
    </DashboardLayout>
  );
};

export default AdminDashboard;