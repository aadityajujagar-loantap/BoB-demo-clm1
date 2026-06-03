import {
  clearStaticSelectedNbfcId,
  getStaticSelectedNbfcId,
  setStaticSelectedNbfcId,
} from "@/lib/staticSession";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface Nbfc {
  partner_id: number;
  nbfc_name: string;
  contact_email?: string;
  is_active?: boolean;
  business_limit?: number;
  [key: string]: unknown;
}

interface NbfcState {
  list: Nbfc[];
  selectedNbfc: number | null;
  loading: boolean;
  error: string | null;
}

const initialState: NbfcState = {
  list: [],
  selectedNbfc: Number(getStaticSelectedNbfcId()) || null,
  loading: false,
  error: null,
};

export const nbfcSlice = createSlice({
  name: "nbfc",
  initialState,
  reducers: {
    setNbfcs: (state, action: PayloadAction<Nbfc[]>) => {
      state.list = action.payload;
      state.loading = false;
      state.error = null;
    },
    setSelectedNbfc: (state, action: PayloadAction<Nbfc | null>) => {
      state.selectedNbfc = action.payload?.partner_id ?? null;

      if (action.payload?.partner_id) {
        setStaticSelectedNbfcId(String(action.payload.partner_id));
      } else {
        clearStaticSelectedNbfcId();
      }
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    clearNbfcData: (state) => {
      state.list = [];
      state.selectedNbfc = null;
      state.error = null;
      state.loading = false;
      clearStaticSelectedNbfcId();
    },
  },
});

export const {
  setNbfcs,
  setSelectedNbfc,
  setLoading,
  setError,
  clearNbfcData,
} = nbfcSlice.actions;

export const getSelectedNbfcId = (state: { nbfc: NbfcState }) =>
  state.nbfc.selectedNbfc ?? null;

export default nbfcSlice.reducer;
