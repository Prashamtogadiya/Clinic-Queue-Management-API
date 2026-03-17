import React from "react";
import { formatLabel } from "../utils/cms";

const badgeStyles = {
  admin: "bg-slate-900 text-white",
  doctor: "bg-sky-100 text-sky-800",
  receptionist: "bg-amber-100 text-amber-800",
  patient: "bg-emerald-100 text-emerald-800",
  waiting: "bg-amber-100 text-amber-800",
  in_progress: "bg-sky-100 text-sky-800",
  done: "bg-emerald-100 text-emerald-800",
  skipped: "bg-rose-100 text-rose-800",
  queued: "bg-violet-100 text-violet-800",
  scheduled: "bg-slate-200 text-slate-700",
  cancelled: "bg-rose-100 text-rose-800",
};

const StatusBadge = ({ value }) => {
  const normalizedValue = String(value || "").replace(/-/g, "_");
  const className = badgeStyles[normalizedValue] || "bg-slate-100 text-slate-700";

  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${className}`}>
      {formatLabel(value)}
    </span>
  );
};

export default StatusBadge;