import React, { useEffect, useMemo, useState } from "react";
import SectionCard from "../../components/SectionCard";
import StatusBadge from "../../components/StatusBadge";
import { receptionistService } from "../../services/receptionistService";
import {
  formatDate,
  getAppointmentTime,
  getErrorMessage,
  getPatientName,
  getPatientPhone,
  getQueueActions,
  getTodayDate,
  safeArray,
} from "../../utils/cms";

const QueuePage = () => {
  const [date, setDate] = useState(getTodayDate());
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await receptionistService.getQueueByDate(date);
        if (!ignore) setEntries(safeArray(data));
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err, "Unable to load queue."));
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    void load();
    return () => {
      ignore = true;
    };
  }, [date, reloadKey]);

  const counts = useMemo(
    () => ({
      waiting: entries.filter((e) => e.status === "waiting").length,
      inProgress: entries.filter((e) => e.status === "in_progress").length,
      done: entries.filter((e) => e.status === "done").length,
      skipped: entries.filter((e) => e.status === "skipped").length,
    }),
    [entries],
  );

  const updateStatus = async (id, status) => {
    setUpdatingId(id);
    setFeedback("");
    setError("");
    try {
      await receptionistService.updateQueueStatus(id, { status });
      setFeedback(`Queue entry updated to "${status}".`);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to update queue status."));
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Queue Management</h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage the daily patient queue and advance patient statuses.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        {[
          { label: "Waiting", value: counts.waiting, color: "text-amber-600" },
          { label: "In Progress", value: counts.inProgress, color: "text-sky-600" },
          { label: "Done", value: counts.done, color: "text-emerald-600" },
          { label: "Skipped", value: counts.skipped, color: "text-rose-600" },
        ].map((s) => (
          <article
            key={s.label}
            className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200"
          >
            <p className="text-sm text-slate-500">{s.label}</p>
            <p className={`mt-3 text-3xl font-semibold tracking-tight ${s.color}`}>{s.value}</p>
          </article>
        ))}
      </div>

      {error && (
        <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
      )}
      {feedback && (
        <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{feedback}</p>
      )}

      <SectionCard title="Queue">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <label className="text-sm font-medium text-slate-700">
            Queue Date
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-2 block rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-400"
            />
          </label>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-500">Showing: {formatDate(date)}</span>
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="rounded-2xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Refresh
            </button>
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500">Loading queue...</p>
        ) : entries.length === 0 ? (
          <p className="text-sm text-slate-500">No queue entries for this date.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead>
                <tr className="text-left">
                  {["Token", "Patient", "Phone", "Time Slot", "Status", "Actions"].map((h) => (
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
                    <td className="py-3 pr-4 text-slate-700">{getPatientName(entry)}</td>
                    <td className="py-3 pr-4 text-slate-600">{getPatientPhone(entry)}</td>
                    <td className="py-3 pr-4 text-slate-600">{getAppointmentTime(entry)}</td>
                    <td className="py-3 pr-4">
                      <StatusBadge value={entry.status} />
                    </td>
                    <td className="py-3">
                      <div className="flex flex-wrap gap-2">
                        {getQueueActions(entry.status).map((action) => (
                          <button
                            key={action}
                            type="button"
                            disabled={updatingId === entry.id}
                            onClick={() => updateStatus(entry.id, action)}
                            className="rounded-2xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 capitalize transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {updatingId === entry.id ? "..." : action}
                          </button>
                        ))}
                        {getQueueActions(entry.status).length === 0 && (
                          <span className="text-xs text-slate-400">Completed</span>
                        )}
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

export default QueuePage;
