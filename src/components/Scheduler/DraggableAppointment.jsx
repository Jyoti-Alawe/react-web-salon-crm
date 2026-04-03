import React, { memo } from "react";
import { useDrag } from "react-dnd";
import AppointmentCard from "../AppointmentCard/AppointmentCard";
import PermissionGate from "../PermissionGate/PermissionGate";

const DraggableAppointment = memo(({ appointment, left, width, onEdit, onDelete }) => {
  const [{ isDragging }, dragRef] = useDrag({
    type: "APPOINTMENT",
    item: {
      id: appointment.id,
      start: appointment.start,
      end: appointment.end,
      stylistId: appointment.stylistId,
    },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  return (
    <div
      ref={dragRef}
      style={{
        position: "absolute",
        left,
        top: 4,
        width,
        zIndex: isDragging ? 100 : 2,
        cursor: "grab",
      }}
    >
      <AppointmentCard id={appointment.id} isDragging={isDragging} onClick={onEdit}>
        <AppointmentCard.Header />
        <AppointmentCard.Details />
        <PermissionGate permission="appt.update">
          <AppointmentCard.Actions onEdit={onEdit} onDelete={onDelete} />
        </PermissionGate>
      </AppointmentCard>
    </div>
  );
});

export default DraggableAppointment;
