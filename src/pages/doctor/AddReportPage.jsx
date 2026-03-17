import React, { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import SectionCard from "../../components/SectionCard";
import { doctorService } from "../../services/doctorService";
import { getErrorMessage } from "../../utils/cms";

const AddReportPage = () => {
  const { appointmentId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const fromQueue = location.state || {};

  const [manualId, setManualId] = useState("");
  const [form, setForm] = useState({ diagnosis: "", testRecommended: "", remarks: "" });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const resolvedId = appointmentId || manualId;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!resolvedId) {
      setError("Enter an appointment ID, or navigate here from Today's Queue.");
      return;
    }

    if (!form.diagnosis.trim()) {
      setError("Diagnosis is required.");
      return;
    }

    setSubmitting(true);
    setError("");
    setFeedback("");

    try {
      await doctorService.addReport(resolvedId, {
        diagnosis: form.diagnosis.trim(),
        testRecommended: form.testRecommended.trim(),
        remarks: form.remarks.trim(),
      });
      setFeedback("Report saved successfully.");
      setForm({ diagnosis: "", testRecommended: "", remarks: "" });
      if (appointmentId) {
        setTimeout(() => navigate("/doctor/queue"), 1500);
      }
    } catch (err) {
      setError(getErrorMessage(err, "Unable to save report."));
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
          <h1 className="text-2xl font-semibold text-slate-900">Add Report</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            {fromQueue.patientName
              ? `Patient: ${fromQueue.patientName} · Token #${fromQueue.tokenNumber} · Appointment #${appointmentId}`
              : "Enter the diagnosis and recommendations for an appointment."}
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
        title="Report Form"
        description="Diagnosis is required. Test recommendation and remarks are optional."
      >
        <form className="max-w-xl space-y-5" onSubmit={handleSubmit}>
          {!appointmentId && (
            <label className="block text-sm font-medium text-slate-700">
              Appointment ID
              <input
                type="number"
                value={manualId}
                onChange={(e) => setManualId(e.target.value)}
                placeholder="Enter appointment ID manually"
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-400"
              />
            </label>
          )}

          <label className="block text-sm font-medium text-slate-700">
            Diagnosis *
            <input
              name="diagnosis"
              value={form.diagnosis}
              onChange={handleChange}
              required
              placeholder="e.g. Viral Fever"
              className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-400"
            />
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Test Recommended
            <input
              name="testRecommended"
              value={form.testRecommended}
              onChange={handleChange}
              placeholder="e.g. Blood Test, CBC"
              className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-400"
            />
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Remarks
            <textarea
              name="remarks"
              value={form.remarks}
              onChange={handleChange}
              rows={4}
              placeholder="e.g. Rest for 3 days and stay hydrated"
              className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-400"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-2xl bg-slate-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {submitting ? "Saving report..." : "Save report"}
          </button>
        </form>
      </SectionCard>
    </div>
  );
};

export default AddReportPage;
