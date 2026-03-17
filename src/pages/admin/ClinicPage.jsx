import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/authContext";
import SectionCard from "../../components/SectionCard";
import { adminService } from "../../services/adminService";
import { getErrorMessage } from "../../utils/cms";

const ClinicPage = () => {
  const { user } = useAuth();
  const [clinic, setClinic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await adminService.getClinic();
        if (!ignore) setClinic(data);
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err, "Unable to load clinic details."));
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    void load();
    return () => {
      ignore = true;
    };
  }, []);

  if (loading) {
    return <p className="text-sm text-slate-500">Loading clinic details...</p>;
  }

  if (error) {
    return <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>;
  }

  const stats = [
    { label: "Total Users", value: clinic?.userCount ?? 0 },
    { label: "Appointments", value: clinic?.appointmentCount ?? 0 },
    { label: "Queue Entries", value: clinic?.queueCount ?? 0 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">My Clinic</h1>
        <p className="mt-1 text-sm text-slate-500">
          Overview and statistics for your assigned clinic.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <article
            key={s.label}
            className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200"
          >
            <p className="text-sm text-slate-500">{s.label}</p>
            <p className="mt-3 text-4xl font-semibold tracking-tight text-slate-900">{s.value}</p>
          </article>
        ))}
      </div>

      <SectionCard
        title="Clinic Information"
        description="Details for your assigned multi-tenant clinic."
      >
        <dl className="grid gap-4 sm:grid-cols-2">
          {[
            { label: "Clinic Name", value: clinic?.name || user?.clinicName },
            { label: "Clinic Code", value: clinic?.code || user?.clinicCode },
            { label: "Clinic ID", value: clinic?.id || user?.clinicId },
            { label: "Admin Name", value: user?.name },
          ].map((item) => (
            <div key={item.label} className="rounded-2xl bg-slate-50 p-4">
              <dt className="text-sm text-slate-500">{item.label}</dt>
              <dd className="mt-2 text-lg font-semibold text-slate-900">{item.value ?? "-"}</dd>
            </div>
          ))}
        </dl>
      </SectionCard>
    </div>
  );
};

export default ClinicPage;
