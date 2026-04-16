import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface SocketState {
  currentSocketId: string | null;
}

const initialState: SocketState = {
  currentSocketId: null,
};

const socketSlice = createSlice({
  name: "socket",
  initialState,
  reducers: {
    setCurrentSocketId: (state, action: PayloadAction<string | null>) => {
      state.currentSocketId = action.payload;
    },
    resetSocket: () => initialState,
  },
});

export const { setCurrentSocketId, resetSocket } = socketSlice.actions;
export default socketSlice.reducer;
