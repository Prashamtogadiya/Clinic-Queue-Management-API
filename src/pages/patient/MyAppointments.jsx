import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StatusBadge from "../../components/StatusBadge";
import { patientService } from "../../services/patientService";
import { formatDate, getErrorMessage, safeArray } from "../../utils/cms";

const MyAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await patientService.getMyAppointments();
        if (!ignore) setAppointments(safeArray(data));
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err, "Unable to load appointments."));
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
        <h1 className="text-2xl font-semibold text-slate-900">My Appointments</h1>
        <p className="mt-1 text-sm text-slate-500">
          All appointments booked under your patient account. Click any card to view full details.
        </p>
      </div>

      {error && (
        <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading appointments...</p>
      ) : appointments.length === 0 ? (
        <div className="rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
          <p className="text-sm text-slate-500">No appointments found.</p>
          <Link
            to="/patient/book-appointment"
            className="mt-4 inline-block rounded-2xl bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            Book your first appointment
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {appointments.map((a) => (
            <Link
              key={a.id}
              to={`/patient/appointments/${a.id}`}
              className="block rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 transition hover:shadow-md hover:ring-slate-300"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-slate-500">{formatDate(a.appointmentDate)}</p>
                  <p className="mt-1 text-lg font-semibold text-slate-900">{a.timeSlot}</p>
                </div>
                <StatusBadge value={a.queueEntry?.status || a.status} />
              </div>

              <div className="mt-4 space-y-1 text-sm text-slate-600">
                <p>
                  Queue Token:{" "}
                  <span className="font-medium text-slate-900">
                    {a.queueEntry?.tokenNumber ? `#${a.queueEntry.tokenNumber}` : "-"}
                  </span>
                </p>
                <p className="mt-2 text-xs text-slate-400">Tap to view details →</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyAppointments;
