"use strict";
/**
 * WA Web version probe, ported from baileys v7 `src/Utils/wa-web-version.ts`.
 *
 * Unlike `fetchLatestBaileysVersion` (which asks the Baileys repo for the version it
 * was published with), this reads the live `client_revision` straight out of
 * web.whatsapp.com's service worker, so the returned version always matches the
 * current web client.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.requestWaWebVersion = void 0;

const WA_WEB_SW_URL = 'https://web.whatsapp.com/sw.js';
const DEFAULT_UA =
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

/**
 * @param {RequestInit & { timeoutMs?: number }} [options]
 * @returns {Promise<{ response: Response, version?: [number, number, number] }>}
 */
const requestWaWebVersion = async (options = {}) => {
    const { timeoutMs, ...init } = options;

    const headers = new Headers({ 'sec-fetch-site': 'none', 'user-agent': DEFAULT_UA });
    new Headers(init.headers || {}).forEach((value, key) => headers.set(key, value));

    const controller = timeoutMs ? new AbortController() : undefined;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : undefined;

    let response;
    try {
        response = await fetch(WA_WEB_SW_URL, {
            ...init,
            method: 'GET',
            headers,
            signal: init.signal || (controller && controller.signal)
        });
    } finally {
        if (timer) clearTimeout(timer);
    }

    if (!response.ok) {
        return { response };
    }

    const regex = /\\?"client_revision\\?":\s*(\d+)/;
    const revision = (await response.text()).match(regex)?.[1];
    return { response, version: revision ? [2, 3000, +revision] : undefined };
};

exports.requestWaWebVersion = requestWaWebVersion;
