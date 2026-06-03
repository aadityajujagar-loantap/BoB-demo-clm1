import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { clearCredentials } from "@/redux/features/auth/authSlice";
import type { AppDispatch, RootState } from "@/redux/store";
import { DUMMY_AUTH_BYPASS_ENABLED } from "@/lib/mockAuth";
import {
  endStaticSession,
  getStaticSessionStatus,
  STATIC_SESSION_CHECK_INTERVAL_MS,
  touchStaticSession,
} from "@/lib/staticSession";

const ACTIVITY_EVENTS = ["pointerdown", "keydown", "scroll", "touchstart"] as const;
const ACTIVITY_TOUCH_THROTTLE_MS = 10 * 1000;

export function useStaticSessionGuard() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated || DUMMY_AUTH_BYPASS_ENABLED) return;

    let disposed = false;
    let lastActivityTouch = 0;

    const logout = () => {
      if (disposed) return;

      dispatch(clearCredentials());
      endStaticSession({ markLoggedOut: true });
      navigate("/", { replace: true });
    };

    const enforceSession = () => {
      const status = getStaticSessionStatus();
      if (!status.valid) logout();
    };

    const recordActivity = () => {
      const now = Date.now();
      if (now - lastActivityTouch < ACTIVITY_TOUCH_THROTTLE_MS) return;

      lastActivityTouch = now;
      if (!touchStaticSession(now)) logout();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        enforceSession();
        recordActivity();
      }
    };

    enforceSession();

    const intervalId = window.setInterval(enforceSession, STATIC_SESSION_CHECK_INTERVAL_MS);
    ACTIVITY_EVENTS.forEach((eventName) => window.addEventListener(eventName, recordActivity, { passive: true }));
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      disposed = true;
      window.clearInterval(intervalId);
      ACTIVITY_EVENTS.forEach((eventName) => window.removeEventListener(eventName, recordActivity));
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [dispatch, isAuthenticated, navigate]);
}
