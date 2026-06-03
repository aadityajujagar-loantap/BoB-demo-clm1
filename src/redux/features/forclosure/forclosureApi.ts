import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithAuth } from "@/redux/baseQueryWithAuth";

/* ================= TYPES ================= */

export type UploadResponse = {
  success: boolean;
  batch_id: string;
};

export type BatchListParams = {
  page?: number;
  per_page?: number;
};

export type BatchListResponse = {
  data: any[];
  total: number;
  current_page: number;
  last_page: number;
};

/* ================= API ================= */

export const forclosureApi = createApi({
  reducerPath: "forclosureApi",
  baseQuery: baseQueryWithAuth,

  endpoints: (builder) => ({

    /* ================= UPLOAD ================= */
    uploadForclosure: builder.mutation({
    query: ({ file, entry_type }) => {
        const formData = new FormData();
        formData.append("upload", file);
        formData.append("entry_type", entry_type);

        return {
        url: "/forclosure/upload",
        method: "POST",
        body: formData,
        };
    },
    }),

    /* ================= DOWNLOAD SAMPLE ================= */
    downloadSampleFile: builder.query<Blob, void>({
      query: () => ({
        url: "/forclosure/sample-file",
        method: "GET",
        responseHandler: (response) => response.blob(), 
      }),
    }),

    /* ================= BATCH LIST ================= */
    getForclosureBatchList: builder.query<
      BatchListResponse,
      BatchListParams>({
      query: ({ page = 1, per_page = 10 }) => ({
        url: "/forclosure/list",
        method: "GET",
        params: { page, per_page },
      }),
    }),

    singleEnquiry: builder.mutation<
        { success: boolean; data: any },
        { loan_account_number: string; entry_type: string }
        >({
        query: (body) => ({
            url: "/forclosure/single_enquiry",
            method: "POST",
            body,
        }),
    }),

    downloadBatch: builder.mutation<Blob, string>({
      query: (batchId) => ({
        url: `/forclosure/download`,
        method: "GET",
        params: { batch_id: batchId },
        responseHandler: (response) => response.blob(),
      }),
    }),
  }),
});

/* ================= HOOKS ================= */

export const {
  useLazyDownloadSampleFileQuery,
  useUploadForclosureMutation,
  useSingleEnquiryMutation,
  useGetForclosureBatchListQuery,
  useDownloadBatchMutation,
} = forclosureApi;