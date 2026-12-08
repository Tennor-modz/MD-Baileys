"use strict";
/**
 * Image backend detection, ported from baileys v7 `src/Utils/media-image.ts`.
 * Prefers `sharp`, falls back to `jimp`; both stay optional peer deps.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.getImageProcessingLibrary = void 0;

const boom_1 = require("@hapi/boom");

/**
 * @returns {Promise<{ sharp: any } | { jimp: any }>}
 * @throws Boom when neither library is installed
 */
const getImageProcessingLibrary = async () => {
    const [jimp, sharp] = await Promise.all([
        Promise.resolve().then(() => require('jimp')).catch(() => undefined),
        Promise.resolve().then(() => require('sharp')).catch(() => undefined)
    ]);

    if (sharp) {
        return { sharp };
    }

    if (jimp) {
        return { jimp };
    }

    throw new boom_1.Boom('No image processing library available', { statusCode: 500 });
};

exports.getImageProcessingLibrary = getImageProcessingLibrary;
