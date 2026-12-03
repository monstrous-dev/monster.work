// After a static build the SPA shell is build/spa.html (adapter-static's fallback). Copy it to
// index.html so "/" works on any static host without rewrite rules; deep links still need the
// host to rewrite unknown paths to /spa.html (see README). No-op for the node build.
import fs from 'node:fs';

const spa = 'build/spa.html';
if (fs.existsSync(spa)) {
	fs.copyFileSync(spa, 'build/index.html');
	console.log('[postbuild] copied build/spa.html -> build/index.html');
}
