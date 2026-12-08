"use strict";
/**
 * Reconnect policy, ported from baileys v7 `src/Utils/reconnect.ts`.
 * Pure function — returns a delay in ms, or `false` when the socket must not reconnect.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.defaultReconnectPolicy = void 0;

const Types_1 = require("../Types");

/** Status codes after which reconnecting cannot help: session gone or another client took over. */
const FATAL_STATUS_CODES = new Set([
    Types_1.DisconnectReason.loggedOut,
    Types_1.DisconnectReason.forbidden,
    Types_1.DisconnectReason.connectionReplaced,
    Types_1.DisconnectReason.multideviceMismatch
]);

const MAX_BACKOFF_MS = 30000;

/**
 * @param {{ statusCode?: number, initiatedBy?: 'local'|'remote', attempt: number, isLoggedIn: boolean }} ctx
 * @returns {number|false} ms to wait before reconnecting, or false to stop
 */
const defaultReconnectPolicy = ({ statusCode, initiatedBy, attempt, isLoggedIn }) => {
    // restart required (515, sent after pairing): reconnect at once
    if (statusCode === Types_1.DisconnectReason.restartRequired) {
        return 0;
    }

    // closed by disconnect()/logout(), or a fatal status
    if (initiatedBy === 'local' || (statusCode !== undefined && FATAL_STATUS_CODES.has(statusCode))) {
        return false;
    }

    // not paired yet (e.g. QR codes ran out): stop so a QR loop does not run forever
    if (!isLoggedIn) {
        return false;
    }

    // 1s, 2s, 4s ... up to 30s, plus up to 250ms jitter
    const backoff = Math.min(MAX_BACKOFF_MS, 1000 * 2 ** Math.min(Math.max(attempt - 1, 0), 5));
    return backoff + Math.floor(Math.random() * 250);
};

exports.defaultReconnectPolicy = defaultReconnectPolicy;
