import React, { useEffect, useState } from "react";
import SectionCard from "../../components/SectionCard";
import { patientService } from "../../services/patientService";
import { getErrorMessage, getMedicineSummary, safeArray } from "../../utils/cms";

const MyPrescriptions = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await patientService.getMyPrescriptions();
        if (!ignore) setPrescriptions(safeArray(data));
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err, "Unable to load prescriptions."));
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    void load();
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">My Prescriptions</h1>
        <p className="mt-1 text-sm text-slate-500">
          All prescriptions associated with your appointments.
        </p>
      </div>

      {error && (
        <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading prescriptions...</p>
      ) : prescriptions.length === 0 ? (
        <div className="rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
          <p className="text-sm text-slate-500">No prescriptions available yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {prescriptions.map((p) => (
            <SectionCard
              key={p.id}
              title={`Appointment #${p.appointmentId || p.appointment?.id || "-"}`}
              description={p.appointment ? `Date: ${p.appointment.appointmentDate || "-"}` : undefined}
            >
              <ul className="space-y-2">
                {getMedicineSummary(p.medicines).map((m) => (
                  <li key={m} className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-700">
                    {m}
                  </li>
                ))}
              </ul>
              {p.notes && (
                <p className="mt-3 text-sm text-slate-600">Notes: {p.notes}</p>
              )}
            </SectionCard>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyPrescriptions;
