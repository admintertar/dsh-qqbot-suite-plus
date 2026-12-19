/** The longest proactively evicted session timeout supported by settings. */
export const MAX_SESSION_IDLE_TIMEOUT_MS = 365 * 24 * 60 * 60 * 1000;
export function isSessionIdleTimeoutMs(value) {
    return typeof value === 'number' && Number.isFinite(value)
        && value >= 0 && value <= MAX_SESSION_IDLE_TIMEOUT_MS;
}
//# sourceMappingURL=session-idle-timeout.js.map