// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		interface Error {
			message: string;
		}
		interface Locals {}
		interface PageData {}
		interface PageState {}
		interface Platform {}
	}

	/** Build-time constants injected by vite.config.ts / the PUBLIC_ env prefix. */
	interface ImportMetaEnv {
		readonly ADAPTER: 'node' | 'static';
		readonly PUBLIC_API_ORIGIN?: string;
		/** The commit the bundle was built from ('unknown' when git was absent at build time). */
		readonly BUILD_COMMIT?: string;
		readonly BUILD_TIME?: string;
	}
}

export {};
