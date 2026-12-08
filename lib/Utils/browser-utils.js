"use strict";
/**
 * Browser catalogue, ported from baileys v7 `src/Utils/browser-utils.ts`.
 *
 * Compatible with both call styles:
 *   Browsers('Chrome')                 // legacy MD-Baileys / baileys v6 form
 *   Browsers.ubuntu('Chrome')          // baileys v7 form
 *   Browsers.appropriate('Chrome')     // baileys v7 form (OS-aware)
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPlatformId = exports.Browsers = void 0;

const os_1 = require("os");
const WAProto_1 = require("../../WAProto");

const PLATFORM_MAP = {
    aix: 'AIX',
    darwin: 'Mac OS',
    win32: 'Windows',
    android: 'Android',
    freebsd: 'FreeBSD',
    openbsd: 'OpenBSD',
    sunos: 'Solaris',
    linux: undefined,
    haiku: undefined,
    cygwin: undefined,
    netbsd: undefined
};

const pick = fn => (browser) => fn(browser);

/** legacy entry point: Browsers('Chrome') === ['Ubuntu', 'Chrome', '22.04.4'] */
const Browsers = (browser) => ['Ubuntu', browser, '22.04.4'];

Browsers.ubuntu = pick(browser => ['Ubuntu', browser, '22.04.4']);
Browsers.macOS = pick(browser => ['Mac OS', browser, '14.4.1']);
Browsers.baileys = pick(browser => ['Baileys', browser, '6.5.0']);
Browsers.windows = pick(browser => ['Windows', browser, '10.0.22631']);
Browsers.android = pick(browser => [browser, 'Android', '']);
/** the appropriate browser based on your OS & release */
Browsers.appropriate = pick(browser => [PLATFORM_MAP[(0, os_1.platform)()] || 'Ubuntu', browser, (0, os_1.release)()]);

exports.Browsers = Browsers;

/**
 * PlatformType id used in pairing / device props.
 * Falls back to '1' (CHROME) for unknown browser names.
 * @param {string} browser
 * @returns {string}
 */
const getPlatformId = (browser) => {
    const platformType = WAProto_1.proto.DeviceProps.PlatformType[browser.toUpperCase()];
    return platformType ? platformType.toString() : '1'; // chrome
};

exports.getPlatformId = getPlatformId;
