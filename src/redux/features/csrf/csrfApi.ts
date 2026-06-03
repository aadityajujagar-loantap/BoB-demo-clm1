import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
export const csrfApi = createApi({
  reducerPath: "csrfApi",
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_CSRF_API_BASE_URL,
    credentials: "include",
  }),
  tagTypes: ["User"],
  endpoints: (builder) => ({
    csrfToken: builder.query<any, void>({
      query: () => ({
        url: "/csrf-cookie",
        method: "GET",
      }),
    }),
  }),
  keepUnusedDataFor: 60,
});

export const {
  useLazyCsrfTokenQuery,
} = csrfApi;
