import React, { useState } from "react";
import SectionCard from "../../components/SectionCard";
import { patientService } from "../../services/patientService";
import { buildTimeSlots, getErrorMessage, getTodayDate } from "../../utils/cms";

const slotOptions = buildTimeSlots();

const BookAppointment = () => {
  const [form, setForm] = useState({
    appointmentDate: getTodayDate(),
    timeSlot: slotOptions[0],
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setFeedback("");

    try {
      const res = await patientService.bookAppointment({
        appointmentDate: form.appointmentDate,
        timeSlot: form.timeSlot.trim(),
      });
      const token = res?.queueEntry?.tokenNumber;
      setFeedback(
        token
          ? `Appointment booked! Your queue token is #${token}.`
          : "Appointment booked successfully.",
      );
      setForm({ appointmentDate: getTodayDate(), timeSlot: slotOptions[0] });
    } catch (err) {
      setError(getErrorMessage(err, "Unable to book appointment."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Book Appointment</h1>
        <p className="mt-1 text-sm text-slate-500">
          Choose a future date and an available 15-minute time slot.
        </p>
      </div>

      {error && (
        <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
      )}
      {feedback && (
        <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{feedback}</p>
      )}

      <SectionCard
        title="New Appointment"
        description="Time slots run from 09:00 to 17:00 in 15-minute intervals."
      >
        <form className="max-w-md space-y-5" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-slate-700">
            Appointment Date
            <input
              type="date"
              name="appointmentDate"
              min={getTodayDate()}
              value={form.appointmentDate}
              onChange={handleChange}
              required
              className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-400"
            />
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Time Slot
            <input
              list="slot-list"
              name="timeSlot"
              value={form.timeSlot}
              onChange={handleChange}
              required
              placeholder="09:00-09:15"
              className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-400"
            />
            <datalist id="slot-list">
              {slotOptions.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-2xl bg-slate-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {submitting ? "Booking..." : "Book appointment"}
          </button>
        </form>
      </SectionCard>
    </div>
  );
};

export default BookAppointment;
