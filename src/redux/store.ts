import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import authReducer from "./features/auth/authSlice"; // adjust path
import { authApi } from "./features/auth/authApi";
import productReducer from "./features/products/productSlice";
import { productApi } from "./features/products/productApi";
import { breApi } from "./features/bre/breApi";
import { nbfcApi } from "./features/nbfc/nbfcApi";
import { roleApi } from "./features/roles/roleApi";
import { lendingRateApi } from "./features/lendingRate/lendingRateApi";
import { activityApi } from "./features/activity/activityApi";
import { disbursementApi } from "./features/disbursement/disbursementApi";
import nbfcReducer from "./features/nbfc/nbfcSlice";
import breReducer from "./features/bre/breSlice";
import { userApi } from "./features/user/userApi";
import userReducer from "./features/user/userSlice";
import { collectionApi } from "./features/collection/collectionApi";
import { forclosureApi } from "./features/forclosure/forclosureApi";
import { loanApi } from "./features/loan/loanApi";
import { csrfApi } from "./features/csrf/csrfApi";
import { goldApi } from "./features/goldRate/goldApi";
import { dashboardApi } from "./features/dashboard/dashboard.api";

const appReducer = combineReducers({
  // regular reducers
  auth: authReducer,
  products: productReducer,
  nbfc: nbfcReducer,
  bre: breReducer,
  user: userReducer,

  // RTK Query reducers
  [authApi.reducerPath]: authApi.reducer,
  [productApi.reducerPath]: productApi.reducer,
  [breApi.reducerPath]: breApi.reducer,
  [nbfcApi.reducerPath]: nbfcApi.reducer,
  [userApi.reducerPath]: userApi.reducer,
  [roleApi.reducerPath]: roleApi.reducer,
  [lendingRateApi.reducerPath]: lendingRateApi.reducer,
  [activityApi.reducerPath]: activityApi.reducer,
  [disbursementApi.reducerPath]: disbursementApi.reducer,
  [loanApi.reducerPath]: loanApi.reducer,
  [collectionApi.reducerPath]: collectionApi.reducer,
  [goldApi.reducerPath]: goldApi.reducer,
  [csrfApi.reducerPath]: csrfApi.reducer,
  [dashboardApi.reducerPath]: dashboardApi.reducer,
  [forclosureApi.reducerPath]: forclosureApi.reducer, 

});

const rootReducer = (state: any, action: any) => {
  if (action.type === "auth/clearCredentials") {
    // This will reset all state to the initialState of each reducer
    state = undefined;
  }
  return appReducer(state, action);
};

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false, // Recommended for complex states or when state is reset
    })
      .concat(authApi.middleware)
      .concat(productApi.middleware)
      .concat(breApi.middleware)
      .concat(nbfcApi.middleware)
      .concat(userApi.middleware)
      .concat(roleApi.middleware)
      .concat(lendingRateApi.middleware)
      .concat(activityApi.middleware)
      .concat(disbursementApi.middleware)
      .concat(loanApi.middleware)
      .concat(collectionApi.middleware)
      .concat(forclosureApi.middleware)
      .concat(csrfApi.middleware)
      .concat(goldApi.middleware)
      .concat(dashboardApi.middleware),
});

// optional: helpers for useSelector/useDispatch typings
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// optional: enable refetchOnFocus/refetchOnReconnect behaviors
setupListeners(store.dispatch);
