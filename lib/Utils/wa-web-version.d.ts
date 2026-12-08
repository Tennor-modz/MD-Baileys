export declare const requestWaWebVersion: (
	options?: RequestInit & { timeoutMs?: number }
) => Promise<{ response: Response; version?: [number, number, number] }>
