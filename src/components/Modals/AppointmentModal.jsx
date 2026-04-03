import React, { useState, useEffect, useCallback } from "react";
import { useSelector } from "react-redux";
import { selectStylists } from "../../store/slices/stylistsSlice";
import { selectAllAppointments } from "../../store/slices/appointmentsSlice";
import { v4 as uuidv4 } from "uuid";

const SERVICES = [
  "Haircut", "Hair Color", "Highlights", "Balayage", "Blowout",
  "Styling", "Bridal Package", "Beard Trim", "Facial", "Manicure",
];

const STATUS_OPTIONS = ["confirmed", "pending", "cancelled"];

const timeToMins = (hhmm) => {
  if (!hhmm) return 0;
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + (m || 0);
};

const isoToMins = (iso) => {
  const t = iso.split("T")[1] || "00:00:00";
  return timeToMins(t.slice(0, 5));
};

const fmtHHMM = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const dh   = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return `${dh}:${String(m || 0).padStart(2, "0")} ${ampm}`;
};

// Returns the conflicting appointment or null
const findConflict = (allAppointments, { id, stylistId, date, startTime, endTime }) => {
  const newS = timeToMins(startTime);
  const newE = timeToMins(endTime);
  if (newS >= newE) return null; // time order error handled separately

  return allAppointments.find((a) => {
    if (a.id === id)                        return false; // skip self (edit)
    if (a.stylistId !== stylistId)          return false; // different stylist
    if (!a.start.startsWith(date))          return false; // different date
    const aS = isoToMins(a.start);
    const aE = isoToMins(a.end);
    // Standard overlap: new interval overlaps existing interval
    return newS < aE && newE > aS;
  }) || null;
};

// ─────────────────────────────────────────────────────────────────────────────

const AppointmentModal = ({ isOpen, onClose, onSave, appointment, defaultStylistId, defaultDate }) => {
  const stylists        = useSelector(selectStylists);
  const allAppointments = useSelector(selectAllAppointments);

  const blankForm = useCallback(() => ({
    clientName: "",
    service:    SERVICES[0],
    stylistId:  defaultStylistId || stylists[0]?.id || "",
    date:       defaultDate || new Date().toISOString().split("T")[0],
    startTime:  "09:00",
    endTime:    "10:00",
    status:     "confirmed",
    notes:      "",
  }), [defaultStylistId, defaultDate, stylists]);

  const [form,    setForm]    = useState(blankForm);
  const [errors,  setErrors]  = useState({});
  const [conflict, setConflict] = useState(null); // live overlap result

  // ── Reset form whenever modal opens/closes or appointment changes ─────────
  useEffect(() => {
    if (!isOpen) return;
    if (appointment) {
      setForm({
        clientName: appointment.clientName,
        service:    appointment.service || SERVICES[0],
        stylistId:  appointment.stylistId,
        date:       appointment.start.split("T")[0],
        startTime:  appointment.start.split("T")[1].slice(0, 5),
        endTime:    appointment.end.split("T")[1].slice(0, 5),
        status:     appointment.status,
        notes:      appointment.notes || "",
      });
    } else {
      setForm(blankForm());
    }
    setErrors({});
    setConflict(null);
  }, [isOpen, appointment]);

  // Live overlap check — runs every time relevant fields change
  useEffect(() => {
    if (!isOpen) return;
    const c = findConflict(allAppointments, {
      id:        appointment?.id || "__new__",
      stylistId: form.stylistId,
      date:      form.date,
      startTime: form.startTime,
      endTime:   form.endTime,
    });
    setConflict(c || null);
  }, [form.stylistId, form.date, form.startTime, form.endTime, allAppointments, isOpen, appointment]);

  if (!isOpen) return null;

  //  Field change handler 
  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  //  Submit 
  const handleSubmit = () => {
    const e = {};
    if (!form.clientName.trim()) e.clientName = "Client name is required";
    if (!form.stylistId)         e.stylistId  = "Stylist is required";
    if (timeToMins(form.startTime) >= timeToMins(form.endTime)) {
      e.time = "End time must be after start time";
    }
    if (conflict) {
      e.overlap = true; 
    }

    if (Object.keys(e).length > 0) {
      setErrors(e);
      return;
    }

    onSave({
      id:         appointment?.id || uuidv4(),
      stylistId:  form.stylistId,
      clientName: form.clientName.trim(),
      service:    form.service,
      start:      `${form.date}T${form.startTime}:00`,
      end:        `${form.date}T${form.endTime}:00`,
      status:     form.status,
      notes:      form.notes,
    });
    onClose();
  };

  // Conflict banner message logic
  const conflictMsg = conflict
    ? (() => {
        const stylist    = stylists.find((s) => s.id === form.stylistId);
        const startDisp  = conflict.start.split("T")[1].slice(0, 5);
        const endDisp    = conflict.end.split("T")[1].slice(0, 5);
        return `⚠️ ${stylist?.name || "This stylist"} already has "${conflict.clientName}" booked from ${fmtHHMM(startDisp)} to ${fmtHHMM(endDisp)}. Choose a different time or stylist.`;
      })()
    : null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{appointment ? "Edit Appointment" : "New Appointment"}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">

          {/* Live conflict banner */}
          {conflictMsg && (
            <div className="overlap-error-banner">
              {conflictMsg}
            </div>
          )}

          <div className="form-group">
            <label>Client Name *</label>
            <input
              value={form.clientName}
              onChange={set("clientName")}
              placeholder="Enter client name"
              className={errors.clientName ? "error" : ""}
            />
            {errors.clientName && <span className="error-msg">{errors.clientName}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Service</label>
              <select value={form.service} onChange={set("service")}>
                {SERVICES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Status</label>
              <select value={form.status} onChange={set("status")}>
                {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Stylist *</label>
            <select
              value={form.stylistId}
              onChange={set("stylistId")}
              className={errors.stylistId ? "error" : ""}
            >
              {stylists.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            {errors.stylistId && <span className="error-msg">{errors.stylistId}</span>}
          </div>

          <div className="form-group">
            <label>Date</label>
            <input type="date" value={form.date} onChange={set("date")} />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Start Time</label>
              <input
                type="time"
                value={form.startTime}
                onChange={set("startTime")}
                className={conflict ? "error" : ""}
              />
            </div>
            <div className="form-group">
              <label>End Time</label>
              <input
                type="time"
                value={form.endTime}
                onChange={set("endTime")}
                className={conflict ? "error" : ""}
              />
            </div>
          </div>
          {errors.time && <span className="error-msg">{errors.time}</span>}

          <div className="form-group">
            <label>Notes</label>
            <textarea
              value={form.notes}
              onChange={set("notes")}
              placeholder="Optional notes..."
              rows={3}
            />
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button
            className={`btn-save ${conflict ? "btn-save-blocked" : ""}`}
            onClick={handleSubmit}
            title={conflict ? "Resolve the time conflict first" : ""}
          >
            {appointment ? "Save Changes" : "Create Appointment"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AppointmentModal;
