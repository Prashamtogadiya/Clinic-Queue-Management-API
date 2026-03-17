import React, { useEffect, useState } from "react";
import SectionCard from "../../components/SectionCard";
import { patientService } from "../../services/patientService";
import { getErrorMessage, safeArray } from "../../utils/cms";

const MyReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await patientService.getMyReports();
        if (!ignore) setReports(safeArray(data));
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err, "Unable to load reports."));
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
        <h1 className="text-2xl font-semibold text-slate-900">My Reports</h1>
        <p className="mt-1 text-sm text-slate-500">
          Medical reports from your doctor consultations.
        </p>
      </div>

      {error && (
        <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading reports...</p>
      ) : reports.length === 0 ? (
        <div className="rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
          <p className="text-sm text-slate-500">No reports available yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((r) => (
            <SectionCard
              key={r.id}
              title={`Appointment #${r.appointmentId || r.appointment?.id || "-"}`}
              description={r.appointment ? `Date: ${r.appointment.appointmentDate || "-"}` : undefined}
            >
              <div className="space-y-2 text-sm text-slate-700">
                <p>
                  <span className="font-medium text-slate-500">Diagnosis: </span>
                  {r.diagnosis || "-"}
                </p>
                <p>
                  <span className="font-medium text-slate-500">Test Recommended: </span>
                  {r.testRecommended || "-"}
                </p>
                <p>
                  <span className="font-medium text-slate-500">Remarks: </span>
                  {r.remarks || "-"}
                </p>
              </div>
            </SectionCard>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyReports;
