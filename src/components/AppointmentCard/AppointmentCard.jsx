import React, { createContext, useContext, memo } from "react";
import { useSelector } from "react-redux";
import { selectAllAppointments } from "../../store/slices/appointmentsSlice";
import { selectStylists } from "../../store/slices/stylistsSlice";

const AppointmentContext = createContext(null);

const useAppointmentContext = () => {
  const ctx = useContext(AppointmentContext);
  if (!ctx) throw new Error("AppointmentCard sub-components must be inside AppointmentCard");
  return ctx;
};

const STATUS_COLORS = {
  confirmed: { bg: "rgba(34,197,94,0.15)", border: "#22c55e", text: "#16a34a" },
  pending: { bg: "rgba(251,191,36,0.15)", border: "#fbbf24", text: "#d97706" },
  cancelled: { bg: "rgba(239,68,68,0.15)", border: "#ef4444", text: "#dc2626" },
};

// Sub-components
const Header = memo(() => {
  const { appointment, stylist } = useAppointmentContext();
  return (
    <div className="appt-header">
      <span className="appt-client">{appointment.clientName}</span>
      <span
        className="appt-status"
        style={{ color: STATUS_COLORS[appointment.status]?.text || "#666" }}
      >
        {appointment.status}
      </span>
    </div>
  );
});

const Details = memo(() => {
  const { appointment } = useAppointmentContext();
  const start = new Date(appointment.start);
  const end = new Date(appointment.end);
  const fmt = (d) =>
    d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
  return (
    <div className="appt-details">
      <span className="appt-service">{appointment.service}</span>
      <span className="appt-time">
        {fmt(start)} – {fmt(end)} 
      </span>
    </div>
  );
});

const Actions = memo(({ onEdit, onDelete }) => {
  return (
    <div className="appt-actions" onClick={(e) => e.stopPropagation()}>
      <button className="appt-btn edit" onClick={onEdit} title="Edit">
        ✏️
      </button>
      <button className="appt-btn delete" onClick={onDelete} title="Delete">
        🗑️
      </button>
    </div>
  );
});

// Main compound component
const AppointmentCard = memo(({ id, children, onClick, isDragging, style }) => {
  const appointments = useSelector(selectAllAppointments);
  const stylists = useSelector(selectStylists);
  const appointment = appointments.find((a) => a.id === id);
  const stylist = stylists.find((s) => s.id === appointment?.stylistId);

  if (!appointment) return null;

  const statusStyle = STATUS_COLORS[appointment.status] || STATUS_COLORS.confirmed;

  return (
    <AppointmentContext.Provider value={{ appointment, stylist }}>
      <div
        className={`appointment-card ${isDragging ? "dragging" : ""}`}
        onClick={onClick}
        style={{
          borderLeft: `3px solid ${stylist?.color || "#888"}`,
          background: statusStyle.bg,
          borderTop: `1px solid ${statusStyle.border}`,
          borderRight: `1px solid ${statusStyle.border}`,
          borderBottom: `1px solid ${statusStyle.border}`,
          opacity: isDragging ? 0.5 : 1,
          ...style,
        }}
      >
        {children}
      </div>
    </AppointmentContext.Provider>
  );
});

AppointmentCard.Header = Header;
AppointmentCard.Details = Details;
AppointmentCard.Actions = Actions;

export default AppointmentCard;
