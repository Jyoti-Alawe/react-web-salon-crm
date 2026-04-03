import React, { useState, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import { selectStylists, addStylist, updateStylist, deleteStylist } from "../../store/slices/stylistsSlice";
import { selectAllAppointments } from "../../store/slices/appointmentsSlice";
import PermissionGate from "../PermissionGate/PermissionGate";
import StylistModal from "../Modals/StylistModal";
import ConfirmModal from "../Modals/ConfirmModal";

const StaffView = () => {
  const dispatch = useDispatch();
  const stylists = useSelector(selectStylists);
  const appointments = useSelector(selectAllAppointments);

  const [stylistModal, setStylistModal] = useState({ open: false, stylist: null });
  const [deleteModal, setDeleteModal] = useState({ open: false, id: null });

  const getApptCount = (stylistId) => appointments.filter((a) => a.stylistId === stylistId).length;
  const getTodayCount = (stylistId) => {
    const today = new Date().toISOString().split("T")[0];
    return appointments.filter((a) => a.stylistId === stylistId && a.start.startsWith(today)).length;
  };

  const handleSave = useCallback((stylist) => {
    if (stylistModal.stylist) dispatch(updateStylist(stylist));
    else dispatch(addStylist(stylist));
  }, [dispatch, stylistModal.stylist]);

  const confirmDelete = useCallback(() => {
    if (deleteModal.id) dispatch(deleteStylist(deleteModal.id));
  }, [dispatch, deleteModal.id]);

  return (
    <div className="staff-view">
      <div className="staff-toolbar">
        <h2 className="section-title">👥 Staff Management</h2>
        <PermissionGate permission="staff.manage">
          <button className="btn-add-appt" onClick={() => setStylistModal({ open: true, stylist: null })}>
            + Add Stylist
          </button>
        </PermissionGate>
      </div>

      <div className="staff-grid">
        {stylists.map((stylist) => (
          <div key={stylist.id} className="staff-card">
            <div className="staff-card-header" style={{ background: `linear-gradient(135deg, ${stylist.color}22, ${stylist.color}44)` }}>
              <div className="staff-avatar-lg" style={{ background: stylist.color }}>
                {stylist.name.charAt(0)}
              </div>
              <div className="staff-color-bar" style={{ background: stylist.color }} />
            </div>
            <div className="staff-card-body">
              <h3 className="staff-card-name">{stylist.name}</h3>
              <p className="staff-card-specialty">{stylist.specialty}</p>
              <div className="staff-stats">
                <div className="staff-stat">
                  <span className="stat-num">{getApptCount(stylist.id)}</span>
                  <span className="stat-lbl">Total Appts</span>
                </div>
                <div className="staff-stat">
                  <span className="stat-num">{getTodayCount(stylist.id)}</span>
                  <span className="stat-lbl">Today</span>
                </div>
              </div>
              <div className="staff-card-color-preview">
                <div className="color-swatch" style={{ background: stylist.color }} />
                <span className="color-label">{stylist.color}</span>
              </div>
            </div>
            <PermissionGate permission="staff.manage">
              <div className="staff-card-actions">
                <button
                  className="action-btn edit"
                  onClick={() => setStylistModal({ open: true, stylist })}
                >
                  ✏️ Edit
                </button>
                <button
                  className="action-btn delete"
                  onClick={() => setDeleteModal({ open: true, id: stylist.id })}
                >
                  🗑️ Remove
                </button>
              </div>
            </PermissionGate>
          </div>
        ))}
      </div>

      <StylistModal
        isOpen={stylistModal.open}
        onClose={() => setStylistModal({ open: false, stylist: null })}
        onSave={handleSave}
        stylist={stylistModal.stylist}
      />
      <ConfirmModal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, id: null })}
        onConfirm={confirmDelete}
        title="Remove Stylist"
        message="Are you sure you want to remove this stylist? All their appointments will remain but become unassigned."
      />
    </div>
  );
};

export default StaffView;
