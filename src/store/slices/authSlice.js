import { createSlice } from "@reduxjs/toolkit";
import { initialData } from "../../data/mockData";

const AUTH_STORAGE_KEY = "salon_cr_current_user";

const loadUser = () => {
  try {
    const saved = localStorage.getItem(AUTH_STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

const authSlice = createSlice({
  name: "auth",
  initialState: {
    currentUser: loadUser() || initialData.currentUser,
    users: initialData.users,
  },
  reducers: {
    switchUser: (state, action) => {
      const user = state.users.find((u) => u.id === action.payload);
      if (user) {
        state.currentUser = user;
        try {
          localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
        } catch {}
      }
    },
  },
});

export const { switchUser } = authSlice.actions;

export const selectCurrentUser = (state) => state.auth.currentUser;
export const selectUsers = (state) => state.auth.users;
export const selectPermissions = (state) => state.auth.currentUser.permissions;

export default authSlice.reducer;
