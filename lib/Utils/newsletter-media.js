"use strict";
/**
 * Newsletter media handle registry, ported from baileys v7 `src/Utils/newsletter-media.ts`.
 *
 * The upload handle belongs to the publish stanza and has no protobuf field, so it is
 * keyed by the media payload object (which survives message-wrapper creation).
 * Upload paths are recorded so a handle is not reused after the payload's upload changed.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.isSameNewsletterUpload = exports.registerNewsletterMediaHandle = exports.newsletterMediaHandles = void 0;

/** @type {WeakMap<object, { handle: string, directPath?: string|null, url?: string|null }>} */
const newsletterMediaHandles = new WeakMap();
exports.newsletterMediaHandles = newsletterMediaHandles;

const uploadPaths = (payload) => ({
    directPath: 'directPath' in payload ? payload.directPath : undefined,
    url: 'url' in payload ? payload.url : undefined
});

/**
 * @param {object} payload media payload used as the key
 * @param {string} handle upload handle returned by the newsletter upload
 */
const registerNewsletterMediaHandle = (payload, handle) => {
    newsletterMediaHandles.set(payload, { handle, ...uploadPaths(payload) });
};
exports.registerNewsletterMediaHandle = registerNewsletterMediaHandle;

/**
 * True when `payload` still points at the upload recorded in `entry`.
 * Both paths must match, so a path added or changed after the upload also drops the handle.
 * @param {{ directPath?: string|null, url?: string|null }} entry
 * @param {object} payload
 * @returns {boolean}
 */
const isSameNewsletterUpload = (entry, payload) => {
    const { directPath, url } = uploadPaths(payload);
    // null and undefined are equivalent here: "no upload path recorded"
    const norm = v => (v === null ? undefined : v);
    return (!!(entry.directPath || entry.url) &&
        norm(entry.directPath) === norm(directPath) &&
        norm(entry.url) === norm(url));
};
exports.isSameNewsletterUpload = isSameNewsletterUpload;
