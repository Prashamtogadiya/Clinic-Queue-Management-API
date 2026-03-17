import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import SectionCard from "../../components/SectionCard";
import StatusBadge from "../../components/StatusBadge";
import { doctorService } from "../../services/doctorService";
import { getErrorMessage, getTodayDate, safeArray } from "../../utils/cms";

const DoctorQueue = () => {
  const navigate = useNavigate();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await doctorService.getTodayQueue();
        if (!ignore) setEntries(safeArray(data));
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err, "Unable to load today's queue."));
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    void load();
    return () => {
      ignore = true;
    };
  }, []);

  const goToPrescription = (entry) => {
    navigate(`/doctor/add-prescription/${entry.appointmentId}`, {
      state: {
        patientName: entry.patientName,
        tokenNumber: entry.tokenNumber,
        status: entry.status,
      },
    });
  };

  const goToReport = (entry) => {
    navigate(`/doctor/add-report/${entry.appointmentId}`, {
      state: {
        patientName: entry.patientName,
        tokenNumber: entry.tokenNumber,
        status: entry.status,
      },
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Today's Queue</h1>
        <p className="mt-1 text-sm text-slate-500">
          Patient queue for {getTodayDate()}. Use the action buttons to add a prescription or
          report for each patient.
        </p>
      </div>

      {error && (
        <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
      )}

      <SectionCard
        title="Patients"
        description="Click 'Add Prescription' or 'Add Report' to navigate to the respective form pre-filled with patient details."
      >
        {loading ? (
          <p className="text-sm text-slate-500">Loading queue...</p>
        ) : entries.length === 0 ? (
          <p className="text-sm text-slate-500">No patients in today's queue.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead>
                <tr className="text-left">
                  {["Token", "Patient", "Appt. ID", "Status", "Actions"].map((h) => (
                    <th key={h} className="pb-3 pr-4 font-medium text-slate-500">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {entries.map((entry) => (
                  <tr key={entry.id}>
                    <td className="py-3 pr-4 font-semibold text-slate-900">
                      #{entry.tokenNumber}
                    </td>
                    <td className="py-3 pr-4 font-medium text-slate-900">{entry.patientName}</td>
                    <td className="py-3 pr-4 text-slate-600">#{entry.appointmentId}</td>
                    <td className="py-3 pr-4">
                      <StatusBadge value={entry.status} />
                    </td>
                    <td className="py-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => goToPrescription(entry)}
                          className="rounded-2xl bg-sky-50 px-3 py-1.5 text-xs font-medium text-sky-700 transition hover:bg-sky-100"
                        >
                          + Prescription
                        </button>
                        <button
                          type="button"
                          onClick={() => goToReport(entry)}
                          className="rounded-2xl bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-100"
                        >
                          + Report
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
    </div>
  );
};

export default DoctorQueue;
