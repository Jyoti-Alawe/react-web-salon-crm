import React, { memo, useCallback, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { selectStylists } from "../../store/slices/stylistsSlice";
import { addAppointment } from "../../store/slices/appointmentsSlice";
import { useScheduler } from "../../hooks/useScheduler";
import StylistRow from "./StylistRow";
import PermissionGate from "../PermissionGate/PermissionGate";
import AppointmentModal from "../Modals/AppointmentModal";

const SLOT_WIDTH = 80;

const TimeHeader = memo(({ timeSlots }) => (
  <div className="scheduler-header">
    <div className="stylist-label-header">Stylists</div>
    <div className="time-slots-header" style={{ width: timeSlots.length * SLOT_WIDTH }}>
      {timeSlots.map((slot, i) => (
        <div key={i} className="time-slot-label" style={{ width: SLOT_WIDTH }}>
          {slot.minute === 0 ? (
            <span className="time-hour">{slot.label}</span>
          ) : (
            <span className="time-half">{slot.label}</span>
          )}
        </div>
      ))}
    </div>
  </div>
));

const Scheduler = () => {
  const dispatch = useDispatch();
  const stylists = useSelector(selectStylists);
  const { timeSlots, getSlotIndex, getDurationSlots, slotToIso, addMinutesToIso, getDateStr } = useScheduler();
  const [addModal, setAddModal] = useState(false);
  const [selectedDate] = useState(() => new Date().toISOString().split("T")[0]);

  const handleAddAppointment = useCallback((appt) => {
    dispatch(addAppointment(appt));
  }, [dispatch]);
  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
  };
  return (
    <DndProvider backend={HTML5Backend}>
      <div className="scheduler-container">
        <div className="scheduler-toolbar">
          <div className="toolbar-left">
            <h2 className="scheduler-title">
              📅 Schedule — {formatDate(selectedDate)}
            </h2>
            <span className="scheduler-subtitle">{stylists.length} Stylists · {timeSlots.length} slots</span>
          </div>
          <PermissionGate permission="appt.create">
            <button className="btn-add-appt" onClick={() => setAddModal(true)}>
              + New Appointment
            </button>
          </PermissionGate>
        </div>

        <div className="scheduler-scroll-wrapper">
          <div className="scheduler-grid">
            <TimeHeader timeSlots={timeSlots} />
            <div className="scheduler-rows">
              {stylists.map((stylist) => (
                <StylistRow
                  key={stylist.id}
                  stylist={stylist}
                  timeSlots={timeSlots}
                  getSlotIndex={getSlotIndex}
                  getDurationSlots={getDurationSlots}
                  slotToIso={slotToIso}
                  addMinutesToIso={addMinutesToIso}
                  getDateStr={getDateStr}
                  selectedDate={selectedDate}
                />
              ))}
            </div>
          </div>
        </div>

        <PermissionGate permission="appt.create">
          <AppointmentModal
            isOpen={addModal}
            onClose={() => setAddModal(false)}
            onSave={handleAddAppointment}
            defaultDate={selectedDate}
          />
        </PermissionGate>
      </div>
    </DndProvider>
  );
};

export default Scheduler;
