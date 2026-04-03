import React, { useState, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import { selectAllAppointments, updateAppointment, deleteAppointment, addAppointment } from "../../store/slices/appointmentsSlice";
import { selectStylists } from "../../store/slices/stylistsSlice";
import PermissionGate from "../PermissionGate/PermissionGate";
import AppointmentModal from "../Modals/AppointmentModal";
import ConfirmModal from "../Modals/ConfirmModal";

const STATUS_COLORS = {
  confirmed: { bg: "rgba(34,197,94,0.12)", border: "#22c55e", text: "#16a34a" },
  pending: { bg: "rgba(251,191,36,0.12)", border: "#fbbf24", text: "#d97706" },
  cancelled: { bg: "rgba(239,68,68,0.12)", border: "#ef4444", text: "#dc2626" },
};

const AppointmentsList = () => {
  const dispatch = useDispatch();
  const appointments = useSelector(selectAllAppointments);
  const stylists = useSelector(selectStylists);

  const [editModal, setEditModal] = useState({ open: false, appointment: null });
  const [deleteModal, setDeleteModal] = useState({ open: false, id: null });
  const [addModal, setAddModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterStylist, setFilterStylist] = useState("all");
  const [search, setSearch] = useState("");

  const getStylist = (id) => stylists.find((s) => s.id === id);

  const filtered = appointments.filter((a) => {
    if (filterStatus !== "all" && a.status !== filterStatus) return false;
    if (filterStylist !== "all" && a.stylistId !== filterStylist) return false;
    if (search && !a.clientName.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => new Date(a.start) - new Date(b.start));

  const handleSaveEdit = useCallback((appt) => dispatch(updateAppointment(appt)), [dispatch]);
  const handleSaveAdd = useCallback((appt) => dispatch(addAppointment(appt)), [dispatch]);
  const confirmDelete = useCallback(() => {
    if (deleteModal.id) dispatch(deleteAppointment(deleteModal.id));
  }, [dispatch, deleteModal.id]);

  const fmtDateTime = (iso) => {
    const d = new Date(iso);
    return d.toLocaleString("en-US", {
      month: "short", day: "numeric", year: "numeric",
      hour: "numeric", minute: "2-digit", hour12: true,
    });
  };

  const fmtTime = (iso) =>
    new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });

  return (
    <div className="list-view">
      <div className="list-toolbar">
        <div className="list-filters">
          <input
            className="filter-search"
            placeholder="🔍 Search client..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select className="filter-select" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="all">All Status</option>
            <option value="confirmed">Confirmed</option>
            <option value="pending">Pending</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <select className="filter-select" value={filterStylist} onChange={(e) => setFilterStylist(e.target.value)}>
            <option value="all">All Stylists</option>
            {stylists.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <PermissionGate permission="appt.create">
          <button className="btn-add-appt" onClick={() => setAddModal(true)}>+ New Appointment</button>
        </PermissionGate>
      </div>

      <div className="list-stats">
        <div className="stat-pill">Total: <strong>{filtered.length}</strong></div>
        <div className="stat-pill confirmed">Confirmed: <strong>{filtered.filter(a => a.status === "confirmed").length}</strong></div>
        <div className="stat-pill pending">Pending: <strong>{filtered.filter(a => a.status === "pending").length}</strong></div>
        <div className="stat-pill cancelled">Cancelled: <strong>{filtered.filter(a => a.status === "cancelled").length}</strong></div>
      </div>

      {sorted.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <p>No appointments found</p>
        </div>
      ) : (
        <div className="appt-table-wrap">
          <table className="appt-table">
            <thead>
              <tr>
                <th>Client</th>
                <th>Service</th>
                <th>Stylist</th>
                <th>Date & Time</th>
                <th>Duration</th>
                <th>Status</th>
                <th>Notes</th>
                <PermissionGate permission="appt.update"><th>Actions</th></PermissionGate>
              </tr>
            </thead>
            <tbody>
              {sorted.map((appt) => {
                const stylist = getStylist(appt.stylistId);
                const statusStyle = STATUS_COLORS[appt.status] || STATUS_COLORS.confirmed;
                const durationMs = new Date(appt.end) - new Date(appt.start);
                const durationMins = durationMs / (1000 * 60);
                const durationLabel = durationMins >= 60
                  ? `${Math.floor(durationMins / 60)}h${durationMins % 60 > 0 ? ` ${durationMins % 60}m` : ""}`
                  : `${durationMins}m`;

                return (
                  <tr key={appt.id} className="appt-row">
                    <td className="td-client">
                      <div className="client-avatar">{appt.clientName.charAt(0)}</div>
                      <span>{appt.clientName}</span>
                    </td>
                    <td>{appt.service}</td>
                    <td>
                      <div className="stylist-chip">
                        <div className="chip-dot" style={{ background: stylist?.color }} />
                        {stylist?.name || "—"} 
                      </div>
                    </td>
                    <td className="td-time">
                      <div>{fmtDateTime(appt.start)}</div>
                      <span className="time-range">{fmtTime(appt.start)} – {fmtTime(appt.end)}</span>
                    </td>
                    <td>{durationLabel}</td>
                    <td>
                      <span
                        className="status-badge"
                        style={{ background: statusStyle.bg, color: statusStyle.text, border: `1px solid ${statusStyle.border}` }}
                      >
                        {appt.status}
                      </span>
                    </td>
                    <td className="td-notes">{appt.notes || "—"}</td>
                    <PermissionGate permission="appt.update">
                      <td>
                        <div className="row-actions">
                          <button className="action-btn edit" onClick={() => setEditModal({ open: true, appointment: appt })} title="Edit">✏️</button>
                          <PermissionGate permission="appt.delete">
                            <button className="action-btn delete" onClick={() => setDeleteModal({ open: true, id: appt.id })} title="Delete">🗑️</button>
                          </PermissionGate>
                        </div>
                      </td>
                    </PermissionGate>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <AppointmentModal
        isOpen={editModal.open}
        onClose={() => setEditModal({ open: false, appointment: null })}
        onSave={handleSaveEdit}
        appointment={editModal.appointment}
      />
      <AppointmentModal
        isOpen={addModal}
        onClose={() => setAddModal(false)}
        onSave={handleSaveAdd}
      />
      <ConfirmModal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, id: null })}
        onConfirm={confirmDelete}
        title="Delete Appointment"
        message="Are you sure you want to delete this appointment? This cannot be undone."
      />
    </div>
  );
};

export default AppointmentsList;
