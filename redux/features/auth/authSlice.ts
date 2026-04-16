import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface User {
  id?: string;
  email: string;
  name: string;
  gender?: string;
  avatar: string | null;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
}

const initialState: AuthState = {
  user: null,
  accessToken: null,
  isAuthenticated: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (state, action: PayloadAction<{ user: User }>) => {
      state.user = action.payload.user;
      state.isAuthenticated = true;
    },
    setAccessToken: (state, action: PayloadAction<string | null>) => {
      state.accessToken = action.payload;
      state.isAuthenticated = !!action.payload;
    },

    resetAuth: () => initialState, // 👈 limpiamos todo el slice
  },
});

export const { setCredentials, resetAuth, setAccessToken } = authSlice.actions;
export default authSlice.reducer;

export const selectUser = (state: any) => state.auth.user;
export const selectAccessToken = (state: any) => state.auth.accessToken;
export const selectIsAuthenticated = (state: any) => state.auth.isAuthenticated;
