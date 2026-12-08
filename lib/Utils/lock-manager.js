"use strict";
/**
 * Keyed lock manager, ported from baileys v7 `src/Utils/lock-manager.ts`.
 * Single acquisition surface over the existing `makeKeyedMutex` primitive
 * (no new dependencies).
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeLockManager = void 0;

const make_mutex_1 = require("./make-mutex");

const NULL = '\u0000';

/** @typedef {{ namespace: string, id: string }} LockRef */

const refKey = (r) => `${r.namespace}${NULL}${r.id}`;

/**
 * Builds a lock manager.
 * - `withLock(ref, work)` locks one (namespace, id) pair.
 * - `withLocks(refs, work)` locks all of them in a deterministic order, so two
 *   callers asking for overlapping sets can never deadlock.
 * - `isLocked(ref)` is for diagnostics/tests only (it races with acquisition).
 * @returns {{ withLock: Function, withLocks: Function, isLocked: Function }}
 */
const makeLockManager = () => {
    const km = (0, make_mutex_1.makeKeyedMutex)();

    // in-flight counter for isLocked (diagnostics only, not load-bearing)
    const heldCounts = new Map();
    const noteHeld = (key) => heldCounts.set(key, (heldCounts.get(key) || 0) + 1);
    const noteReleased = (key) => {
        const next = (heldCounts.get(key) || 1) - 1;
        if (next <= 0) {
            heldCounts.delete(key);
        } else {
            heldCounts.set(key, next);
        }
    };

    const withSingleLock = (key, work) => {
        return km.mutex(key, async () => {
            noteHeld(key);
            try {
                return await work();
            } finally {
                noteReleased(key);
            }
        });
    };

    return {
        withLock: (ref, work) => withSingleLock(refKey(ref), work),
        withLocks: (refs, work) => {
            if (refs.length === 0) {
                return Promise.resolve().then(work);
            }

            // de-duplicate + sort: global acquisition order => no deadlock on overlapping sets
            const keys = [...new Set(refs.map(refKey))].sort();

            const acquire = (i) => {
                const key = keys[i];
                return withSingleLock(key, i === keys.length - 1 ? work : () => acquire(i + 1));
            };

            return acquire(0);
        },
        isLocked: (ref) => heldCounts.has(refKey(ref))
    };
};

exports.makeLockManager = makeLockManager;
