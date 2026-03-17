export const ROLE_LABELS = {
  admin: "Admin",
  doctor: "Doctor",
  receptionist: "Receptionist",
  patient: "Patient",
};

const queueTransitions = {
  waiting: ["in-progress", "skipped"],
  in_progress: ["done"],
  done: [],
  skipped: [],
};

function toTime(minutes) {
  const hours = String(Math.floor(minutes / 60)).padStart(2, "0");
  const mins = String(minutes % 60).padStart(2, "0");
  return `${hours}:${mins}`;
}

export function formatLabel(value) {
  if (!value) {
    return "-";
  }

  return String(value)
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

export function formatDate(value) {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(date);
}

export function formatDateTime(value) {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function getErrorMessage(error, fallback = "Something went wrong.") {
  return error?.response?.data?.error || error?.message || fallback;
}

export function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

export function buildTimeSlots(startHour = 9, endHour = 17, intervalMinutes = 15) {
  const slots = [];
  const startMinutes = startHour * 60;
  const endMinutes = endHour * 60;

  for (let current = startMinutes; current < endMinutes; current += intervalMinutes) {
    slots.push(`${toTime(current)}-${toTime(current + intervalMinutes)}`);
  }

  return slots;
}

export function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

export function normalizeQueueStatus(status) {
  return String(status || "").replace(/-/g, "_");
}

export function getQueueActions(status) {
  return queueTransitions[normalizeQueueStatus(status)] || [];
}

export function summarizeClinic(clinic, users = []) {
  const safeUsers = safeArray(users);

  return [
    {
      label: "Users",
      value: clinic?.userCount ?? clinic?.usersCount ?? safeUsers.length,
    },
    {
      label: "Appointments",
      value: clinic?.appointmentCount ?? clinic?.appointmentsCount ?? clinic?._count?.appointments ?? 0,
    },
    {
      label: "Queue Entries",
      value: clinic?.queueCount ?? clinic?.queuesCount ?? clinic?._count?.queues ?? 0,
    },
    {
      label: "Doctors",
      value: safeUsers.filter((entry) => entry.role === "doctor").length,
    },
  ];
}

export function getPatientName(record) {
  return record?.patientName || record?.appointment?.patient?.name || record?.patient?.name || "-";
}

export function getPatientPhone(record) {
  return record?.appointment?.patient?.phone || record?.patient?.phone || "-";
}

export function getAppointmentTime(record) {
  return record?.timeSlot || record?.appointment?.timeSlot || "-";
}

export function getAppointmentDate(record) {
  return record?.appointmentDate || record?.appointment?.appointmentDate || record?.queueDate || "-";
}

export function getMedicineSummary(medicines) {
  return safeArray(medicines).map((medicine) =>
    [medicine?.name, medicine?.dosage, medicine?.duration].filter(Boolean).join(" • "),
  );
}