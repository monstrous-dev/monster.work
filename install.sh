#!/bin/sh
# monster.work installer — macOS / Linux.
#
#   curl -fsSL https://raw.githubusercontent.com/monstrous-dev/monster.work/main/install.sh | sh
#
# Requires Node 22+ (nodejs.org). No git, no manual steps: downloads the app, installs
# dependencies, builds it, starts the server and opens https://app.monster.work.

set -e
REPO='https://github.com/monstrous-dev/monster.work'
BRANCH='main'
INSTALL_DIR="${HOME}/.local/share/monster.work"

fail() {
	echo "install stopped: $1"
	exit 1
}

# 1. Node 22+
command -v node >/dev/null 2>&1 || fail 'Node.js was not found. Install Node 22 or newer from https://nodejs.org and run this installer again.'
NODE_MAJOR="$(node -v | sed 's/^v//' | cut -d. -f1)"
[ "$NODE_MAJOR" -ge 22 ] || fail "$(node -v) is too old. Install Node 22 or newer from https://nodejs.org and run this installer again."

# 2. download the app as a plain zip — no git needed
command -v curl >/dev/null 2>&1 || fail 'curl was not found. Install curl (or use the manual steps in the README).'
TMP="$(mktemp -d)"
EXTRACT="$TMP/monster.work-$BRANCH"
echo 'Downloading monster.work...'
curl -fsSL "$REPO/archive/refs/heads/$BRANCH.zip" -o "$TMP/app.zip"
if command -v unzip >/dev/null 2>&1; then
	unzip -q "$TMP/app.zip" -d "$TMP"
else
	command -v python3 >/dev/null 2>&1 || fail 'neither unzip nor python3 was found — one of them is needed to unpack the download.'
	python3 -m zipfile -e "$TMP/app.zip" "$TMP/"
fi

# 3. a fresh copy into the install folder
rm -rf "$INSTALL_DIR"
mkdir -p "$(dirname "$INSTALL_DIR")"
mv "$EXTRACT" "$INSTALL_DIR"

# 4. dependencies + build
cd "$INSTALL_DIR/app"
echo 'Installing dependencies (this takes a few minutes)...'
npm install --no-fund --no-audit
echo 'Building...'
npm run build

# 5. let app.monster.work talk to this server; best-effort launcher registration
printf 'APP_ORIGIN=https://app.monster.work\n' > .env
npm run install-launcher || true

# 6. start the server detached, then open the hosted app
mkdir -p "${HOME}/.monster.work/logs"
(nohup node build/index.js > "${HOME}/.monster.work/logs/server.log" 2>&1 &)
sleep 4
if command -v open >/dev/null 2>&1; then
	open 'https://app.monster.work'
elif command -v xdg-open >/dev/null 2>&1; then
	xdg-open 'https://app.monster.work'
fi
echo 'monster.work is installed and running — https://app.monster.work'
echo "Your data lives in ~/.monster.work — the installer can be re-run any time to update the app."
