import React, { useEffect, useState } from "react";
import StatusBadge from "../../components/StatusBadge";
import { receptionistService } from "../../services/receptionistService";
import { formatDate, getPatientName, getTodayDate, safeArray } from "../../utils/cms";

const TVDisplayPage = () => {
  const [date, setDate] = useState(getTodayDate());
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      setLoading(true);
      try {
        const data = await receptionistService.getQueueByDate(date);
        if (!ignore) {
          setEntries(safeArray(data));
          setLastRefresh(new Date());
        }
      } catch {
        if (!ignore) setEntries([]);
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    void load();

    const timer = setInterval(() => {
      if (!ignore) void load();
    }, 30_000);

    return () => {
      ignore = true;
      clearInterval(timer);
    };
  }, [date]);

  const inProgress = entries.filter((e) => e.status === "in_progress");
  const waiting = entries.filter((e) => e.status === "waiting");
  const done = entries.filter((e) => e.status === "done");

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">TV Display</h1>
          <p className="mt-1 text-sm text-slate-500">
            Queue for {formatDate(date)} · Auto-refreshes every 30 seconds · Last refreshed{" "}
            {lastRefresh.toLocaleTimeString()}
          </p>
        </div>
        <label className="text-sm font-medium text-slate-700">
          Date
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="mt-2 block rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-400"
          />
        </label>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Loading queue...</p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Now Serving */}
          <div>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-widest text-sky-700">
              Now Serving
            </h2>
            {inProgress.length === 0 ? (
              <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                <p className="text-sm text-slate-400">No patient in progress</p>
              </div>
            ) : (
              <div className="space-y-3">
                {inProgress.map((e) => (
                  <article
                    key={e.id}
                    className="rounded-3xl bg-sky-600 p-6 text-white shadow-lg"
                  >
                    <p className="text-5xl font-bold tracking-tight">#{e.tokenNumber}</p>
                    <p className="mt-2 text-lg font-medium opacity-90">{getPatientName(e)}</p>
                    <div className="mt-3">
                      <StatusBadge value={e.status} />
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Waiting */}
          <div>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-widest text-amber-700">
              Waiting ({waiting.length})
            </h2>
            {waiting.length === 0 ? (
              <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                <p className="text-sm text-slate-400">No patients waiting</p>
              </div>
            ) : (
              <div className="space-y-3">
                {waiting.map((e) => (
                  <article
                    key={e.id}
                    className="flex items-center gap-4 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200"
                  >
                    <span className="text-2xl font-bold text-slate-900">
                      #{e.tokenNumber}
                    </span>
                    <span className="text-slate-700">{getPatientName(e)}</span>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Completed */}
          <div>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-widest text-emerald-700">
              Completed ({done.length})
            </h2>
            {done.length === 0 ? (
              <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                <p className="text-sm text-slate-400">None completed yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {done.map((e) => (
                  <article
                    key={e.id}
                    className="flex items-center gap-4 rounded-3xl bg-white p-4 opacity-60 shadow-sm ring-1 ring-slate-200"
                  >
                    <span className="text-2xl font-bold text-slate-400">
                      #{e.tokenNumber}
                    </span>
                    <span className="text-slate-500 line-through">{getPatientName(e)}</span>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TVDisplayPage;
