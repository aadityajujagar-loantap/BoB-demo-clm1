export const STATIC_SESSION_KEY = "iflow.static.session";
export const STATIC_SESSION_USER_KEY = "iflow.static.user";
export const STATIC_LOGGED_OUT_KEY = "iflow.static.loggedOut";
export const STATIC_SELECTED_NBFC_KEY = "iflow.static.selectedNbfc";

const LEGACY_LOGGED_OUT_KEY = "user_logged_out";
const LEGACY_SELECTED_NBFC_KEY = "selectedNbfc";
const OTP_REFERENCE_KEY = "otp_reference_id";

export const STATIC_SESSION_IDLE_TIMEOUT_MS = 20 * 60 * 1000;
export const STATIC_SESSION_MAX_AGE_MS = 20 * 60 * 1000;
export const STATIC_SESSION_CHECK_INTERVAL_MS = 30 * 1000;

type StaticSessionRecord = {
  startedAt: number;
  lastActivityAt: number;
  idleExpiresAt: number;
  expiresAt: number;
};

type StaticSessionUser = Record<string, unknown> | null;

export type StaticSessionStatus =
  | { valid: true; session: StaticSessionRecord }
  | { valid: false; reason: "missing" | "idle-expired" | "max-expired" | "invalid" };

function canUseStorage() {
  return typeof window !== "undefined";
}

function safeSessionGet(key: string) {
  if (!canUseStorage()) return null;

  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSessionSet(key: string, value: string) {
  if (!canUseStorage()) return;

  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // Static demo should not crash if storage is blocked by the browser.
  }
}

function safeSessionRemove(key: string) {
  if (!canUseStorage()) return;

  try {
    window.sessionStorage.removeItem(key);
  } catch {
    // Static demo should not crash if storage is blocked by the browser.
  }
}

function safeLocalRemove(key: string) {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.removeItem(key);
  } catch {
    // Static demo should not crash if storage is blocked by the browser.
  }
}

function readStaticSession(): StaticSessionRecord | null {
  const raw = safeSessionGet(STATIC_SESSION_KEY);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Partial<StaticSessionRecord>;
    const values = [
      parsed.startedAt,
      parsed.lastActivityAt,
      parsed.idleExpiresAt,
      parsed.expiresAt,
    ];

    if (!values.every((value) => typeof value === "number" && Number.isFinite(value))) {
      return null;
    }

    return parsed as StaticSessionRecord;
  } catch {
    return null;
  }
}

export function getStaticSessionStatus(now = Date.now()): StaticSessionStatus {
  const session = readStaticSession();
  if (!session) return { valid: false, reason: "missing" };

  if (now >= session.expiresAt) {
    return { valid: false, reason: "max-expired" };
  }

  if (now >= session.idleExpiresAt) {
    return { valid: false, reason: "idle-expired" };
  }

  return { valid: true, session };
}

export function startStaticSession(now = Date.now()) {
  const session: StaticSessionRecord = {
    startedAt: now,
    lastActivityAt: now,
    idleExpiresAt: now + STATIC_SESSION_IDLE_TIMEOUT_MS,
    expiresAt: now + STATIC_SESSION_MAX_AGE_MS,
  };

  safeSessionSet(STATIC_SESSION_KEY, JSON.stringify(session));
  clearStaticLoggedOutMark();
  safeLocalRemove(LEGACY_SELECTED_NBFC_KEY);
}

export function saveStaticSessionUser(user: StaticSessionUser) {
  if (!user) {
    safeSessionRemove(STATIC_SESSION_USER_KEY);
    return;
  }

  safeSessionSet(STATIC_SESSION_USER_KEY, JSON.stringify(user));
}

export function getStaticSessionUser() {
  const status = getStaticSessionStatus();
  if (!status.valid) return null;

  const raw = safeSessionGet(STATIC_SESSION_USER_KEY);
  if (!raw) return null;

  try {
    const user = JSON.parse(raw) as StaticSessionUser;
    return user && typeof user === "object" ? user : null;
  } catch {
    return null;
  }
}

export function touchStaticSession(now = Date.now()) {
  const status = getStaticSessionStatus(now);
  if (!status.valid) return false;

  safeSessionSet(
    STATIC_SESSION_KEY,
    JSON.stringify({
      ...status.session,
      lastActivityAt: now,
      idleExpiresAt: Math.min(now + STATIC_SESSION_IDLE_TIMEOUT_MS, status.session.expiresAt),
    })
  );

  return true;
}

export function endStaticSession(options: { markLoggedOut?: boolean } = {}) {
  safeSessionRemove(STATIC_SESSION_KEY);
  safeSessionRemove(STATIC_SESSION_USER_KEY);
  safeSessionRemove(STATIC_SELECTED_NBFC_KEY);
  safeLocalRemove(LEGACY_SELECTED_NBFC_KEY);
  safeLocalRemove(OTP_REFERENCE_KEY);

  if (options.markLoggedOut) {
    markStaticLoggedOut();
  } else {
    clearStaticLoggedOutMark();
  }
}

export function markStaticLoggedOut() {
  safeSessionSet(STATIC_LOGGED_OUT_KEY, "true");
  safeSessionSet(LEGACY_LOGGED_OUT_KEY, "true");
}

export function clearStaticLoggedOutMark() {
  safeSessionRemove(STATIC_LOGGED_OUT_KEY);
  safeSessionRemove(LEGACY_LOGGED_OUT_KEY);
}

export function isStaticLoggedOutMarked() {
  return safeSessionGet(STATIC_LOGGED_OUT_KEY) === "true" || safeSessionGet(LEGACY_LOGGED_OUT_KEY) === "true";
}

export function getStaticSelectedNbfcId() {
  safeLocalRemove(LEGACY_SELECTED_NBFC_KEY);
  return safeSessionGet(STATIC_SELECTED_NBFC_KEY);
}

export function setStaticSelectedNbfcId(id: string) {
  safeSessionSet(STATIC_SELECTED_NBFC_KEY, id);
  safeLocalRemove(LEGACY_SELECTED_NBFC_KEY);
}

export function clearStaticSelectedNbfcId() {
  safeSessionRemove(STATIC_SELECTED_NBFC_KEY);
  safeLocalRemove(LEGACY_SELECTED_NBFC_KEY);
}
