import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { getSelectedNbfcId } from "../nbfc/nbfcSlice";
import { baseQueryWithAuth } from "@/redux/baseQueryWithAuth";

/* =========================
   Types
========================= */

export interface LoanAccount {
    id: number;
    app_id: string;
    loan_id?: string;
    loan_account_number: string;
    customer_name: string;
    mobilenumber: string;
    loan_amount: string;
    loan_status: string;
    bank_loan_date: string;
    status: string;
    created_at: string;
    nbfcName?: string;
    sanction_amount?: string;
    bank_sanction_amount?: string;
    nbfc_sanction_amount?: string;
    nbfcTenure?: number;
    loan_tenure: number;
    bank_interest?: string;
    creditScore?: number;
    riskLevel?: string;
    debtToIncomeRatio?: number;
    loanToValueRatio?: number;
    breResult?: string;
    lastUpdated?: string;
    sanction_limit?: number;
    blended_interest?: string;
    nbfc_ref_no?: string;
    mobile_number?: string;
}

export interface LoanPaginationResponse {
    data: LoanAccount[];
    pagination: {
        current_page: number;
        per_page: number;
        total: number;
        last_page: number;
    };
}

export type LoanQueryArgs = {
    page?: number;
    per_page?: number;
    search?: string;
    status?: string;
    app_id?: string;
};


export const goldApi = createApi({
    reducerPath: "goldRate",
    baseQuery: baseQueryWithAuth,
    tagTypes: ["gold-rate"],
    endpoints: (builder) => ({
        getIbjaGoldHistory: builder.query<any, any>({
            query: ({ page = 1, per_page = 30, start_date, end_date }) => {
                const params: any = {
                    page,
                    per_page,
                };

                if (start_date) {
                    params.start_date = start_date;
                }

                if (end_date) {
                    params.end_date = end_date;
                }

                return {
                    url: "/goldrate/ibja/index",
                    method: "GET",
                    params,
                };
            },
            providesTags: ["gold-rate"],
        }),
        getGoldHistory: builder.query<any, any>({
            query: ({ page = 1, per_page = 30, start_date, end_date }) => {
                const params: any = {
                    page,
                    per_page,
                };

                if (start_date) {
                    params.start_date = start_date;
                }

                if (end_date) {
                    params.end_date = end_date;
                }

                return {
                    url: "/goldrate/index",
                    method: "GET",
                    params,
                };
            },
            providesTags: ["gold-rate"],
        }),
        create: builder.mutation<any, { gold_rate: string }>({
            query: (body) => ({
                url: "/goldrate/store",
                method: "POST",
                body,
            }),
            invalidatesTags: ["gold-rate"],
        }),

        getCurrentIbjaGoldRateDetails: builder.query<any, void>({
            query: () => ({
                url: `/goldrate/ibja/show`,
                method: "GET",
            }),
        }),
    }),
});

export const {
    useGetIbjaGoldHistoryQuery,
    useGetGoldHistoryQuery,
    useCreateMutation,
    useGetCurrentIbjaGoldRateDetailsQuery,
} = goldApi;
