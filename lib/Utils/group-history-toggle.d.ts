import { proto } from '../../WAProto'
export declare const GROUP_HISTORY_TOGGLE_ACTION = "group_history_toggle"
export declare const GroupHistoryToggleMode: { UNKNOWN: 0; ON: 1; OFF: 2 }
export type GroupHistoryToggleAction = { groupHistoryToggleMode?: number }
export type SyncActionValueWithGroupHistoryToggle = proto.ISyncActionValue & {
	groupHistoryToggleAction?: GroupHistoryToggleAction
}
export declare const readGroupHistoryToggleAction: (syncActionData: Uint8Array) => GroupHistoryToggleAction | undefined
export declare const decodeSyncActionData: (bytes: Uint8Array) => proto.ISyncActionData
export declare const encodeSyncActionData: (data: proto.ISyncActionData) => Uint8Array
