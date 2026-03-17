import React, { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import SectionCard from "../components/SectionCard";
import StatusBadge from "../components/StatusBadge";
import { doctorService } from "../services/cmsServices";
import { formatLabel, getErrorMessage, getTodayDate, safeArray } from "../utils/cms";

const createMedicineRow = () => ({ name: "", dosage: "", duration: "" });

const DoctorDashboard = () => {
  const [queueEntries, setQueueEntries] = useState([]);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState(null);
  const [prescriptionForm, setPrescriptionForm] = useState({
    medicines: [createMedicineRow()],
    notes: "",
  });
  const [reportForm, setReportForm] = useState({
    diagnosis: "",
    testRecommended: "",
    remarks: "",
  });
  const [loading, setLoading] = useState(true);
  const [submittingPrescription, setSubmittingPrescription] = useState(false);
  const [submittingReport, setSubmittingReport] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    const loadQueue = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await doctorService.getTodayQueue();

        if (ignore) {
          return;
        }

        const nextEntries = safeArray(response);
        setQueueEntries(nextEntries);
        setSelectedAppointmentId((current) =>
          current && nextEntries.some((entry) => entry.appointmentId === current)
            ? current
            : nextEntries[0]?.appointmentId || null,
        );
      } catch (loadError) {
        if (!ignore) {
          setError(getErrorMessage(loadError, "Unable to load today's queue."));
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
  }, [reloadKey]);

  const selectedEntry = useMemo(
    () => queueEntries.find((entry) => entry.appointmentId === selectedAppointmentId) || null,
    [queueEntries, selectedAppointmentId],
  );

  const handleMedicineChange = (index, field, value) => {
    setPrescriptionForm((current) => ({
      ...current,
      medicines: current.medicines.map((medicine, medicineIndex) =>
        medicineIndex === index ? { ...medicine, [field]: value } : medicine,
      ),
    }));
  };

  const handleAddMedicine = () => {
    setPrescriptionForm((current) => ({
      ...current,
      medicines: [...current.medicines, createMedicineRow()],
    }));
  };

  const handleRemoveMedicine = (index) => {
    setPrescriptionForm((current) => ({
      ...current,
      medicines: current.medicines.filter((_, medicineIndex) => medicineIndex !== index),
    }));
  };

  const handlePrescriptionSubmit = async (event) => {
    event.preventDefault();

    if (!selectedAppointmentId) {
      setError("Select a queue item before adding a prescription.");
      return;
    }

    const medicines = prescriptionForm.medicines
      .map((medicine) => ({
        name: medicine.name.trim(),
        dosage: medicine.dosage.trim(),
        duration: medicine.duration.trim(),
      }))
      .filter((medicine) => medicine.name || medicine.dosage || medicine.duration);

    const hasIncompleteMedicine = medicines.some(
      (medicine) => !medicine.name || !medicine.dosage || !medicine.duration,
    );

    if (!medicines.length || hasIncompleteMedicine) {
      setError("Each medicine row must include name, dosage, and duration.");
      return;
    }

    setSubmittingPrescription(true);
    setError("");
    setFeedback("");

    try {
      await doctorService.addPrescription(selectedAppointmentId, {
        medicines,
        notes: prescriptionForm.notes.trim(),
      });

      setFeedback("Prescription added successfully.");
      setPrescriptionForm({ medicines: [createMedicineRow()], notes: "" });
      setReloadKey((value) => value + 1);
    } catch (submitError) {
      setError(getErrorMessage(submitError, "Unable to add prescription."));
    } finally {
      setSubmittingPrescription(false);
    }
  };

  const handleReportSubmit = async (event) => {
    event.preventDefault();

    if (!selectedAppointmentId) {
      setError("Select a queue item before adding a report.");
      return;
    }

    setSubmittingReport(true);
    setError("");
    setFeedback("");

    try {
      await doctorService.addReport(selectedAppointmentId, {
        diagnosis: reportForm.diagnosis.trim(),
        testRecommended: reportForm.testRecommended.trim(),
        remarks: reportForm.remarks.trim(),
      });

      setFeedback("Report added successfully.");
      setReportForm({ diagnosis: "", testRecommended: "", remarks: "" });
      setReloadKey((value) => value + 1);
    } catch (submitError) {
      setError(getErrorMessage(submitError, "Unable to add report."));
    } finally {
      setSubmittingReport(false);
    }
  };

  return (
    <DashboardLayout
      title="Doctor Dashboard"
      description={`Review today's queue for ${getTodayDate()}, then create a prescription or report for the selected appointment.`}
    >
      {error ? <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}
      {feedback ? <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{feedback}</p> : null}

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <SectionCard title="Today's Queue" description="Select a patient from today's queue to add prescription and report details.">
          {loading ? (
            <p className="text-sm text-slate-500">Loading queue...</p>
          ) : queueEntries.length === 0 ? (
            <p className="text-sm text-slate-500">No queue entries available for today.</p>
          ) : (
            <div className="space-y-3">
              {queueEntries.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setSelectedAppointmentId(entry.appointmentId)}
                  className={`w-full rounded-3xl border p-4 text-left transition ${
                    entry.appointmentId === selectedAppointmentId
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm opacity-80">Token #{entry.tokenNumber}</p>
                      <p className="mt-1 text-lg font-semibold">{entry.patientName}</p>
                      <p className="mt-1 text-sm opacity-80">Appointment #{entry.appointmentId}</p>
                    </div>
                    <StatusBadge value={entry.status} />
                  </div>
                </button>
              ))}
            </div>
          )}
        </SectionCard>

        <div className="space-y-6">
          <SectionCard title="Selected Queue Item" description="The doctor forms below submit against the selected appointment ID.">
            {selectedEntry ? (
              <div className="grid gap-4 sm:grid-cols-2 text-sm text-slate-700">
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-slate-500">Patient</p>
                  <p className="mt-2 text-base font-semibold text-slate-900">{selectedEntry.patientName}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-slate-500">Queue Token</p>
                  <p className="mt-2 text-base font-semibold text-slate-900">#{selectedEntry.tokenNumber}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-slate-500">Appointment ID</p>
                  <p className="mt-2 text-base font-semibold text-slate-900">{selectedEntry.appointmentId}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-slate-500">Queue Status</p>
                  <div className="mt-2">
                    <StatusBadge value={selectedEntry.status} />
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500">Select a queue item first.</p>
            )}
          </SectionCard>

          <SectionCard title="Add Prescription" description="The API requires at least one medicine object with name, dosage, and duration.">
            <form className="space-y-4" onSubmit={handlePrescriptionSubmit}>
              {prescriptionForm.medicines.map((medicine, index) => (
                <div key={`${selectedAppointmentId || "new"}-${index}`} className="grid gap-4 rounded-2xl border border-slate-200 p-4 md:grid-cols-[1fr_1fr_1fr_auto]">
                  <input
                    value={medicine.name}
                    onChange={(event) => handleMedicineChange(index, "name", event.target.value)}
                    placeholder="Medicine name"
                    className="rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-400"
                  />
                  <input
                    value={medicine.dosage}
                    onChange={(event) => handleMedicineChange(index, "dosage", event.target.value)}
                    placeholder="Dosage"
                    className="rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-400"
                  />
                  <input
                    value={medicine.duration}
                    onChange={(event) => handleMedicineChange(index, "duration", event.target.value)}
                    placeholder="Duration"
                    className="rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveMedicine(index)}
                    disabled={prescriptionForm.medicines.length === 1}
                    className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Remove
                  </button>
                </div>
              ))}

              <button
                type="button"
                onClick={handleAddMedicine}
                className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Add medicine row
              </button>

              <textarea
                value={prescriptionForm.notes}
                onChange={(event) => setPrescriptionForm((current) => ({ ...current, notes: event.target.value }))}
                placeholder="Notes"
                rows={4}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-400"
              />

              <button
                type="submit"
                disabled={submittingPrescription}
                className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
              >
                {submittingPrescription ? "Saving prescription..." : "Save prescription"}
              </button>
            </form>
          </SectionCard>

          <SectionCard title="Add Report" description="Reports require diagnosis and can optionally include test recommendation and remarks.">
            <form className="space-y-4" onSubmit={handleReportSubmit}>
              <input
                value={reportForm.diagnosis}
                onChange={(event) => setReportForm((current) => ({ ...current, diagnosis: event.target.value }))}
                placeholder="Diagnosis"
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-400"
                required
              />

              <input
                value={reportForm.testRecommended}
                onChange={(event) => setReportForm((current) => ({ ...current, testRecommended: event.target.value }))}
                placeholder="Test Recommended"
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-400"
              />

              <textarea
                value={reportForm.remarks}
                onChange={(event) => setReportForm((current) => ({ ...current, remarks: event.target.value }))}
                placeholder="Remarks"
                rows={4}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-400"
              />

              <button
                type="submit"
                disabled={submittingReport}
                className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
              >
                {submittingReport ? "Saving report..." : `Save ${formatLabel("report")}`}
              </button>
            </form>
          </SectionCard>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default DoctorDashboard;