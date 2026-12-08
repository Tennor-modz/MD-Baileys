"use strict";
/**
 * Sync-action helpers, ported from baileys v7 `src/Utils/sync-action-utils.ts`.
 *
 * Turns a decoded `contactAction` app-state mutation into the socket events that
 * should be emitted. Pure — no side effects, so it is safe to unit test.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.emitSyncActionResults = exports.processContactAction = void 0;

const WABinary_1 = require("../WABinary");

/**
 * @param {object} action proto.SyncActionValue.IContactAction
 * @param {string|undefined} id app-state index entry (index[1]); may be a PN jid
 * @param {object} [logger] pino-style logger
 * @returns {Array<{ event: string, data: any }>}
 */
const processContactAction = (action, id, logger) => {
    const results = [];

    if (!id) {
        logger?.warn(
            { hasFullName: !!action.fullName, hasLidJid: !!action.lidJid, hasPnJid: !!action.pnJid },
            'contactAction sync: missing id in index'
        );
        return results;
    }

    const lidJid = action.lidJid;
    const idIsPn = (0, WABinary_1.isPnUser)(id);
    // PN lives in index[1], not in contactAction.pnJid (usually null)
    const phoneNumber = idIsPn ? id : action.pnJid || undefined;

    results.push({
        event: 'contacts.upsert',
        data: [
            {
                id,
                name: action.fullName || action.firstName || action.username || undefined,
                username: action.username || undefined,
                lid: lidJid || undefined,
                phoneNumber
            }
        ]
    });

    // a valid LID <-> PN pair also updates the lid mapping
    if (lidJid && (0, WABinary_1.isLidUser)(lidJid) && idIsPn) {
        results.push({
            event: 'lid-mapping.update',
            data: { lid: lidJid, pn: id }
        });
    }

    return results;
};
exports.processContactAction = processContactAction;

/**
 * @param {object} ev BaileysEventEmitter
 * @param {Array<{ event: string, data: any }>} results
 */
const emitSyncActionResults = (ev, results) => {
    for (const result of results) {
        if (result.event === 'contacts.upsert') {
            ev.emit('contacts.upsert', result.data);
        } else {
            ev.emit('lid-mapping.update', result.data);
        }
    }
};
exports.emitSyncActionResults = emitSyncActionResults;
