export type WABrowserDescription = [string, string, string]
export type BrowsersMap = {
	ubuntu: (browser: string) => WABrowserDescription
	macOS: (browser: string) => WABrowserDescription
	baileys: (browser: string) => WABrowserDescription
	windows: (browser: string) => WABrowserDescription
	android: (browser: string) => WABrowserDescription
	appropriate: (browser: string) => WABrowserDescription
}
/** Callable for backwards compatibility: `Browsers('Chrome')` equals `Browsers.ubuntu('Chrome')`. */
export declare const Browsers: ((browser: string) => WABrowserDescription) & BrowsersMap
export declare const getPlatformId: (browser: string) => string
