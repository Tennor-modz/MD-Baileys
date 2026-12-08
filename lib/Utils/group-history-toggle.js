"use strict";
/**
 * Group history toggle, ported from baileys v7 `src/Utils/group-history-toggle.ts`.
 *
 * MD-Baileys' bundled WAProto has no `SyncActionValue.groupHistoryToggleAction`
 * (verified: 0 occurrences), so this module carries it as raw field 97 and
 * merges it back into the decoded app-state value.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.encodeSyncActionData = exports.decodeSyncActionData = exports.readGroupHistoryToggleAction = exports.GroupHistoryToggleMode = exports.GROUP_HISTORY_TOGGLE_ACTION = void 0;

const WAProto_1 = require("../../WAProto");
const proto_wire_1 = require("./proto-wire");

/** app state index name, `WAWebSyncdConst.Actions.GroupHistoryToggle` */
const GROUP_HISTORY_TOGGLE_ACTION = 'group_history_toggle';
exports.GROUP_HISTORY_TOGGLE_ACTION = GROUP_HISTORY_TOGGLE_ACTION;

/** `SyncActionValue.groupHistoryToggleAction` field number (newer than the bundled proto) */
const GROUP_HISTORY_TOGGLE_FIELD = 97;

/** `SyncActionValue.GroupHistoryToggleAction.GroupHistoryToggleMode` */
const GroupHistoryToggleMode = {
    UNKNOWN: 0,
    ON: 1,
    OFF: 2
};
exports.GroupHistoryToggleMode = GroupHistoryToggleMode;

/**
 * Reads SyncActionValue field 97 out of encoded SyncActionData,
 * which protobufjs would otherwise drop.
 * @param {Uint8Array} syncActionData
 * @returns {{ groupHistoryToggleMode?: number } | undefined}
 */
const readGroupHistoryToggleAction = (syncActionData) => {
    for (const { field, value } of (0, proto_wire_1.readFields)(syncActionData)) {
        if (field !== 2 || !(value instanceof Uint8Array)) continue;

        for (const inner of (0, proto_wire_1.readFields)(value)) {
            if (inner.field !== GROUP_HISTORY_TOGGLE_FIELD || !(inner.value instanceof Uint8Array)) continue;

            const action = {};
            for (const mode of (0, proto_wire_1.readFields)(inner.value)) {
                if (mode.field === 1 && typeof mode.value === 'number') {
                    action.groupHistoryToggleMode = mode.value;
                }
            }

            return action;
        }
    }

    return undefined;
};
exports.readGroupHistoryToggleAction = readGroupHistoryToggleAction;

/**
 * Decodes SyncActionData and keeps a `groupHistoryToggleAction` on its value.
 * @param {Uint8Array} bytes
 * @returns {object} proto.ISyncActionData
 */
const decodeSyncActionData = (bytes) => {
    const syncAction = WAProto_1.proto.SyncActionData.decode(bytes);
    const toggle = readGroupHistoryToggleAction(bytes);
    if (toggle) {
        const value = syncAction.value || WAProto_1.proto.SyncActionValue.create();
        value.groupHistoryToggleAction = toggle;
        syncAction.value = value;
    }

    return syncAction;
};
exports.decodeSyncActionData = decodeSyncActionData;

/**
 * Encodes SyncActionData, writing `groupHistoryToggleAction` on the value as field 97.
 * @param {object} data proto.ISyncActionData
 * @returns {Uint8Array}
 */
const encodeSyncActionData = (data) => {
    const value = data.value;
    const toggle = value?.groupHistoryToggleAction;
    if (!toggle) {
        return WAProto_1.proto.SyncActionData.encode(data).finish();
    }

    const valueBytes = Buffer.concat([
        WAProto_1.proto.SyncActionValue.encode(value).finish(),
        (0, proto_wire_1.bytesField)(
            GROUP_HISTORY_TOGGLE_FIELD,
            (0, proto_wire_1.varintField)(1, toggle.groupHistoryToggleMode ?? GroupHistoryToggleMode.UNKNOWN)
        )
    ]);

    return Buffer.concat([
        data.index ? (0, proto_wire_1.bytesField)(1, data.index) : Buffer.alloc(0),
        (0, proto_wire_1.bytesField)(2, valueBytes),
        data.padding ? (0, proto_wire_1.bytesField)(3, data.padding) : Buffer.alloc(0),
        // int32: protobufjs writes a negative version as a 10 byte varint, varintField would clamp it
        typeof data.version === 'number'
            ? WAProto_1.proto.SyncActionData.encode({ version: data.version }).finish()
            : Buffer.alloc(0)
    ]);
};
exports.encodeSyncActionData = encodeSyncActionData;
