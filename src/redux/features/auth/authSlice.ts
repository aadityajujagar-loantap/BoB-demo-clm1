// authSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { DUMMY_AUTH_BYPASS_ENABLED, DUMMY_AUTH_USER } from '@/lib/mockAuth';
import { endStaticSession, saveStaticSessionUser, startStaticSession } from '@/lib/staticSession';

type AuthUser = Record<string, unknown> | null;

interface AuthState {
  isAuthenticated: boolean;
  user: AuthUser;
  accessToken: string;
  initialized: boolean;
}

const initialState: AuthState = {
  isAuthenticated: DUMMY_AUTH_BYPASS_ENABLED,
  user: DUMMY_AUTH_BYPASS_ENABLED ? DUMMY_AUTH_USER : null,
  accessToken: DUMMY_AUTH_BYPASS_ENABLED ? 'dummy-auth-token' : '',
  initialized: true,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action: PayloadAction<{ user: AuthUser }>) {
      startStaticSession();
      saveStaticSessionUser(action.payload.user);
      state.isAuthenticated = true;
      state.user = action.payload.user;
      state.initialized = true;   // <-- auth check done
    },

    restoreCredentials(state, action: PayloadAction<{ user: AuthUser }>) {
      state.isAuthenticated = Boolean(action.payload.user);
      state.user = action.payload.user;
      state.initialized = true;
    },

    clearCredentials(state) {
      if (DUMMY_AUTH_BYPASS_ENABLED) {
        state.isAuthenticated = true;
        state.user = DUMMY_AUTH_USER;
        state.accessToken = 'dummy-auth-token';
        state.initialized = true;
        return;
      }

      state.isAuthenticated = false;
      state.user = null;
      state.accessToken = '';
      state.initialized = true;  // <-- check done but no auth
      endStaticSession();
    }
  }
});

export const { setCredentials, restoreCredentials, clearCredentials } = authSlice.actions;
export default authSlice.reducer;
