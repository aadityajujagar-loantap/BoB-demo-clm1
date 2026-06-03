import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { getSelectedNbfcId } from "../nbfc/nbfcSlice";
import { baseQueryWithAuth } from "@/redux/baseQueryWithAuth";

type UploadResponse = {
  success: boolean;
  batch_id: string;
};

export const collectionApi = createApi({
  reducerPath: "collectionApi",
  baseQuery: baseQueryWithAuth,
  endpoints: (builder) => ({
    /** UPLOAD COLLECTION CSV */
    uploadCollection: builder.mutation<UploadResponse, File>({
      query: (file) => {
        const formData = new FormData();
        formData.append("upload", file);

        return {
          url: "/collection/upload",
          method: "POST",
          body: formData,
        };
      },
    }),

    getCollectionBatchList: builder.query<
      any,
      { page?: number; per_page?: number; nbfcId?: any }
    >({
      query: ({ page = 1, per_page = 10 }) => ({
        url: "/batch/list",
        method: "GET",
        params: { page, per_page },
      }),
    }),

    getCollectionListByBatchId: builder.query<
      any,
      { batchId: string; page?: number; per_page?: number }
    >({
      query: ({ batchId, page = 1, per_page = 10 }) => ({
        url: "/collection/list",
        method: "GET",
        params: { batch_id: batchId, page, per_page },
      }),
    }),

    // get batch details by id
    getCollectionBatchDetails: builder.query<any, string>({
      query: (batchId: string) => ({
        url: `/batch/details`,
        method: "GET",
        params: {
          batch_id: batchId,
        },
      }),
    }),
    getCollectionSummary: builder.query<any, string>({
      query: (loan_id: string) => ({
        url: `collection/details?loan_id=${loan_id}`,
        method: "GET",
      }),
    }),
    pushCollectionBatch: builder.mutation<any, { batch_id: string }>({
      query: ({ batch_id }) => ({
        url: "/collection/push", // change if your route is different
        method: "POST",
        body: { batch_id },
      }),
    }),
    getBatchProgress: builder.query<any, string>({
      query: (batchId: string) => ({
        url: "/batch/progress",
        method: "GET",
        params: { batch_id: batchId },
      }),
    }),
  
    exportCollections: builder.query<Blob, any>({
          query: (params) => ({
            url: "/batch/download",
            method: "GET",
            params,
            responseHandler: (response) => response.blob(),
          }),
        }),
  }),
});

export const {
  useUploadCollectionMutation,
  useGetCollectionBatchListQuery,
  useGetCollectionListByBatchIdQuery,
  useGetCollectionBatchDetailsQuery,
  useGetCollectionSummaryQuery,
  usePushCollectionBatchMutation,
  useGetBatchProgressQuery,
  useLazyExportCollectionsQuery,
} = collectionApi;
