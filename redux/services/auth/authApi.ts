import { saveToken } from "@/redux/utils/secureStore";
import { apiAuthSlice } from "../apiAuthSlice";
import { setAccessToken } from "@/redux/features/auth/authSlice";

interface User {
  id: string;
  email: string;
  name: string;
  gender: string;
  avatar: string | null;
}

interface UserResponse {
  success: boolean;
  data: User;
  message?: string;
}

interface AuthResponse {
  user: User;
  success: boolean;
  message: string;
  accessToken: string;
  refreshToken: string;
}

export const authApi = apiAuthSlice.injectEndpoints({
  endpoints: (builder) => ({
    profile: builder.query<UserResponse, void>({
      query: () => ({
        url: "/api/auth/profile",
        method: "GET",
      }),
    }),
    login: builder.mutation<AuthResponse, { email: string; password: string }>({
      query: (credentials) => ({
        url: "/api/auth/login",
        method: "POST",
        body: credentials,
      }),
    }),
    register: builder.mutation<
      AuthResponse,
      { name: string; email: string; password: string; gender: string }
    >({
      query: (newUser) => ({
        url: "/api/auth/register",
        method: "POST",
        body: newUser,
      }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          await saveToken("refreshToken", data.refreshToken);
        } catch {}
      },
    }),
    logout: builder.mutation<void, void>({
      query: () => ({ url: "/api/auth/logout", method: "POST" }),
    }),
    refreshToken: builder.mutation({
      query: (data) => ({
        url: "/api/auth/refresh-access-token",
        method: "POST",
        body: data,
      }),
    }),
    updatePicture: builder.mutation<UserResponse, { avatar: string }>({
      query: (data) => ({
        url: "/api/auth/update-picture",
        method: "PATCH",
        body: data,
      }),
    }),
  }),
});

export const {
  useLazyProfileQuery,
  useLoginMutation,
  useRegisterMutation,
  useLogoutMutation,
  useRefreshTokenMutation,
  useUpdatePictureMutation,
} = authApi;
