export type NewsletterMediaHandle = { handle: string; directPath?: string | null; url?: string | null }
export declare const newsletterMediaHandles: WeakMap<object, NewsletterMediaHandle>
export declare const registerNewsletterMediaHandle: (payload: object, handle: string) => void
export declare const isSameNewsletterUpload: (entry: NewsletterMediaHandle, payload: object) => boolean
