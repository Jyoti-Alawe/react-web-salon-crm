import { createSlice } from "@reduxjs/toolkit";
import { initialData } from "../../data/mockData";

const STORAGE_KEY = "salon_cr_stylists";

const loadFromStorage = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

const saveToStorage = (stylists) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stylists));
  } catch {}
};

const stylistsSlice = createSlice({
  name: "stylists",
  initialState: {
    items: loadFromStorage() || initialData.stylists,
  },
  reducers: {
    addStylist: (state, action) => {
      state.items.push(action.payload);
      saveToStorage(state.items);
    },
    updateStylist: (state, action) => {
      const idx = state.items.findIndex((s) => s.id === action.payload.id);
      if (idx !== -1) {
        state.items[idx] = { ...state.items[idx], ...action.payload };
        saveToStorage(state.items);
      }
    },
    deleteStylist: (state, action) => {
      state.items = state.items.filter((s) => s.id !== action.payload);
      saveToStorage(state.items);
    },
  },
});

export const { addStylist, updateStylist, deleteStylist } = stylistsSlice.actions;

export const selectStylists = (state) => state.stylists.items;

export default stylistsSlice.reducer;
