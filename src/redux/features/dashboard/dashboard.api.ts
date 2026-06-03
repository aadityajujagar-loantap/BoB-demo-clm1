import { createApi } from "@reduxjs/toolkit/query/react";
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


export const dashboardApi = createApi({
    reducerPath: "dashboardApi",
    baseQuery: baseQueryWithAuth,
    tagTypes: ["Dashboard", "Escrow"],
    endpoints: (builder) => ({

        //Disbursement Summary (NEW)
        getDisbursementSummary: builder.query<any, string>({
            query: (_nbfc_id) => ({
                url: "/dashboard/disbursementSummary",
                method: "GET",
            }),
            providesTags: ["Dashboard"],
            transformResponse: (response: any) => response,
        }),

        // Loan Summary (NEW)
        getLoanSummary: builder.query<any, string>({
            query: (_nbfc_id) => ({
                url: "/dashboard/loan-summary",
                method: "GET",
            }),
            providesTags: ["Dashboard"],
            transformResponse: (response: any) => response,
        }),
        //Escrow Account Summary (NEW)
        getEscrowAccountSummary: builder.query<any, string>({
            query: (_nbfc_id) => ({
                url: "/dashboard/escrowAccount",
                method: "GET",
            }),
            providesTags: ["Dashboard"],
            transformResponse: (response: any) => response,
        }),
        //Escrow Account Refresh (NEW)
        refreshEscrowAccounts: builder.mutation<any, void>({
            query: () => ({
                url: "/dashboard/escrowAccEnquiryForMB",
                method: "GET",
            }),
            invalidatesTags: ["Escrow"],   // ✅ THIS IS KEY
        }),
        //Collections Summary (NEW)
        getCollectionSummary: builder.query<any, string>({
            query: (_nbfc_id) => ({
                url: "/dashboard/collectionSummary",
                method: "GET",
            }),
            providesTags: ["Dashboard"],
            transformResponse: (response: any) => response,
        }),

        getServiceFeeSummary: builder.query<any, string>({
            query: (_nbfc_id) => ({
                url: "/dashboard/serviceFeeSummary",
                method: "GET",
            }),
            providesTags: ["Dashboard"],
            transformResponse: (response: any) => response,
        }),


    }),
});

// Export hooks
export const {
    useGetDisbursementSummaryQuery,
    useGetLoanSummaryQuery,
    useGetEscrowAccountSummaryQuery,
    useRefreshEscrowAccountsMutation,
    useGetCollectionSummaryQuery,
    useGetServiceFeeSummaryQuery,
} = dashboardApi;
