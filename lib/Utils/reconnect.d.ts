export type ReconnectContext = {
	statusCode?: number
	initiatedBy?: 'local' | 'remote'
	attempt: number
	isLoggedIn: boolean
}
export declare const defaultReconnectPolicy: (ctx: ReconnectContext) => number | false
