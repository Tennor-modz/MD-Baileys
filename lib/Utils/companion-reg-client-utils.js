"use strict";
/**
 * Companion registration helpers, ported from baileys v7
 * `src/Utils/companion-reg-client-utils.ts`.
 *
 * Used for the "link with phone number" / QR data flow:
 *   buildPairingQRData(ref, noiseKeyB64, identityKeyB64, advB64, Browsers.ubuntu('Chrome'))
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildPairingQRData = exports.getCompanionPlatformId = exports.getCompanionWebClientType = exports.CompanionWebClientType = void 0;

/** WA Web `CompanionWebClientType` */
const CompanionWebClientType = {
    UNKNOWN: 0,
    CHROME: 1,
    EDGE: 2,
    FIREFOX: 3,
    IE: 4,
    OPERA: 5,
    SAFARI: 6,
    ELECTRON: 7,
    UWP: 8,
    OTHER_WEB_CLIENT: 9
};
exports.CompanionWebClientType = CompanionWebClientType;

const BROWSER_TO_COMPANION_WEB_CLIENT = {
    Chrome: CompanionWebClientType.CHROME,
    Edge: CompanionWebClientType.EDGE,
    Firefox: CompanionWebClientType.FIREFOX,
    IE: CompanionWebClientType.IE,
    Opera: CompanionWebClientType.OPERA,
    Safari: CompanionWebClientType.SAFARI
};

/**
 * @param {[string, string, string]} browser Browsers.xxx(browser) tuple: [os, browserName, version]
 * @returns {number} CompanionWebClientType
 */
const getCompanionWebClientType = ([os, browserName]) => {
    if (browserName === 'Desktop') {
        return os === 'Windows' ? CompanionWebClientType.UWP : CompanionWebClientType.ELECTRON;
    }

    return BROWSER_TO_COMPANION_WEB_CLIENT[browserName] || CompanionWebClientType.OTHER_WEB_CLIENT;
};
exports.getCompanionWebClientType = getCompanionWebClientType;

/** @param {[string, string, string]} browser @returns {string} */
const getCompanionPlatformId = (browser) => getCompanionWebClientType(browser).toString();
exports.getCompanionPlatformId = getCompanionPlatformId;

/**
 * Builds the `wa.me/settings/linked_devices#...` payload used by the pairing flow.
 * @param {string} ref pairing ref
 * @param {string} noiseKeyB64
 * @param {string} identityKeyB64
 * @param {string} advB64 signed device identity / adv secret
 * @param {[string, string, string]} browser
 * @returns {string}
 */
const buildPairingQRData = (ref, noiseKeyB64, identityKeyB64, advB64, browser) => {
    return ('https://wa.me/settings/linked_devices#' +
        [ref, noiseKeyB64, identityKeyB64, advB64, getCompanionPlatformId(browser)].join(','));
};
exports.buildPairingQRData = buildPairingQRData;
