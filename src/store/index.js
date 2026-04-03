import { configureStore } from "@reduxjs/toolkit";
import appointmentsReducer from "./slices/appointmentsSlice";
import authReducer from "./slices/authSlice";
import stylistsReducer from "./slices/stylistsSlice";

export const store = configureStore({
  reducer: {
    appointments: appointmentsReducer,
    auth: authReducer,
    stylists: stylistsReducer,
  },
});
