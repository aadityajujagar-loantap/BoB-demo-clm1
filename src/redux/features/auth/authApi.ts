import { getCookie } from "@/lib/utils";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { baseQueryWithAuth } from "@/redux/baseQueryWithAuth";
import { setCredentials, clearCredentials } from "./authSlice";

type ForgotPasswordRequest =
  | { reset_with: "email"; email: string }
  | { reset_with: "pf_no"; pf_no: string };
export const authApi = createApi({
  reducerPath: "authApi",
  baseQuery: baseQueryWithAuth,
  tagTypes: ["User"],
  endpoints: (builder) => ({
    login: builder.mutation<any, { pf_no: string; password: string; login_with: string }>({
      query: (credentials: {
        pf_no: string;
        password: string;
        login_with: string;
      }) => ({
        url: "/auth/login-init",
        method: "POST",
        body: credentials,
      }),
    }),
    validateOTP: builder.mutation<any, { otp_reference_id: string; otp: string }>({
      query: (data) => ({
        url: "/auth/login-verify",
        method: "POST",
        body: data,
      }),
    }),
    logout: builder.mutation<void, void>({
      query: () => ({
        url: "/auth/logout",
        method: "POST",
      }),
      invalidatesTags: ["User"],
    }),

    forgotPassword: builder.mutation<any, ForgotPasswordRequest>({
      query: (data) => ({
        url: "/auth/forgot-password-init",
        method: "POST",
        body: data,
      }),
    }),

    verifyOtpAndResetPassword: builder.mutation<
      {
        success: boolean;
        message: string;
      },
      {
        otp_reference_id: string;
        otp: string;
        new_password: string;
        new_password_confirmation: string;
      }
    >({
      query: (data) => ({
        url: "/auth/forgot-password-verify",
        method: "POST",
        body: data,
      }),
    }),

    getCurrentUser: builder.query<any, void>({
      query: () => "/auth/user",
      providesTags: ["User"],
      keepUnusedDataFor: 60, // keep user data for 60 seconds after last use
      async onQueryStarted(_args, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setCredentials({ user: data.data || data }));
        } catch (error) {
          dispatch(clearCredentials());
        }
      },
    }),
  }),
  keepUnusedDataFor: 60,
});

export const {
  useLoginMutation,
  useValidateOTPMutation,
  useLogoutMutation,
  useGetCurrentUserQuery,
  useLazyGetCurrentUserQuery,
  useForgotPasswordMutation,
  useVerifyOtpAndResetPasswordMutation,
} = authApi;
