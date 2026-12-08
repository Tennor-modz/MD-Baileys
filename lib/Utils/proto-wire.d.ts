export type WireField = { field: number; wireType: number; value: number | Uint8Array }
export declare const encodeVarint: (value: number) => Buffer
export declare const stringField: (field: number, value: string) => Buffer
export declare const bytesField: (field: number, data: Uint8Array) => Buffer
export declare const varintField: (field: number, value: number) => Buffer
export declare function readFields(buf: Uint8Array): Generator<WireField>
