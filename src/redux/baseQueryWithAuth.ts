import {
  fetchBaseQuery,
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import type { RootState } from "./store";
import { clearNbfcData } from "./features/nbfc/nbfcSlice";
import { DUMMY_AUTH_BYPASS_ENABLED, DUMMY_AUTH_USER, STATIC_DEMO_MODE } from "@/lib/mockAuth";
import { DUMMY_NBFC_PARTNERS } from "@/lib/dummyNbfcData";
import { mockRoles, mockUsers } from "@/lib/user-mocks";
import {
  mockCurrentGoldRate,
  mockIbjaGoldRateHistory,
  mockManualGoldRateHistory,
} from "@/lib/gold-rate-mocks";
import { clearStaticSelectedNbfcId } from "@/lib/staticSession";

const rawBaseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_BASE_URL,
  credentials: "include",
  prepareHeaders: (headers, { getState }) => {
    const state = getState() as RootState;
    const nbfcId = state.nbfc.selectedNbfc;

    if (nbfcId) {
      headers.set("X-NBFC-CODE", nbfcId.toString());
    }

    return headers;
  },
});

export const baseQueryWithAuth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  if (STATIC_DEMO_MODE) {
    const url = typeof args === "string" ? args : args.url;
    const params = typeof args === "string" ? {} : ((args.params ?? {}) as Record<string, unknown>);

    if (url.includes("/auth/user")) {
      return { data: { success: true, data: DUMMY_AUTH_USER } };
    }

    if (url.includes("/auth/")) {
      return { data: { success: true, data: {}, otp_reference_id: `STATIC-${Date.now()}` } };
    }

    if (url.includes("/nbfc/get-nbfcs") || url.includes("/nbfc/get-nbfc")) {
      return { data: { success: true, data: DUMMY_NBFC_PARTNERS } };
    }

    if (url.includes("/roles/list")) {
      return {
        data: {
          success: true,
          data: mockRoles.map((role) => ({ id: role.id, name: role.name, value: role.id })),
        },
      };
    }

    if (url.includes("/roles/with-permissions")) {
      return { data: mockRoles };
    }

    if (url.includes("/users")) {
      const page = Number(params.page ?? 1);
      const perPage = Number(params.per_page ?? params.pageSize ?? mockUsers.length);
      return {
        data: {
          success: true,
          data: {
            users: mockUsers,
            pagination: {
              current_page: page,
              per_page: perPage,
              total: mockUsers.length,
              last_page: Math.max(1, Math.ceil(mockUsers.length / perPage)),
            },
          },
        },
      };
    }

    if (url.includes("/user/")) {
      const id = url.split("/").filter(Boolean).pop();
      return { data: { success: true, data: mockUsers.find((user) => user.id === id) ?? mockUsers[0] } };
    }

    if (url.includes("/goldrate/ibja/show")) {
      return { data: { success: true, data: mockCurrentGoldRate } };
    }

    if (url.includes("/goldrate/ibja/index")) {
      return { data: { success: true, data: mockIbjaGoldRateHistory } };
    }

    if (url.includes("/goldrate/index")) {
      return { data: { success: true, data: mockManualGoldRateHistory } };
    }

    if (url.includes("/goldrate/store")) {
      return { data: { success: true, data: { id: `MAN-${Date.now()}` } } };
    }

    return {
      data: {
        success: true,
        data: [],
        pagination: { current_page: 1, per_page: 10, total: 0, last_page: 1 },
      },
    };
  }

  const result = await rawBaseQuery(args, api, extraOptions);

  if (result.error) {
    const status = result.error.status;

    // 🔎 Get request URL
    const url =
      typeof args === "string" ? args : args.url;

    const isAuthRoute =
      url.includes("/auth/login") ||
      url.includes("/auth/login-init") ||
      url.includes("/auth/login-verify") ||
      url.includes("/auth/user") ||
      url.includes("/auth/forgot-password");

    if ((status === 401 || status === 419) && !isAuthRoute && !DUMMY_AUTH_BYPASS_ENABLED) {
      api.dispatch(clearNbfcData());
      clearStaticSelectedNbfcId();

      window.location.replace("/dashboard");
    }
  }

  return result;
};
