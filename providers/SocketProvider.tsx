import React, { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
  connectSocket,
  disconnectSocket,
  reconnectSocket,
} from "@/socket/socket";
import { deleteToken, getToken } from "@/redux/utils/secureStore";
import { resetAuth, setAccessToken } from "@/redux/features/auth/authSlice";
import {
  resetSocket,
  setCurrentSocketId,
} from "@/redux/features/socket/socketSlice";
import { hasExpiredToken } from "@/utils";
import { useRefreshTokenMutation } from "@/redux/services/auth/authApi";

export default function SocketProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const dispatch = useAppDispatch();
  const { accessToken } = useAppSelector((state) => state.auth);
  const [refreshTokenMutation] = useRefreshTokenMutation();

  const closeConnection = async () => {
    disconnectSocket();
    dispatch(resetSocket());
    dispatch(resetAuth());
    await deleteToken("refreshToken");
  };

  useEffect(() => {
    let active = true;

    const initSocket = async () => {
      if (!accessToken) {
        return;
      }

      try {
        if (hasExpiredToken(accessToken)) {
          const refreshToken = await getToken("refreshToken");

          if (!refreshToken || hasExpiredToken(refreshToken)) {
            await closeConnection();
            return;
          }

          const newToken = await refreshTokenMutation({
            refreshToken,
          }).unwrap();

          if (!newToken?.accessToken) {
            await closeConnection();
            return;
          }

          if (!active) return;

          dispatch(setAccessToken(newToken.accessToken));

          const resp = await reconnectSocket(newToken.accessToken);

          if (!active) return;
          dispatch(setCurrentSocketId(resp?.id ?? null));
          return;
        }

        const resp = await connectSocket(accessToken);

        if (!active) return;
        dispatch(setCurrentSocketId(resp?.id ?? null));
      } catch (error) {
        if (!active) return;
        console.log("Error al inicializar socket:", error);
        await closeConnection();
      }
    };

    initSocket();

    return () => {
      active = false;
      disconnectSocket();
      dispatch(resetSocket());
    };
  }, [accessToken, dispatch, refreshTokenMutation]);

  return <>{children}</>;
}
