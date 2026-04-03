import { createSlice } from "@reduxjs/toolkit";
import { initialData } from "../../data/mockData";

const STORAGE_KEY = "salon_cr_appointments";
// Bump this version whenever mock data structure/dates change.
// A mismatch clears stale localStorage so fresh initialData is used.
const DATA_VERSION = "v3-today-dates";
const VERSION_KEY  = "salon_cr_data_version";

const loadFromStorage = () => {
  try {
    const version = localStorage.getItem(VERSION_KEY);
    if (version !== DATA_VERSION) {
      // Stale data (old hardcoded dates) — wipe and use fresh initialData
      localStorage.removeItem(STORAGE_KEY);
      localStorage.setItem(VERSION_KEY, DATA_VERSION);
      return null;
    }
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

const saveToStorage = (appointments) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
    localStorage.setItem(VERSION_KEY, DATA_VERSION);
  } catch {}
};

const appointmentsSlice = createSlice({
  name: "appointments",
  initialState: {
    items: loadFromStorage() || initialData.appointments,
  },
  reducers: {
    addAppointment: (state, action) => {
      state.items.push(action.payload);
      saveToStorage(state.items);
    },
    updateAppointment: (state, action) => {
      const idx = state.items.findIndex((a) => a.id === action.payload.id);
      if (idx !== -1) {
        state.items[idx] = { ...state.items[idx], ...action.payload };
        saveToStorage(state.items);
      }
    },
    deleteAppointment: (state, action) => {
      state.items = state.items.filter((a) => a.id !== action.payload);
      saveToStorage(state.items);
    },
    moveAppointment: (state, action) => {
      const { id, stylistId, start, end } = action.payload;
      const idx = state.items.findIndex((a) => a.id === id);
      if (idx !== -1) {
        state.items[idx] = { ...state.items[idx], stylistId, start, end };
        saveToStorage(state.items);
      }
    },
  },
});

export const { addAppointment, updateAppointment, deleteAppointment, moveAppointment } =
  appointmentsSlice.actions;

export const selectAppointmentsByStylist = (stylistId) => (state) =>
  state.appointments.items.filter((a) => a.stylistId === stylistId);

export const selectAllAppointments = (state) => state.appointments.items;

export default appointmentsSlice.reducer;
