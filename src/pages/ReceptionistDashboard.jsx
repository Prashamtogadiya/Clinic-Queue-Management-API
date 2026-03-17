import React, { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import SectionCard from "../components/SectionCard";
import StatusBadge from "../components/StatusBadge";
import { receptionistService } from "../services/cmsServices";
import {
  formatDate,
  getAppointmentTime,
  getErrorMessage,
  getPatientName,
  getPatientPhone,
  getQueueActions,
  getTodayDate,
  safeArray,
} from "../utils/cms";

const ReceptionistDashboard = () => {
  const [selectedDate, setSelectedDate] = useState(getTodayDate());
  const [queueEntries, setQueueEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    const loadQueue = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await receptionistService.getQueueByDate(selectedDate);

        if (!ignore) {
          setQueueEntries(safeArray(response));
        }
      } catch (loadError) {
        if (!ignore) {
          setError(getErrorMessage(loadError, "Unable to load the queue for this date."));
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    void loadQueue();

    return () => {
      ignore = true;
    };
  }, [selectedDate, reloadKey]);

  const counts = useMemo(
    () => ({
      waiting: queueEntries.filter((entry) => entry.status === "waiting").length,
      inProgress: queueEntries.filter((entry) => entry.status === "in_progress").length,
      completed: queueEntries.filter((entry) => entry.status === "done").length,
      skipped: queueEntries.filter((entry) => entry.status === "skipped").length,
    }),
    [queueEntries],
  );

  const handleUpdateStatus = async (queueId, status) => {
    setUpdatingId(queueId);
    setFeedback("");
    setError("");

    try {
      await receptionistService.updateQueueStatus(queueId, { status });
      setFeedback(`Queue entry updated to ${status}.`);
      setReloadKey((value) => value + 1);
    } catch (updateError) {
      setError(getErrorMessage(updateError, "Unable to update queue status."));
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <DashboardLayout
      title="Receptionist Dashboard"
      description="View the clinic queue for any date and move patients through the waiting, in-progress, done, and skipped states."
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm text-slate-500">Waiting</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">{counts.waiting}</p>
        </article>
        <article className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm text-slate-500">In Progress</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">{counts.inProgress}</p>
        </article>
        <article className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm text-slate-500">Completed</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">{counts.completed}</p>
        </article>
        <article className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm text-slate-500">Skipped</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">{counts.skipped}</p>
        </article>
      </div>

      {error ? <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}
      {feedback ? <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{feedback}</p> : null}

      <SectionCard title="Daily Queue" description="Queue entries are scoped to the selected date and the authenticated clinic.">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <label className="text-sm font-medium text-slate-700">
            Queue Date
            <input
              type="date"
              value={selectedDate}
              onChange={(event) => setSelectedDate(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-400"
            />
          </label>

          <div className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
            Showing queue for {formatDate(selectedDate)}
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500">Loading queue...</p>
        ) : queueEntries.length === 0 ? (
          <p className="text-sm text-slate-500">No queue entries found for this date.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead>
                <tr className="text-left text-slate-500">
                  <th className="pb-3 font-medium">Token</th>
                  <th className="pb-3 font-medium">Patient</th>
                  <th className="pb-3 font-medium">Phone</th>
                  <th className="pb-3 font-medium">Time Slot</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {queueEntries.map((entry) => (
                  <tr key={entry.id}>
                    <td className="py-3 font-medium text-slate-900">#{entry.tokenNumber}</td>
                    <td className="py-3">{getPatientName(entry)}</td>
                    <td className="py-3">{getPatientPhone(entry)}</td>
                    <td className="py-3">{getAppointmentTime(entry)}</td>
                    <td className="py-3">
                      <StatusBadge value={entry.status} />
                    </td>
                    <td className="py-3">
                      <div className="flex flex-wrap gap-2">
                        {getQueueActions(entry.status).map((action) => (
                          <button
                            key={action}
                            type="button"
                            disabled={updatingId === entry.id}
                            onClick={() => handleUpdateStatus(entry.id, action)}
                            className="rounded-2xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {updatingId === entry.id ? "Updating..." : action}
                          </button>
                        ))}
                        {getQueueActions(entry.status).length === 0 ? <span className="text-xs text-slate-400">No actions</span> : null}
                      </div>
                    </td>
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

export default ReceptionistDashboard;