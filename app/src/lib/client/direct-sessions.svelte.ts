import type { DirectSessionRow } from '$lib/types';

// The direct workbench's session controls, shared between the workbench (which owns the chat
// stream and the API calls) and the right rail's Sessions panel. The panel is the one place the
// person selects, renames, creates and deletes sessions — the workbench no longer draws a top
// control bar over the transcript, so the chat keeps the managed chat's exact gutter.
export class DirectSessionControl {
	sessions = $state<DirectSessionRow[]>([]);
	activeKey = $state<string | null>(null);
	renaming = $state(false);
	renameText = $state('');
	busy = $state(false);
	connected = $state(false);
	/** True once the workbench has loaded the project's sessions (empty list is a real answer). */
	ready = $state(false);

	// The workbench binds these when it mounts.
	select = (key: string) => {
		void key;
	};
	newSession = () => {};
	startRename = () => {};
	rename = () => {};
	cancelRename = () => {
		this.renaming = false;
	};
	remove = () => {};
}
