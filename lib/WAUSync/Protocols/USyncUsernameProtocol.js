"use strict";
/**
 * USync username protocol, ported from baileys v7
 * `src/WAUSync/Protocols/USyncUsernameProtocol.ts`.
 *
 * Lets you resolve WhatsApp usernames in a usync query:
 *   sock.usyncQuery(new USyncQuery().withUsernameProtocol()) ...
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.USyncUsernameProtocol = void 0;

const WABinary_1 = require("../../WABinary");

class USyncUsernameProtocol {
    constructor() {
        this.name = 'username';
    }

    /** @returns {object} BinaryNode */
    getQueryElement() {
        return {
            tag: 'username',
            attrs: {}
        };
    }

    /** @returns {null} */
    getUserElement(_user) {
        return null;
    }

    /**
     * @param {object} node BinaryNode
     * @returns {string|null}
     */
    parser(node) {
        if (node.tag === 'username') {
            (0, WABinary_1.assertNodeErrorFree)(node);
            return typeof node.content === 'string' ? node.content : null;
        }

        return null;
    }
}

exports.USyncUsernameProtocol = USyncUsernameProtocol;
