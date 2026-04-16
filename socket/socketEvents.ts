import { getSocket } from "./socket";

export const testSocket = (payload: any, off: boolean = false) => {
  const socket = getSocket();

  if (!socket) {
    console.log("Socket is not connected");
    return;
  }

  if (off) {
    // Desactivar la inclusión de este evento
    socket.off("testSocket", payload);
  } else if (typeof payload === "function") {
    //payload es una función, agregarla como oyente
    socket.on("testSocket", payload);
  } else {
    // enviando carga útil como datos
    socket.emit("testSocket", payload);
  }
};

export const updateProfile = (payload: any, off: boolean = false) => {
  const socket = getSocket();

  if (!socket) {
    console.log("Socket is not connected");
    return;
  }

  if (off) {
    // Desactivar la inclusión de este evento
    socket.off("updateProfile", payload);
  } else if (typeof payload === "function") {
    //payload es una función, agregarla como oyente
    socket.on("updateProfile", payload);
    console.log("1");
  } else {
    // enviando carga útil como datos
    socket.emit("updateProfile", payload);
    console.log("2");
  }
};
