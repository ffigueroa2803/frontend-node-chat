import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { resetAuth, setAccessToken } from "../features/auth/authSlice";
import { RootState } from "../store";
import { deleteToken, getToken } from "../utils/secureStore";
import { disconnectSocket } from "@/socket/socket";

const baseQuery = fetchBaseQuery({
  baseUrl: process.env.EXPO_PUBLIC_BACKEND_AUTH_API_URL,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.accessToken;

    headers.set("x-client-platform", "mobile");

    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    return headers;
  },
  credentials: "include",
});

const baseQueryWithReauth: typeof baseQuery = async (args, api, extra) => {
  let result = await baseQuery(args, api, extra);

  if (result?.error?.status === 401) {
    try {
      const refreshToken = await getToken("refreshToken");

      if (!refreshToken) {
        throw new Error("No refresh token");
      }

      const refreshResult = await baseQuery(
        {
          url: "/api/auth/refresh-access-token",
          method: "POST",
          body: { refreshToken },
        },
        api,
        extra,
      );

      if (refreshResult.data) {
        const { accessToken } = refreshResult.data as { accessToken: string };

        api.dispatch(setAccessToken(accessToken));

        result = await baseQuery(args, api, extra);
      } else {
        api.dispatch(resetAuth());
        await deleteToken("refreshToken");
        disconnectSocket();
      }
    } catch {
      api.dispatch(resetAuth());
      await deleteToken("refreshToken");
      disconnectSocket();
    }
  }

  return result;
};

export const apiAuthSlice = createApi({
  reducerPath: "apiAuth",
  baseQuery: baseQueryWithReauth,
  endpoints: () => ({}),
});
