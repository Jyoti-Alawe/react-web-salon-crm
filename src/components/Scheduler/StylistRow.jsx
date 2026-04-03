import React, { memo, useCallback, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useDrop } from "react-dnd";
import {
  selectAllAppointments,
  moveAppointment,
  deleteAppointment,
  updateAppointment,
} from "../../store/slices/appointmentsSlice";
import AppointmentCard from "../AppointmentCard/AppointmentCard";
import PermissionGate from "../PermissionGate/PermissionGate";
import AppointmentModal from "../Modals/AppointmentModal";
import ConfirmModal from "../Modals/ConfirmModal";
import DraggableAppointment from "./DraggableAppointment";

const SLOT_WIDTH = 80;

const OverlapToast = ({ message, onDone }) => {
  React.useEffect(() => {
    const t = setTimeout(onDone, 3500);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <div className="overlap-toast">
      ⚠️ {message}
    </div>
  );
};

const StylistRow = memo(({
  stylist,
  timeSlots,
  getSlotIndex,
  getDurationSlots,
  slotToIso,
  addMinutesToIso,
  getDateStr,
  selectedDate,
}) => {
  const dispatch = useDispatch();
  const allAppointments = useSelector(selectAllAppointments);
  const appointments = allAppointments.filter((a) => a.stylistId === stylist.id);
  const [editModal, setEditModal] = useState({ open: false, appointment: null });
  const [deleteModal, setDeleteModal] = useState({ open: false, id: null });
  const [overlapError, setOverlapError] = useState(null);

  const checkOverlap = useCallback((apptId, targetStylistId, newStartIso, newEndIso) => {
    const [nsh, nsm] = newStartIso.split("T")[1].split(":").map(Number);
    const [neh, nem] = newEndIso.split("T")[1].split(":").map(Number);
    const newS = nsh * 60 + nsm;
    const newE = neh * 60 + nem;

    return allAppointments.some((a) => {
      if (a.id === apptId) return false;
      if (a.stylistId !== targetStylistId) return false;
      const [ash, asm] = a.start.split("T")[1].split(":").map(Number);
      const [aeh, aem] = a.end.split("T")[1].split(":").map(Number);
      const aS = ash * 60 + asm;
      const aE = aeh * 60 + aem;
      return newS < aE && newE > aS;
    });
  }, [allAppointments]);

  const [{ isOver, canDrop }, dropRef] = useDrop({
    accept: "APPOINTMENT",
    drop: (item, monitor) => {
      const offset = monitor.getClientOffset();
      const rowEl = document.getElementById(`row-${stylist.id}`);
      if (!rowEl || !offset) return;

      const rowRect = rowEl.getBoundingClientRect();
      const relX = offset.x - rowRect.left;
      const slotIndex = Math.floor(relX / SLOT_WIDTH);
      const clampedSlot = Math.max(0, Math.min(slotIndex, timeSlots.length - 1));

      const dateStr = getDateStr(item.start);
      const newStart = slotToIso(clampedSlot, dateStr);
      const [sh, sm] = item.start.split("T")[1].split(":").map(Number);
      const [eh, em] = item.end.split("T")[1].split(":").map(Number);
      const durationMins = (eh * 60 + em) - (sh * 60 + sm);
      const newEnd = addMinutesToIso(newStart, durationMins * 60000);

      if (newStart === item.start && stylist.id === item.stylistId) {
        return;
      }

      const hasOverlap = checkOverlap(item.id, stylist.id, newStart, newEnd);
      if (hasOverlap) {
        const [h, m] = newStart.split("T")[1].split(":").map(Number);
        const ampm = h >= 12 ? "PM" : "AM";
        const displayH = h > 12 ? h - 12 : h === 0 ? 12 : h;
        const timeLabel = `${displayH}:${String(m).padStart(2, "0")} ${ampm}`;
        setOverlapError(
          `${stylist.name} already has an appointment at ${timeLabel}. Please choose a different time.`
        );
        return;
      }

      dispatch(moveAppointment({ id: item.id, stylistId: stylist.id, start: newStart, end: newEnd }));
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop(),
    }),
  });

  const handleEdit = useCallback((appointment) => {
    setEditModal({ open: true, appointment });
  }, []);

  const handleDelete = useCallback((id) => {
    setDeleteModal({ open: true, id });
  }, []);

  const handleSaveEdit = useCallback((appt) => {
    dispatch(updateAppointment(appt));
  }, [dispatch]);

  const confirmDelete = useCallback(() => {
    if (deleteModal.id) dispatch(deleteAppointment(deleteModal.id));
  }, [dispatch, deleteModal.id]);

  return (
    <>
      <div className="scheduler-row">
        <div className="stylist-label" style={{ borderLeft: `4px solid ${stylist.color}` }}>
          <div className="stylist-avatar" style={{ background: stylist.color }}>
            {stylist.name.charAt(0)}
          </div>
          <div className="stylist-info">
            <span className="stylist-name">{stylist.name}</span>
            <span className="stylist-specialty">{stylist.specialty}</span>
          </div>
        </div>

        <div
          id={`row-${stylist.id}`}
          ref={dropRef}
          className={`slots-row ${isOver && canDrop ? "drop-active" : ""}`}
          style={{ width: timeSlots.length * SLOT_WIDTH }}
        >
          {timeSlots.map((slot, i) => (
            <div
              key={i}
              className="time-slot-cell"
              style={{ width: SLOT_WIDTH, left: i * SLOT_WIDTH }}
            />
          ))}

          {appointments.map((appt) => {
            const slotIdx = getSlotIndex(appt.start);
            const durationSlots = getDurationSlots(appt.start, appt.end);
            const left = slotIdx * SLOT_WIDTH;
            const width = durationSlots * SLOT_WIDTH - 4;

            return (
              <PermissionGate
                key={appt.id}
                permission="appt.move"
                fallback={
                  <div style={{ position: "absolute", left, top: 4, width, zIndex: 2 }}>
                    <AppointmentCard id={appt.id}>
                      <AppointmentCard.Header />
                      <AppointmentCard.Details />
                    </AppointmentCard>
                  </div>
                }
              >
                <DraggableAppointment
                  appointment={appt}
                  left={left}
                  width={width}
                  onEdit={() => handleEdit(appt)}
                  onDelete={() => handleDelete(appt.id)}
                />
              </PermissionGate>
            );
          })}
        </div>
      </div>
      {overlapError && (
        <OverlapToast message={overlapError} onDone={() => setOverlapError(null)} />
      )}
      <PermissionGate permission="appt.update">
        <AppointmentModal
          isOpen={editModal.open}
          onClose={() => setEditModal({ open: false, appointment: null })}
          onSave={handleSaveEdit}
          appointment={editModal.appointment}
        />
      </PermissionGate>

      <PermissionGate permission="appt.delete">
        <ConfirmModal
          isOpen={deleteModal.open}
          onClose={() => setDeleteModal({ open: false, id: null })}
          onConfirm={confirmDelete}
          title="Delete Appointment"
          message="Are you sure you want to delete this appointment? This cannot be undone."
        />
      </PermissionGate>
    </>
  );
});

export default StylistRow;
