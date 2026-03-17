import React, { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import SectionCard from "../../components/SectionCard";
import { doctorService } from "../../services/doctorService";
import { getErrorMessage } from "../../utils/cms";

const makeRow = () => ({ name: "", dosage: "", duration: "" });

const AddPrescriptionPage = () => {
  const { appointmentId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const fromQueue = location.state || {};

  const [manualId, setManualId] = useState("");
  const [medicines, setMedicines] = useState([makeRow()]);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const resolvedId = appointmentId || manualId;

  const updateMed = (index, field, value) => {
    setMedicines((prev) =>
      prev.map((m, i) => (i === index ? { ...m, [field]: value } : m)),
    );
  };

  const addRow = () => setMedicines((prev) => [...prev, makeRow()]);

  const removeRow = (index) => {
    if (medicines.length > 1) {
      setMedicines((prev) => prev.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!resolvedId) {
      setError("Enter an appointment ID, or navigate here from Today's Queue.");
      return;
    }

    const filled = medicines
      .map((m) => ({
        name: m.name.trim(),
        dosage: m.dosage.trim(),
        duration: m.duration.trim(),
      }))
      .filter((m) => m.name || m.dosage || m.duration);

    if (!filled.length || filled.some((m) => !m.name || !m.dosage || !m.duration)) {
      setError("Each medicine row requires a name, dosage, and duration.");
      return;
    }

    setSubmitting(true);
    setError("");
    setFeedback("");

    try {
      await doctorService.addPrescription(resolvedId, {
        medicines: filled,
        notes: notes.trim(),
      });
      setFeedback("Prescription saved successfully.");
      setMedicines([makeRow()]);
      setNotes("");
      if (appointmentId) {
        setTimeout(() => navigate("/doctor/queue"), 1500);
      }
    } catch (err) {
      setError(getErrorMessage(err, "Unable to save prescription."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="w-fit rounded-2xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          ← Back
        </button>
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Add Prescription</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            {fromQueue.patientName
              ? `Patient: ${fromQueue.patientName} · Token #${fromQueue.tokenNumber} · Appointment #${appointmentId}`
              : "Enter medicines and notes for an appointment."}
          </p>
        </div>
      </div>

      {error && (
        <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
      )}
      {feedback && (
        <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{feedback}</p>
      )}

      <SectionCard
        title="Prescription Form"
        description="Add at least one medicine with name, dosage, and duration. Notes are optional."
      >
        <form className="space-y-5" onSubmit={handleSubmit}>
          {!appointmentId && (
            <label className="block text-sm font-medium text-slate-700">
              Appointment ID
              <input
                type="number"
                value={manualId}
                onChange={(e) => setManualId(e.target.value)}
                placeholder="Enter appointment ID manually"
                className="mt-2 w-full max-w-xs rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-400"
              />
            </label>
          )}

          <div className="space-y-3">
            <p className="text-sm font-medium text-slate-700">Medicines</p>
            {medicines.map((m, i) => (
              <div
                key={i}
                className="grid gap-3 rounded-2xl border border-slate-200 p-4 md:grid-cols-[1fr_1fr_1fr_auto]"
              >
                <input
                  value={m.name}
                  onChange={(e) => updateMed(i, "name", e.target.value)}
                  placeholder="Medicine name"
                  className="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-slate-400"
                />
                <input
                  value={m.dosage}
                  onChange={(e) => updateMed(i, "dosage", e.target.value)}
                  placeholder="Dosage e.g. 500mg"
                  className="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-slate-400"
                />
                <input
                  value={m.duration}
                  onChange={(e) => updateMed(i, "duration", e.target.value)}
                  placeholder="Duration e.g. 5 days"
                  className="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-slate-400"
                />
                <button
                  type="button"
                  onClick={() => removeRow(i)}
                  disabled={medicines.length === 1}
                  className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={addRow}
            className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            + Add medicine row
          </button>

          <label className="block text-sm font-medium text-slate-700">
            Notes (optional)
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Take after food"
              rows={3}
              className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-slate-400"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-2xl bg-slate-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {submitting ? "Saving prescription..." : "Save prescription"}
          </button>
        </form>
      </SectionCard>
    </div>
  );
};

export default AddPrescriptionPage;
