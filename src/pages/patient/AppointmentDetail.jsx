import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import SectionCard from "../../components/SectionCard";
import StatusBadge from "../../components/StatusBadge";
import { patientService } from "../../services/patientService";
import { formatDate, getErrorMessage, getMedicineSummary } from "../../utils/cms";

const AppointmentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await patientService.getAppointmentDetails(id);
        if (!ignore) setAppointment(data);
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err, "Unable to load appointment details."));
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    void load();
    return () => {
      ignore = true;
    };
  }, [id]);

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
          <h1 className="text-2xl font-semibold text-slate-900">Appointment Details</h1>
          <p className="mt-0.5 text-sm text-slate-500">Appointment #{id}</p>
        </div>
      </div>

      {error && (
        <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading appointment details...</p>
      ) : appointment ? (
        <>
          <SectionCard title="Appointment Information">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  label: "Date",
                  value: formatDate(appointment.appointmentDate),
                },
                { label: "Time Slot", value: appointment.timeSlot || "-" },
                {
                  label: "Status",
                  value: <StatusBadge value={appointment.status} />,
                },
                {
                  label: "Queue Token",
                  value: appointment.queueEntry?.tokenNumber
                    ? `#${appointment.queueEntry.tokenNumber}`
                    : "-",
                },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">{item.label}</p>
                  <div className="mt-2 text-lg font-semibold text-slate-900">{item.value}</div>
                </div>
              ))}
            </div>
          </SectionCard>

          <div className="grid gap-6 lg:grid-cols-2">
            <SectionCard
              title="Prescription"
              description="Medicines and notes prescribed by the doctor."
            >
              {appointment.prescription ? (
                <div className="space-y-3 text-sm">
                  <ul className="space-y-2">
                    {getMedicineSummary(appointment.prescription.medicines).map((m) => (
                      <li key={m} className="rounded-2xl bg-slate-50 px-4 py-3 text-slate-700">
                        {m}
                      </li>
                    ))}
                  </ul>
                  {appointment.prescription.notes && (
                    <p className="text-slate-600">Notes: {appointment.prescription.notes}</p>
                  )}
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  No prescription has been added for this appointment yet.
                </p>
              )}
            </SectionCard>

            <SectionCard
              title="Report"
              description="Diagnosis and recommendations from the doctor."
            >
              {appointment.report ? (
                <div className="space-y-2 text-sm text-slate-700">
                  <p>
                    <span className="text-slate-500">Diagnosis: </span>
                    {appointment.report.diagnosis || "-"}
                  </p>
                  <p>
                    <span className="text-slate-500">Test Recommended: </span>
                    {appointment.report.testRecommended || "-"}
                  </p>
                  <p>
                    <span className="text-slate-500">Remarks: </span>
                    {appointment.report.remarks || "-"}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  No report has been added for this appointment yet.
                </p>
              )}
            </SectionCard>
          </div>
        </>
      ) : null}
    </div>
  );
};

export default AppointmentDetail;
