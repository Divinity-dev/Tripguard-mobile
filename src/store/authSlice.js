import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  initialized: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    authRequestStart(state) {
      state.isLoading = true;
      state.error = null;
    },
    authSuccess(state, action) {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.isLoading = false;
      state.error = null;
      state.initialized = true;
    },
    authFailure(state, action) {
      state.isLoading = false;
      state.error = action.payload || "Authentication failed.";
    },
    setUser(state, action) {
      state.user = action.payload;
      state.isAuthenticated = Boolean(action.payload);
      state.initialized = true;
    },
    logout(state) {
      state.user = null;
      state.isAuthenticated = false;
      state.isLoading = false;
      state.error = null;
      state.initialized = true;
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
});

export const {
  authRequestStart,
  authSuccess,
  authFailure,
  setUser,
  logout,
  clearAuthError,
} = authSlice.actions;

export default authSlice.reducer;