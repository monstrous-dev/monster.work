import { browser } from '$app/environment';

// The right sidebar's collapse state — +layout.svelte draws the column and its toggle for the
// workspace routes (/, /chief, /inbox) and reads this flag; pages never touch the column itself.
// Open by default, remembered across sessions. The slide itself is CSS (grid column + transition);
// this module only holds the flag and its persistence.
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
