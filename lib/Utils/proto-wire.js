"use strict";
/**
 * Minimal protobuf wire helpers, ported from baileys v7 `src/Utils/proto-wire.ts`.
 *
 * Needed because protobufjs DROPS unknown fields when decoding, and the bundled
 * WAProto statics lag behind WA Web. This lets you read/write newer fields
 * (e.g. SyncActionValue.groupHistoryToggleAction, field 97) without regenerating
 * WAProto. Length-delimited (2) and varint (0) fields only; fixed-width is skipped.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.readFields = exports.varintField = exports.bytesField = exports.stringField = exports.encodeVarint = void 0;

const boom_1 = require("@hapi/boom");

/**
 * @param {number} value
 * @returns {Buffer}
 */
const encodeVarint = (value) => {
    if (!Number.isFinite(value)) {
        throw new boom_1.Boom(`cannot encode ${value} as a protobuf varint`, { statusCode: 400 });
    }

    const bytes = [];
    let v = Math.max(0, Math.floor(value));
    while (v > 0x7f) {
        bytes.push((v % 0x80) | 0x80);
        v = Math.floor(v / 0x80);
    }

    bytes.push(v);
    return Buffer.from(bytes);
};
exports.encodeVarint = encodeVarint;

/**
 * @param {number} field
 * @param {string} value
 * @returns {Buffer}
 */
const stringField = (field, value) => bytesField(field, Buffer.from(value, 'utf8'));
exports.stringField = stringField;

/**
 * @param {number} field
 * @param {Uint8Array} data
 * @returns {Buffer}
 */
const bytesField = (field, data) => Buffer.concat([encodeVarint((field << 3) | 2), encodeVarint(data.length), data]);
exports.bytesField = bytesField;

/**
 * @param {number} field
 * @param {number} value
 * @returns {Buffer}
 */
const varintField = (field, value) => Buffer.concat([encodeVarint(field << 3), encodeVarint(value)]);
exports.varintField = varintField;

/**
 * Walks the raw protobuf bytes.
 * Yields `{ field, wireType, value }` where value is a number (varint) or a Uint8Array view.
 * @param {Uint8Array} buf
 * @returns {Generator<{ field: number, wireType: number, value: number|Uint8Array }>}
 */
function* readFields(buf) {
    let pos = 0;

    const readVarint = () => {
        let result = 0;
        let shift = 0;
        for (;;) {
            if (pos >= buf.length) {
                throw new boom_1.Boom('truncated varint in protobuf data', { statusCode: 400 });
            }

            const byte = buf[pos++];
            result += (byte & 0x7f) * 2 ** shift;
            if (!(byte & 0x80)) {
                return result;
            }

            shift += 7;
            if (shift > 63) {
                throw new boom_1.Boom('invalid varint in protobuf data', { statusCode: 400 });
            }
        }
    };

    const skip = (length) => {
        if (pos + length > buf.length) {
            throw new boom_1.Boom('truncated field in protobuf data', { statusCode: 400 });
        }

        pos += length;
    };

    while (pos < buf.length) {
        const key = readVarint();
        const field = Math.floor(key / 8);
        const wireType = key & 7;
        switch (wireType) {
            case 0:
                yield { field, wireType, value: readVarint() };
                break;
            case 1:
                skip(8);
                break;
            case 2: {
                const length = readVarint();
                if (pos + length > buf.length) {
                    throw new boom_1.Boom('truncated field in protobuf data', { statusCode: 400 });
                }

                yield { field, wireType, value: buf.subarray(pos, pos + length) };
                pos += length;
                break;
            }
            case 5:
                skip(4);
                break;
            default:
                throw new boom_1.Boom(`unsupported wire type ${wireType} in protobuf data`, { statusCode: 400 });
        }
    }
}
exports.readFields = readFields;
