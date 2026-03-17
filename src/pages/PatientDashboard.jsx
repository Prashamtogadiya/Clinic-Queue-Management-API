import React, { useEffect, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import SectionCard from "../components/SectionCard";
import StatusBadge from "../components/StatusBadge";
import { patientService } from "../services/cmsServices";
import {
  buildTimeSlots,
  formatDate,
  formatDateTime,
  getErrorMessage,
  getMedicineSummary,
  getTodayDate,
  safeArray,
} from "../utils/cms";

const slotOptions = buildTimeSlots();

const PatientDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [appointmentDetails, setAppointmentDetails] = useState(null);
  const [prescriptions, setPrescriptions] = useState([]);
  const [reports, setReports] = useState([]);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState(null);
  const [bookingForm, setBookingForm] = useState({
    appointmentDate: getTodayDate(),
    timeSlot: slotOptions[0],
  });
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [detailError, setDetailError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    const loadPatientData = async () => {
      setLoading(true);
      setError("");

      try {
        const [appointmentsResponse, prescriptionsResponse, reportsResponse] = await Promise.all([
          patientService.getMyAppointments(),
          patientService.getMyPrescriptions(),
          patientService.getMyReports(),
        ]);

        if (ignore) {
          return;
        }

        const nextAppointments = safeArray(appointmentsResponse);
        setAppointments(nextAppointments);
        setPrescriptions(safeArray(prescriptionsResponse));
        setReports(safeArray(reportsResponse));
        setSelectedAppointmentId((current) =>
          current && nextAppointments.some((entry) => entry.id === current) ? current : nextAppointments[0]?.id || null,
        );
      } catch (loadError) {
        if (!ignore) {
          setError(getErrorMessage(loadError, "Unable to load patient data."));
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    void loadPatientData();

    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  useEffect(() => {
    if (!selectedAppointmentId) {
      setAppointmentDetails(null);
      return;
    }

    let ignore = false;

    const loadAppointmentDetails = async () => {
      setDetailLoading(true);
      setDetailError("");

      try {
        const response = await patientService.getAppointmentDetails(selectedAppointmentId);

        if (!ignore) {
          setAppointmentDetails(response);
        }
      } catch (loadError) {
        if (!ignore) {
          setDetailError(getErrorMessage(loadError, "Unable to load appointment details."));
          setAppointmentDetails(null);
        }
      } finally {
        if (!ignore) {
          setDetailLoading(false);
        }
      }
    };

    void loadAppointmentDetails();

    return () => {
      ignore = true;
    };
  }, [selectedAppointmentId]);

  const handleBookingChange = (event) => {
    const { name, value } = event.target;
    setBookingForm((current) => ({ ...current, [name]: value }));
  };

  const handleBookAppointment = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setFeedback("");

    try {
      const response = await patientService.bookAppointment({
        appointmentDate: bookingForm.appointmentDate,
        timeSlot: bookingForm.timeSlot.trim(),
      });

      const tokenNumber = response?.queueEntry?.tokenNumber;
      setFeedback(tokenNumber ? `Appointment booked. Queue token: ${tokenNumber}.` : "Appointment booked successfully.");
      setSelectedAppointmentId(response?.id || null);
      setReloadKey((value) => value + 1);
    } catch (submitError) {
      setError(getErrorMessage(submitError, "Unable to book appointment."));
    } finally {
      setSubmitting(false);
    }
  };

  const selectedPrescription = appointmentDetails?.prescription;
  const selectedReport = appointmentDetails?.report;

  return (
    <DashboardLayout
      title="Patient Dashboard"
      description="Book clinic appointments, track your queue token and status, and review prescriptions and reports linked to your appointments."
    >
      {error ? <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}
      {feedback ? <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{feedback}</p> : null}

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <SectionCard title="Book Appointment" description="Choose a future date and available time slot for this clinic.">
          <form className="grid gap-4" onSubmit={handleBookAppointment}>
            <label className="text-sm font-medium text-slate-700">
              Appointment Date
              <input
                type="date"
                name="appointmentDate"
                min={getTodayDate()}
                value={bookingForm.appointmentDate}
                onChange={handleBookingChange}
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-400"
                required
              />
            </label>

            <label className="text-sm font-medium text-slate-700">
              Time Slot
              <input
                list="time-slot-options"
                name="timeSlot"
                value={bookingForm.timeSlot}
                onChange={handleBookingChange}
                placeholder="10:00-10:15"
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-400"
                required
              />
              <datalist id="time-slot-options">
                {slotOptions.map((slot) => (
                  <option key={slot} value={slot} />
                ))}
              </datalist>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {submitting ? "Booking appointment..." : "Book appointment"}
            </button>
          </form>
        </SectionCard>

        <SectionCard title="Appointment Details" description="Select an appointment to inspect its queue token, prescription, and report.">
          {detailError ? <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{detailError}</p> : null}

          {!selectedAppointmentId ? (
            <p className="text-sm text-slate-500">No appointment selected yet.</p>
          ) : detailLoading ? (
            <p className="text-sm text-slate-500">Loading appointment details...</p>
          ) : appointmentDetails ? (
            <div className="space-y-5 text-sm text-slate-700">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-slate-500">Appointment Date</p>
                  <p className="mt-2 text-base font-semibold text-slate-900">{formatDate(appointmentDetails.appointmentDate)}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-slate-500">Time Slot</p>
                  <p className="mt-2 text-base font-semibold text-slate-900">{appointmentDetails.timeSlot || "-"}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-slate-500">Appointment Status</p>
                  <div className="mt-2">
                    <StatusBadge value={appointmentDetails.status} />
                  </div>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-slate-500">Queue Token</p>
                  <p className="mt-2 text-base font-semibold text-slate-900">{appointmentDetails.queueEntry?.tokenNumber || "-"}</p>
                </div>
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 p-4">
                  <p className="text-sm font-medium text-slate-900">Prescription</p>
                  {selectedPrescription ? (
                    <div className="mt-3 space-y-3">
                      <ul className="space-y-2">
                        {getMedicineSummary(selectedPrescription.medicines).map((medicine) => (
                          <li key={medicine} className="rounded-2xl bg-slate-50 px-3 py-2">{medicine}</li>
                        ))}
                      </ul>
                      <p>Notes: {selectedPrescription.notes || "-"}</p>
                    </div>
                  ) : (
                    <p className="mt-3 text-slate-500">No prescription has been added for this appointment.</p>
                  )}
                </div>

                <div className="rounded-2xl border border-slate-200 p-4">
                  <p className="text-sm font-medium text-slate-900">Report</p>
                  {selectedReport ? (
                    <div className="mt-3 space-y-2">
                      <p>Diagnosis: {selectedReport.diagnosis || "-"}</p>
                      <p>Test Recommended: {selectedReport.testRecommended || "-"}</p>
                      <p>Remarks: {selectedReport.remarks || "-"}</p>
                    </div>
                  ) : (
                    <p className="mt-3 text-slate-500">No report has been added for this appointment.</p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">Select an appointment to load its full details.</p>
          )}
        </SectionCard>
      </div>

      <SectionCard title="My Appointments" description="Every appointment booked for the logged-in patient, including queue token and current queue status.">
        {loading ? (
          <p className="text-sm text-slate-500">Loading appointments...</p>
        ) : appointments.length === 0 ? (
          <p className="text-sm text-slate-500">No appointments found.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {appointments.map((appointment) => (
              <article key={appointment.id} className="rounded-3xl border border-slate-200 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm text-slate-500">{formatDate(appointment.appointmentDate)}</p>
                    <p className="mt-1 text-lg font-semibold text-slate-900">{appointment.timeSlot}</p>
                  </div>
                  <StatusBadge value={appointment.queueEntry?.status || appointment.status} />
                </div>

                <div className="mt-4 space-y-2 text-sm text-slate-600">
                  <p>Appointment Status: {appointment.status || "-"}</p>
                  <p>Queue Token: {appointment.queueEntry?.tokenNumber || "-"}</p>
                  <p>Created: {formatDateTime(appointment.createdAt)}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedAppointmentId(appointment.id)}
                  className="mt-5 rounded-2xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  View details
                </button>
              </article>
            ))}
          </div>
        )}
      </SectionCard>

      <div className="grid gap-6 xl:grid-cols-2">
        <SectionCard title="My Prescriptions" description="Prescriptions linked to appointments for the current patient.">
          {prescriptions.length === 0 ? (
            <p className="text-sm text-slate-500">No prescriptions available yet.</p>
          ) : (
            <div className="space-y-4">
              {prescriptions.map((prescription) => (
                <article key={prescription.id} className="rounded-2xl border border-slate-200 p-4">
                  <p className="text-sm text-slate-500">Appointment #{prescription.appointmentId || "-"}</p>
                  <ul className="mt-3 space-y-2 text-sm text-slate-700">
                    {getMedicineSummary(prescription.medicines).map((medicine) => (
                      <li key={medicine} className="rounded-2xl bg-slate-50 px-3 py-2">{medicine}</li>
                    ))}
                  </ul>
                  <p className="mt-3 text-sm text-slate-600">Notes: {prescription.notes || "-"}</p>
                </article>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard title="My Reports" description="Medical reports returned for the current patient.">
          {reports.length === 0 ? (
            <p className="text-sm text-slate-500">No reports available yet.</p>
          ) : (
            <div className="space-y-4">
              {reports.map((report) => (
                <article key={report.id} className="rounded-2xl border border-slate-200 p-4 text-sm text-slate-700">
                  <p className="text-slate-500">Appointment #{report.appointmentId || "-"}</p>
                  <p className="mt-3">Diagnosis: {report.diagnosis || "-"}</p>
                  <p className="mt-2">Test Recommended: {report.testRecommended || "-"}</p>
                  <p className="mt-2">Remarks: {report.remarks || "-"}</p>
                </article>
              ))}
            </div>
          )}
        </SectionCard>
      </div>
    </DashboardLayout>
  );
};

export default PatientDashboard;