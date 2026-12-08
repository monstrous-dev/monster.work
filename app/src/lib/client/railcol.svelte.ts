import { browser } from '$app/environment';

// The right rail's own state — home and inbox share it (the pages whose sidebar it is).
// Open by default, remembered across sessions. The slide itself is CSS (grid column +
// translateX, one transition); this module only holds the flag and its persistence.
export const railCol = $state({ open: true });

if (browser) {
	try {
		if (localStorage.getItem('monster.railcol') === 'closed') railCol.open = false;
	} catch {
		// storage unavailable (private mode): the default open state simply does not persist
	}
}

export function toggleRailCol() {
	railCol.open = !railCol.open;
	try {
		localStorage.setItem('monster.railcol', railCol.open ? 'open' : 'closed');
	} catch {
		// storage unavailable: the rail just does not remember
	}
}
