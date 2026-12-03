// The manual start of the built local server (ADR-0022 keeps it always-up at login later;
// this is the recovery path). adapter-node reads HOST/PORT from the environment — we default
// them here so Windows needs no cross-env, and so the server can never drift off loopback.
process.env.HOST ??= '127.0.0.1';
process.env.PORT ??= '5190';
await import('../build/index.js');
