import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

export const connectSocket = async (accessToken: string): Promise<Socket> => {
  if (!accessToken) throw new Error("No access token. User must log in.");

  if (!socket) {
    socket = io(process.env.EXPO_PUBLIC_BACKEND_SOCKET_URL as string, {
      auth: { token: accessToken.trim() },
      transports: ["websocket"],
      // reconnection: true, // Habilitar reconexión automática
      // reconnectionAttempts: 5, // Número máximo de intentos
      // reconnectionDelay: 1000, // Tiempo entre intentos
    });

    // Esperar a que se establezca la conexión
    await new Promise((resolve, reject) => {
      socket?.on("connect", () => {
        console.log("Socket connected", socket?.id);
        resolve(true);
      });

      socket?.on("connect_error", async (err) => {
        console.log("❌ Error de conexión:", err.message);
        reject(err);
      });
    });

    socket.on("disconnect", (reason) => {
      console.log("Socket disconnected:", reason);
    });
  }

  return socket;
};

export const getSocket = (): Socket | null => {
  return socket;
};

export const disconnectSocket = async () => {
  if (socket) {
    socket.disconnect();
    socket = null;
    console.log("Socket disconnected manually");
  }
};

export const reconnectSocket = async (accessToken: string): Promise<Socket> => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
  return connectSocket(accessToken);
};
