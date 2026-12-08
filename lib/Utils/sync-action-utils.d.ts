import { proto } from '../../WAProto'
import type { BaileysEventEmitter, Contact } from '../Types'
import type { ILogger } from './logger'
export type ContactsUpsertResult = { event: 'contacts.upsert'; data: Contact[] }
export type LidMappingUpdateResult = { event: 'lid-mapping.update'; data: { lid: string; pn: string } }
export type SyncActionResult = ContactsUpsertResult | LidMappingUpdateResult
export declare const processContactAction: (
	action: proto.SyncActionValue.IContactAction,
	id: string | undefined,
	logger?: ILogger
) => SyncActionResult[]
export declare const emitSyncActionResults: (ev: BaileysEventEmitter, results: SyncActionResult[]) => void
