// redux/features/nbfc/nbfcApi.ts
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { getSelectedNbfcId } from "./nbfcSlice";
import { baseQueryWithAuth } from "@/redux/baseQueryWithAuth";

export const nbfcApi = createApi({
  reducerPath: "nbfcApi",
  baseQuery: baseQueryWithAuth,
  tagTypes: ["Nbfc"],
  endpoints: (builder) => ({
    getAllNbfcs: builder.query<any, { page?: number; pageSize?: number; q?: string } | void>({
      query: (args) => {
        const params: Record<string, any> = {};
        if (args?.page !== undefined) params.page = args.page;
        if (args?.pageSize !== undefined) params.per_page = args.pageSize;
        if (args?.q) params.q = args.q;
        return { url: "/nbfc/get-nbfcs", method: "GET", params };
      },
      providesTags: (result) =>
        result && Array.isArray(result.data)
          ? [
              ...result.data.map((r: any) => ({ type: "Nbfc" as const, id: r.partner_id ?? r.id })),
              { type: "Nbfc", id: "LIST" },
            ]
          : [{ type: "Nbfc", id: "LIST" }],
    }),
    getAllNbfc: builder.query<any, { page?: number; pageSize?: number; q?: string } | void>({
      query: (args) => {
        const params: Record<string, any> = {};
        if (args?.page !== undefined) params.page = args.page;
        if (args?.pageSize !== undefined) params.per_page = args.pageSize;
        if (args?.q) params.q = args.q;
        return { url: "/nbfc/get-nbfc", method: "GET", params };
      },
      providesTags: (result) =>
        result && Array.isArray(result.data)
          ? [
              ...result.data.map((r: any) => ({ type: "Nbfc" as const, id: r.partner_id ?? r.id })),
              { type: "Nbfc", id: "LIST" },
            ]
          : [{ type: "Nbfc", id: "LIST" }],
    }),

    getNbfcDetails: builder.query<any, any>({
      query: (id: any) => ({ url: `/nbfc/get-nbfc/${id}`, method: "GET" }),
      providesTags: (result, error, id) => [{ type: "Nbfc", id }],
    }),

    createNbfc: builder.mutation<any, any>({
      query: (newNbfc) => ({ url: "/nbfc/create-partner", method: "POST", body: newNbfc }),
      invalidatesTags: [{ type: "Nbfc", id: "LIST" }],
    }),

    updateNbfc: builder.mutation<any, { id: string | number; payload: any }>({
      query: ({ id, payload }) => ({
        url: `/nbfc/update-nbfc/${id}`,
        method: "PUT", 
        body: payload,
      }),
      invalidatesTags: (result, error, arg) => [{ type: "Nbfc", id: arg.id }, { type: "Nbfc", id: "LIST" }],
    }),
     getMastersByType: builder.query<any[], string>({
      query: (type) => `/nbfc/get-masters/${type}`,
      transformResponse: (response: any) => response.data,
    }),
  }),
});

export const {
  useGetAllNbfcQuery,
  useGetAllNbfcsQuery,
  useGetNbfcDetailsQuery,
  useCreateNbfcMutation,
  useUpdateNbfcMutation,
  useGetMastersByTypeQuery,
} = nbfcApi;
