import { createApi } from "@reduxjs/toolkit/query/react";
// import { getSelectedNbfcId } from "../nbfc/nbfcSlice";
import { buildFilePayload, FilePayload } from "../../../utils/httpFileHelpers";
import { baseQueryWithAuth } from "@/redux/baseQueryWithAuth";

export interface DisbursementFilters {
  status?: string;
  app_id?: string;
  search?: string;
  per_page?: number;
  page?: number;
}

export interface GetDisbursementsParams {
  status?: string;
  app_id?: string;
  search?: string;
  per_page?: number;
  page?: number;
}

export type Disbursement = {
  id: number;
  app_id?: string;
  lead_id: string;
  customer_name: string;
  mobilenumber?: string;
  sanction_limit: string;
  bank_sanction_amount?: string | null;
  nbfc_sanction_amount?: string | null;
  created_at: string;
  status: string;
};

export type DisbursementResponse = {
  disbursements: Disbursement[];
  pagination: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
};

type DisbursementQueryArgs = {
  page?: number;
  per_page?: number;
  search?: string;
  nbfc?: string;
  status?: string;
  from_date?: string;
  to_date?: string;
};

export const disbursementApi = createApi({
  reducerPath: "disbursementApi",
  baseQuery: baseQueryWithAuth,
  tagTypes: ["Disbursement"],
  endpoints: (builder) => ({
    // GET disbursements with filters
    getDisbursements: builder.query<
      DisbursementResponse,
      DisbursementQueryArgs
    >({
      query: ({
        page = 1,
        per_page = 10,
        search,
        nbfc,
        status,
        from_date,
        to_date,
      }) => ({
        url: "/disbursement/list",
        method: "GET",
        params: {
          page,
          per_page,
          search,
          nbfc,
          status,
          from_date,
          to_date,
        },
      }),
      providesTags: ["Disbursement"],
      transformResponse: (response: DisbursementResponse) => response, // no reshape, just pass through
    }),

    // GET disbursement by ID
    getDisbursementById: builder.query<Disbursement, string>({
      query: (id) => `/muthoot-gold/disbursements/${id}`,
      providesTags: (_result, _error, id) => [{ type: "Disbursement", id }],
    }),

    exportDisbursements: builder.query<{ blob: Blob; filename: string | null }, any>({
      query: (params) => ({
        url: "/disbursement/export",
        method: "GET",
        params: params,
        responseHandler: async (response) => {
          const blob = await response.blob();

          // Extract filename from header
          const disposition = response.headers.get("content-disposition");

          let filename = null;
          if (disposition && disposition.includes("filename=")) {
            filename = disposition
              .split("filename=")[1]
              .replace(/"/g, "")
              .trim();
          }

          return { blob, filename };
        },
      }),
    }),

    // GET disbursements by status
    getDisbursementsByStatus: builder.query<Disbursement[], string>({
      query: (status) => `/muthoot-gold/disbursements?status=${status}`,
      providesTags: (_result, _error, status) => [
        { type: "Disbursement", id: status },
      ],
      transformResponse: (response: any) => {
        return response.data || [];
      },
    }),

    // GET disbursements by app_id
    getDisbursementsByAppId: builder.query<Disbursement[], string>({
      query: (app_id) => `/muthoot-gold/disbursements?app_id=${app_id}`,
      providesTags: (_result, _error, app_id) => [
        { type: "Disbursement", id: app_id },
      ],
      transformResponse: (response: any) => {
        return response.data || [];
      },
    }),

    getDisburseDataById: builder.query<any, string>({
      query: (id) => `/disbursement/details?disbursement_id=${id}`,
    }),

    getApiDoc: builder.query<any, void>({
      query: () => "/nbfc/api-doc",
    }),

    getApiDocByType: builder.query<any[], string>({
      query: (type) => `/nbfc/api-doc/${type}`,
      transformResponse: (response: any) => response.data,
    }),
    getDocument: builder.query<FilePayload, string>({
      async queryFn(id, _api, _extraOptions, baseQuery) {
        const result: any = await baseQuery({
          url: `/download/download`,
          method: "GET",
          params: { document_id: id },
          responseHandler: (response) => response.blob(),
        });

        if (result.error) return { error: result.error };

        const headers: Headers | undefined = result.meta?.response?.headers;
        if (!headers) {
          // Fallback if headers are not available
          return {
            data: {
              blob: result.data as Blob,
              filename: `document_${id}`,
              contentType: "application/octet-stream",
            },
          };
        }

        let filename = `document_${id}`;
        const disposition = headers.get("content-disposition");

        if (disposition) {
          const match = disposition.match(/filename="?([^"]+)"?/);
          if (match && match[1]) {
            filename = match[1];
          }
        }

        const payload: FilePayload = {
          blob: result.data as Blob,
          filename: filename,
          contentType:
            headers.get("content-type") || "application/octet-stream",
        };

        return { data: payload };
      },
    }),

    getAllDocuments: builder.query<FilePayload, string>({
      async queryFn(leadId, _api, _extraOptions, baseQuery) {
        const result: any = await baseQuery({
          url: `/download/zip`,
          method: "GET",
          params: { lead_id: leadId },
          responseHandler: (response) => response.blob(),
        });

        if (result.error) return { error: result.error };

        const headers: Headers | undefined = result.meta?.response?.headers;
        const filenameFallback = `documents_lead_${leadId}.zip`;
        if (!headers) {
          return {
            data: {
              blob: result.data as Blob,
              filename: filenameFallback,
              contentType: "application/zip",
            },
          };
        }
        const payload = buildFilePayload(
          result.data as Blob,
          headers,
          filenameFallback,
        );
        // normalize contentType to common zip mime if needed
        payload.contentType = payload.contentType || "application/zip";
        return { data: payload };
      },
    }),

    getLatestCbsLog: builder.query({
      query: ({ api_name, lead_id }) => ({
        url: "/disbursement/getLatestCbsLog",
        method: "GET",
        params: {
          api_name,
          lead_id,
        },
      }),
    }),

    getRawCbsData: builder.query({
      query: ({ lead_id }) => ({
        url: "/disbursement/getRawCbsData",
        method: "GET",
        params: {
          lead_id,
        },
      }),
    }),

    // NEW: Dashboard Summary for last 4 days
    getLast4DaysSummary: builder.query<any, void>({
      query: () => ({
        url: "/dashboard/getDisbursementLast4DaysStats",
        method: "GET",
      }),
      transformResponse: (response: any) => response.data,
    }),
  }),
});

// Export hooks
export const {
  useLazyExportDisbursementsQuery,
  useGetDisbursementsQuery,
  useGetDisbursementByIdQuery,
  useGetDisbursementsByStatusQuery,
  useGetDisbursementsByAppIdQuery,
  useGetDisburseDataByIdQuery,
  useGetApiDocQuery,
  useGetApiDocByTypeQuery,
  useLazyGetDocumentQuery,
  useLazyGetAllDocumentsQuery,
  useLazyGetLatestCbsLogQuery,
  useLazyGetRawCbsDataQuery,
  useGetLast4DaysSummaryQuery,
  useLazyGetLast4DaysSummaryQuery,
} = disbursementApi;
