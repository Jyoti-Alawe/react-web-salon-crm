import { useMemo } from "react";
import { initialData } from "../data/mockData";

const { shopOpenTime, shopCloseTime, slotInterval } = initialData.config;

export const useScheduler = () => {
  const timeSlots = useMemo(() => {
    const slots = [];
    const [openH, openM] = shopOpenTime.split(":").map(Number);
    const [closeH, closeM] = shopCloseTime.split(":").map(Number);
    const openMinutes = openH * 60 + openM;
    const closeMinutes = closeH * 60 + closeM;

    for (let m = openMinutes; m < closeMinutes; m += slotInterval) {
      const h = Math.floor(m / 60);
      const min = m % 60;
      const ampm = h >= 12 ? "PM" : "AM";
      const displayH = h > 12 ? h - 12 : h === 0 ? 12 : h;
      const label = `${displayH}:${String(min).padStart(2, "0")} ${ampm}`;
      slots.push({ minutes: m, label, hour: h, minute: min });
    }
    return slots;
  }, []);

  const getSlotIndex = (isoString) => {
    const timePart = isoString.split("T")[1];
    const [h, m] = timePart.split(":").map(Number);
    const [openH, openM] = shopOpenTime.split(":").map(Number);
    const openMinutes = openH * 60 + openM;
    const apptMinutes = h * 60 + m;
    return (apptMinutes - openMinutes) / slotInterval;
  };

  const getDurationSlots = (startIso, endIso) => {
    const [sh, sm] = startIso.split("T")[1].split(":").map(Number);
    const [eh, em] = endIso.split("T")[1].split(":").map(Number);
    const startMins = sh * 60 + sm;
    const endMins = eh * 60 + em;
    return (endMins - startMins) / slotInterval;
  };

  const slotToIso = (slotIndex, dateStr) => {
    const [openH, openM] = shopOpenTime.split(":").map(Number);
    const openMinutes = openH * 60 + openM;
    const targetMinutes = openMinutes + slotIndex * slotInterval;
    const h = Math.floor(targetMinutes / 60);
    const m = targetMinutes % 60;
    return `${dateStr}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00`;
  };

  const addMinutesToIso = (isoString, durationMs) => {
    const dateStr = isoString.split("T")[0];
    const [h, m] = isoString.split("T")[1].split(":").map(Number);
    const totalMins = h * 60 + m + Math.round(durationMs / 60000);
    const newH = Math.floor(totalMins / 60);
    const newM = totalMins % 60;
    return `${dateStr}T${String(newH).padStart(2, "0")}:${String(newM).padStart(2, "0")}:00`;
  };

  const getDateStr = (isoString) => isoString.split("T")[0];

  return { timeSlots, getSlotIndex, getDurationSlots, slotToIso, addMinutesToIso, getDateStr, slotInterval };
};
