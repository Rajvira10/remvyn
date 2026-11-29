# Remvyn

**Open-source SSH and server management for your desktop, with encrypted sync and controlled AI-agent access.**

Connect to servers, transfer files, monitor Linux hosts, and manage credentials from one app. Remvyn also lets you grant AI coding agents access to selected servers through MCP, without exposing saved SSH passwords or private keys to the agent.

[**Download Remvyn**](https://github.com/Rajvira10/remvyn/releases) · [Installation instructions](#install) · [AI agent setup](#ai-agents-claude-code-codex-and-other-mcp-clients)

### Why Remvyn?

- **Keep working through disconnects.** Persistent tmux-backed terminals can reconnect and resume sessions after network interruptions or app restarts, when tmux is available on the server.
- **Manage servers without installing agents.** Inspect CPU, memory, disks, Docker containers, systemd services, and alerts over SSH on Linux hosts.
- **Give AI agents controlled access.** Choose which servers an MCP client can use, require approval for actions, and keep SSH credentials inside Remvyn.
- **Bring your tools together.** Tabbed and split terminals, SFTP with a file editor, port forwarding, RDP and VNC remote desktops, SSH keys, snippets, and encrypted GitHub-backed vault sync.

**Platforms:** Windows, macOS, Linux, and an Android companion app. See [Releases](https://github.com/Rajvira10/remvyn/releases) for available builds. Windows builds are not yet code-signed and macOS builds are not yet notarized; review the [installation notes](#install) before installing.

Built with Wails v2, Go, React, TypeScript, xterm.js, and SQLite.

## Features

- **Hosts**: saved servers with labels, groups, colors, startup commands, and password, SSH key or SSH agent authentication. New SSH hosts start with `root` as the username. Search, filter to **Not trusted yet** (SSH hosts whose key you haven't accepted, usually because you've never connected), duplicate, import from `~/.ssh/config` (keys referenced by `IdentityFile` are imported too), and quick connect with ⌘T.
- **Remote desktops (RDP and VNC)**: save Windows (RDP) and VNC hosts next to your SSH servers, optionally tunnelled through a saved SSH host. See [Remote desktops](#remote-desktops-rdp-and-vnc).
- **Terminal**:
  - Tabbed xterm.js sessions (WebGL renderer) with a real PTY (`xterm-256color`, truecolor, Unicode 11) and live resize.
  - Copy and paste, find in scrollback, clickable links, 39 color schemes, and configurable font, cursor and scrollback. The palette button in the terminal toolbar switches scheme (with live preview on hover), text size and cursor without opening Settings.
  - Right-click a tab for Reconnect, Duplicate tab, Open SFTP / Open terminal, Rename tab, Copy address and Edit host, and to close it, the other tabs, the tabs to its right or left, the disconnected ones, or all of them (asking first when any are connected). Middle-click closes a tab.
  - Local terminal tabs: a shell on this computer (your login shell on macOS and Linux; PowerShell, or cmd, on Windows) from the ⌘T palette, the title bar or ⌘⌥T.
  - Split panes: split any terminal tab right (⌘D) or down (⌘⌥D) as often as you like. Each pane is its own session to the same host (or another local shell), with a draggable divider; ⌘⌥ + arrow keys move between panes, and ⌘W closes the focused pane.
  - Sessions that survive disconnects: SSH shells run inside tmux on the server (when it has tmux 3.0 or later), so a dropped connection, a sleeping laptop or a restart doesn't end them. Remvyn reconnects by itself, backing off and retrying as soon as the network returns, and puts you back where you were. After a restart, a new tab offers to resume sessions that are still running, scrollback included. Closing a tab ends its session. Remvyn uses its own tmux server with no status bar or prefix key, so it feels like a normal shell and never touches your own tmux sessions. The mouse wheel scrolls tmux's full history: at least 50,000 lines, or the Scrollback setting if it's higher (fast output like `cat` of a long file is all there; typing jumps back to the prompt; sessions started by older versions keep their old 10,000-line limit until you open a new tab) and scrolls inside nano, vim and other full-screen programs; Shift+wheel scrolls the terminal's own scrollback. Turn it off in Settings → Terminal.
  - Broadcast input: type into every pane of a tab, or every open terminal, at once (⌘⇧B or the toolbar). Terminals receiving input are outlined.
  - Command suggestions: as you type, the rest of a matching past command shows in faint text, as in fish. → or End accepts it, Ctrl+→ accepts one word, and Shift+Delete forgets it. Each key has one job: Tab, ↑↓ and Enter always go to the shell (its own completion and history), nothing pops up on its own, and lists open only with Ctrl+Space. Suggestions come from commands typed in Remvyn (saved per host, encrypted, never synced) and from the server's own bash, zsh or fish history (read once per connection, never stored). Passwords aren't recorded, because the command line is read back from the screen and they aren't echoed; a command starting with a space is skipped, as in bash. Turn it off, or clear the history, in Settings → Terminal.
  - Folder contents and more past commands: Ctrl+Space opens a list under the cursor. On an argument or a path (`cd `, `cd mon`, `/var/www/`, `~/`, `src/co`) it lists that folder's contents; on the command name, or when no file matches, it lists matching past commands. Press Ctrl+Space again to switch between the two. The list narrows as you keep typing: ↑↓ choose, Enter or Tab inserts (a folder's contents then show next), Shift+Delete forgets a past command, and Esc closes it. Pressed before the server has echoed what you typed, it waits for the echo. It works after the shell prints its own completions and redraws the prompt. Names with spaces or quotes are escaped. Listings come from the computer the shell runs on, through one helper shell kept open on the terminal's connection, so each listing (relative paths included) is a single round trip; relative paths follow `cd` exactly in local shells and tmux sessions, and otherwise use the folder the shell reports (OSC 7, or a `user@host: dir` window title). Hidden files show once you type a `.`. It's part of command suggestions, so the same setting turns it off.
  - Run a snippet from the terminal toolbar.
  - Dropped connections without tmux show a Reconnect overlay; keepalives detect dead links.
- **SFTP**:
  - Dual-pane browser, local and remote, with breadcrumbs, a typed path bar and hidden-file toggle.
  - Sort by name, size or date by clicking a column (again to reverse; folders stay on top), and filter the folder as you type with the box beside the path, or ⌘F / Ctrl+F.
  - Multi-select, then drag the whole selection between panes, or drag files and folders in from Finder, Explorer or your file manager to upload them. New file, new folder, rename, and recursive delete with confirmation.
  - Recursive uploads and downloads with progress, cancellation and overwrite confirmation. Downloads use a temp file and rename, so a cancelled download never leaves a truncated file behind.
  - Built-in editor: double-click a text file to edit it in a tab, with syntax highlighting, find and replace, and Ctrl/⌘+S. Saves warn if the file changed since you opened it.
  - Open with an installed editor (VS Code, Cursor, Sublime, JetBrains IDEs, …); remote files are uploaded back on every save.
  - Right-click menu: cut, copy, paste, duplicate, copy path, compress to .zip/.tar.gz, extract, new file, rename, permissions and delete.
- **Keychain**:
  - Generate Ed25519, ECDSA or RSA keys, optionally passphrase-protected, or import OpenSSH/PEM keys from a paste or a file.
  - Copy the public key, install it on a host (like `ssh-copy-id`), or export the private key with `0600` permissions.
  - Agent forwarding: turn on **Forward my SSH keys** for a host, and git or ssh on that server can log in with your keychain's keys, for example to `git pull` a private repo or hop to another server, without copying keys there. Remvyn acts as the SSH agent itself, so the keys never leave it, and each use pops up **Deny**, **Allow once** or **Allow for this connection**. It keeps working inside persistent sessions after a reconnect. Per device, and off by default.
  - SSH keys for apps on this computer: turn on **Apps on this computer can use my keys** (AI agents page, SSH keys), and git, ssh, editors and AI coding agents like Claude Code on this Mac or Linux PC can log in with your keychain's keys, for example to `git push`, through Remvyn's SSH agent socket. Point them at it with `IdentityAgent` in `~/.ssh/config` (**How to use it** shows a ready-made `Host github.com` entry) or `SSH_AUTH_SOCK`. The keys never leave Remvyn: every use asks **Deny**, **Allow once** or **Allow for this connection**, naming the program that asked and what started it (for example `ssh ← git ← claude`). Works while Remvyn is open and unlocked; the socket only accepts your user. Off by default; not on Windows yet.
- **Port forwarding**: local (`-L`), remote (`-R`) and dynamic SOCKS5 (`-D`) rules, with start/stop, auto-start at launch, live connection and byte counters, and automatic stop with an error if the SSH link drops.
- **Passwords**: a password vault for email and website logins, API tokens and secure notes, with a password generator, two-factor (TOTP) codes and extra fields. Encrypted like everything else and synced with the vault. See [Passwords](#passwords).
- **Snippets**: saved commands you can send to any open terminal.
- **Known hosts**: trust on first use with an explicit fingerprint check. A changed host key shows a man-in-the-middle warning with both fingerprints, and rejecting it is the default action. You can review and forget trusted hosts.
- **Monitoring**: live CPU, memory, disk, network, Docker containers, services and top processes beside the terminal, plus history, alerts, uptime checks and a multi-server dashboard. See [Monitoring](#monitoring).
- **Master password and app lock**: optional master password, auto-lock after inactivity, and ⌘L to lock. See [Master password and sync](#master-password-and-sync).
- **AI agents**: let Claude Code, Codex, Gemini CLI, Cursor or any other MCP client run commands and edit files on servers you choose. One click adds Remvyn to the tools installed on your computer. Remvyn makes the connections with its own saved credentials, so the agent never sees a key or password; you can approve each action. See [AI agents](#ai-agents-claude-code-codex-and-other-mcp-clients).
- **Sync**: keep your vault in sync between computers through a private GitHub repository, end-to-end encrypted. Sign in with GitHub; no server needed. Keep several vaults, each synced to its own repository, under one GitHub sign-in.
- **Settings**: theme, terminal appearance, keepalive and connect timeout, SFTP defaults, close confirmation, and clearing all data.

## Remote desktops (RDP and VNC)

Choose **RDP** or **VNC** at the top of the host editor. These hosts have an address, port (3389 / 5900 by default), username and password, and optionally **Tunnel through**: a saved SSH host the connection goes through, so the desktop doesn't need to be reachable from your computer. Double-click one (or pick it in ⌘T) to connect. Remote desktop hosts aren't offered for terminals, SFTP, port forwarding, monitoring, installing a public key or AI agents.

- **VNC** opens in a tab, in an embedded viewer ([noVNC](https://github.com/novnc/noVNC)). Remvyn connects (directly or through the SSH host) and bridges the viewer to it through a WebSocket on `127.0.0.1` with a one-time random token, which accepts a single connection. The saved password is handed to the server only when it asks for one; without one, you're asked, and can save it. The toolbar has scale to fit / actual size, view only, Send Ctrl+Alt+Del, send your clipboard text to the remote clipboard (text copied on the remote desktop lands in yours), full screen and reconnect.
- **RDP** opens in your system's Remote Desktop app, and the tab shows the connection: with a tunnel, a local port on `127.0.0.1` that forwards through SSH and stays open while the tab is. The tab can open the app again, copy the saved password, or close (which closes the tunnel).
  - **macOS**: opens a temporary `.rdp` file (address and username, never the password; deleted when the tab closes) in [Windows App](https://apps.apple.com/app/windows-app/id1295203466) (formerly Microsoft Remote Desktop), which asks for the password. Remvyn tells you if no app can open it.
  - **Windows**: stores the password with `cmdkey` for the session, runs `mstsc`, and removes the stored credential when the tab closes.
  - **Linux**: runs `xfreerdp3` or `xfreerdp` (the password goes in on stdin, not the command line), or Remmina if FreeRDP isn't installed.
- Remote desktop tabs close when Remvyn locks or you switch vaults. The Android app shows these hosts but can't open them.

## Monitoring

Remvyn monitors Linux servers without an agent. It runs a short, read-only shell script over SSH (`/proc`, `df`, `ps`, `docker` and `systemctl`) and computes CPU and network rates from successive samples. Nothing is installed on the server.

**Live**
- A metrics panel beside every terminal (toolbar **Metrics** or ⌘I). It reuses the terminal's SSH connection, so there's no second login.
- CPU (with load average), memory and swap, every disk, network throughput, Docker containers (with start, stop and restart), systemd services (failed first) and the busiest processes.
- Live view for any host from **Monitoring**, sampled every 2 seconds while you look. Docker and services refresh every 10 seconds.

**Background**
- **Multi-server dashboard**: choose servers to monitor in the background (every 30 seconds by default) while Remvyn is open.
- **Historical metrics**: per-minute averages and CPU peaks, charted over 1 hour to 30 days, kept for 30 days by default (up to a year).
- **Custom alerts**: CPU, memory, swap, disk, load, failed services, stopped containers, an unreachable server, or a failing uptime check. Each rule has a threshold and a duration, sends a desktop notification and an in-app alert, and notifies again when it resolves.
- **Uptime monitoring**: HTTP(S) and TCP checks run from this computer, with response time, 24-hour, 7-day and 30-day availability and recent results.

Background monitoring connects without prompting: it uses an open terminal's connection if there is one, otherwise the host's saved password or key and an already-trusted host key. If something is missing, the dashboard says what to do.

**Limits:** data is only collected while Remvyn is running. Gaps in history mean the app was closed, and no alerts fire while it's closed. Only Linux servers are supported. Docker data needs the SSH user to be allowed to use Docker; service data needs systemd.

## Install

Remvyn was called Flux during development. On first launch it moves the old `Flux` data folder (hosts, keys, settings) to `Remvyn`, and vaults already synced to GitHub keep working.

Download from [Releases](https://github.com/Rajvira10/remvyn/releases):

- **macOS**: `Remvyn-<version>-macOS-universal.dmg` (Apple Silicon and Intel). Drag Remvyn to Applications. The app isn't notarized yet, so the first time, right-click it and choose **Open** (or run `xattr -dr com.apple.quarantine /Applications/Remvyn.app`).
- **Linux** (x86_64; Arch/Omarchy, Ubuntu 22.04+, Debian 12+, Fedora): `Remvyn-<version>-linux-x86_64.tar.gz`. Install GTK 3 and WebKitGTK 4.1 (Arch/Omarchy: `sudo pacman -S --needed gtk3 webkit2gtk-4.1`), unpack, and run `./install.sh` (per-user, no root). On Arch you can instead build a package with [`packaging/arch/PKGBUILD`](packaging/arch/PKGBUILD) and `makepkg -si`.
- **Windows** (10/11, x64): `Remvyn-<version>-windows-x64-setup.exe` installs Remvyn with a Start menu entry and installs the WebView2 runtime if it's missing. `Remvyn-<version>-windows-x64.zip` is the same app without an installer. Neither is code-signed yet, so SmartScreen may warn; choose **More info → Run anyway**.
- **Android**: `Remvyn-<version>-android.apk` (Android 8+). Open it on your phone and allow installing from your browser or file manager.

From 2.6.0 the desktop app updates itself. It checks GitHub Releases at launch and every 6 hours (Settings → Updates), shows **Update available** in the sidebar, and **Update and restart** downloads the new version, checks it against the SHA-256 checksum GitHub publishes, installs it and reopens Remvyn. Copies installed by a package manager (the Arch PKGBUILD) or in a folder Remvyn can't write to link to the release page instead. Sessions kept alive on the server reconnect after the restart.

## Android app

A companion for when you're away from your computer. It signs in with GitHub, opens the same encrypted vault as the desktop (sync must be on there first), and gives you an SSH terminal to your hosts and your passwords.

- Hosts with groups and colors, search, and saved passwords and keys (ed25519, ECDSA, RSA, passphrase-protected).
- Terminal: xterm-256color emulator with colors, scrollback, alternate screen (vim, htop, less), pinch to zoom, and an extra-keys row (esc, tab, ctrl, alt, arrows, home/end, page up/down). Snippets from the vault run from the menu.
- **Passwords**: the logins, API tokens and secure notes from the desktop's password vault, with search, favorites first and a filter by type. Reveal a secret (it hides again after 30 seconds), copy it (marked sensitive so Android 13+ hides the clipboard preview, and cleared after 30 seconds or when Remvyn locks), open the website, and see live two-factor (TOTP) codes with a countdown.
- **Several vaults**, like Settings → Vaults on the desktop: Settings → Vaults → *Add vault* reuses the GitHub sign-in and goes straight to the repository picker (repositories already added are greyed out), then asks for that vault's own master password. The lock screen names the locked vault and can open another; opening one closes open terminals. Vaults have names (the first is "Default", others start as their repository's name) that you can rename in Settings. Remove a vault from the phone in Settings, or from the lock screen if its password is forgotten. Sign out removes them all.
- Host keys are checked against the vault's known hosts; new ones need confirmation, and a changed key is flagged.
- The vault stays encrypted on the phone and opens only with the master password; Remvyn locks after 5 minutes in the background. The GitHub token is sealed with the Android Keystore. Screenshots of the app are blocked.
- RDP and VNC hosts are listed but open only on the desktop.
- **Read-only vault for now**: add and edit hosts, snippets and passwords on the desktop. Host keys you trust on the phone are kept on the phone.
- Sessions can drop when Android suspends the app in the background (no foreground service yet). Agent-auth hosts can't be used on the phone.

Build it with Android Studio, or:

```bash
cd mobile/android
./gradlew assembleDebug                                   # app/build/outputs/apk/debug
REMVYN_SIGNING=/path/to/signing.properties ./gradlew assembleRelease
./gradlew testDebugUnitTest                               # opens a vault, keys and a password item made by the Go code; TOTP vectors
```

`signing.properties` holds `storeFile`, `storePassword`, `keyAlias` and `keyPassword`; keep it and the keystore out of the repo. `REMVYN_GITHUB_CLIENT_ID` / `REMVYN_GITHUB_APP_SLUG` build in a different GitHub App, like the desktop.

## Passwords

**Passwords** in the sidebar keeps the logins and secrets that aren't SSH credentials: email accounts, websites, API tokens, recovery codes.

- **Logins** have a username, password, website and an optional two-factor secret. Paste the setup key (or `otpauth://` link) a site offers under its QR code and Remvyn shows the current 6-digit code with a countdown.
- **API tokens** and **secure notes** for everything else. Any item can carry extra named fields (a client ID, an app password), each shown or masked.
- New logins get a generated password (20 characters by default, using the system's secure random generator). Change the length or the character sets in the generator.
- Secrets stay hidden until you click **Reveal**, and hide again after 30 seconds. **Copy** buttons put the value on the clipboard straight from the backend, and Remvyn clears a copied secret after 30 seconds (unless you've copied something else since) and when it locks.
- Every field of an item, including its name, is encrypted with the vault key (AES-256-GCM), stored as two sealed blobs: the details shown in lists and the secrets, which are decrypted only when you reveal, copy or edit them. Locking Remvyn makes them unreadable, and they sync to your other devices end-to-end encrypted. AI agents never see them.
- Set a master password to get the full benefit: without one, the vault key is stored on this computer.

## Master password and sync

**Master password.** Set one in Settings → Security. Remvyn then asks for it at launch, after auto-lock (15 minutes idle by default) and after ⌘L. Open terminals keep running while locked, but they get no input, and new connections, background monitoring and sync wait until you unlock. The data key that encrypts your secrets is wrapped with a key derived from the password (Argon2id, 64 MiB, 3 passes) and is only held in memory while unlocked; changing the password re-wraps it without re-encrypting anything. A forgotten password can't be recovered: the lock screen offers to erase local data and start over.

**Sync with GitHub.** Settings → Sync → *Sign in with GitHub*:

1. Remvyn shows a one-time code; approve it on github.com (GitHub's device flow, so there's no client secret and no Remvyn server).
2. Choose an empty **private** repository. If Remvyn can't see one yet, the dialog links to "new repository" and to the app's install page, where you grant access to just that repository.
3. Set (or confirm) your master password. Remvyn creates the vault and uploads everything, encrypted.

On another computer, sign in, choose the same repository and enter the same master password; its local data is merged in, and it adopts that master password.

What's synced: hosts (with saved passwords), keys (with passphrases), groups, snippets, forwarding rules, known hosts and password vault items. Settings and monitoring history stay per device.

**Several vaults, one GitHub account.** Settings → Vaults → *New vault* opens an empty vault next to the one you have, for example to keep work servers apart from personal ones. It stays signed in to the same GitHub account, so Sync goes straight to choosing a repository: pick a new private repository and the vault syncs there, with its own master password. The open vault's name sits at the top left of the window; click it to switch to another vault (it asks first when sessions or forwards are open) or to manage vaults. Each vault has its own hosts, keys, passwords, snippets and settings; switching closes open terminals, file browsers and forwards, and the other vault asks for its own master password. Repositories already used by another vault on this computer are greyed out in the picker. The first vault stays in the data folder; the others live under `vaults/` in it, listed in `vaults.json`. Deleting a vault erases it on this computer only; its copy on GitHub stays.

How it works:
- The repository holds `vault.json` (a random sync key wrapped with your master password) and one file per item under `records/`. Each file is AES-256-GCM encrypted and bound to its path; file names are keyed hashes, so GitHub sees only how many items you have and when they change.
- Remvyn uses the Git Data API directly; no git binary or local clone.
- Each device remembers, per item, the version it last agreed with the repository, so it can tell local edits, remote edits and deletions apart. If both sides edited the same item, the newer edit wins. An edit beats a deletion, so nothing is lost silently.
- Sync runs a couple of seconds after a change, every minute, and when the window comes to the front. Commits that race another device are retried.
- Changing the master password re-wraps the key in the repository; other devices keep syncing and use the new password next time they join.
- "Clear all data" and "Reset" disconnect sync first, so a wipe never propagates.

**The GitHub App.** Builds use the public [remvyn-sync-rajvira10](https://github.com/apps/remvyn-sync-rajvira10) app, so anyone can sign in with their own GitHub account and pick their own private repository. It uses GitHub's device flow, doesn't expire tokens, and asks only for *Repository → Contents: read and write* on the repositories you choose. To use a different app, build it in:

```bash
wails build -ldflags "-X main.githubClientID=Iv23li... -X main.githubAppSlug=your-app-name"
```

or set `REMVYN_GITHUB_CLIENT_ID` and `REMVYN_GITHUB_APP_SLUG`. Users can also enter their own app in Settings → Sync. `REMVYN_GITHUB_WEB` / `REMVYN_GITHUB_API` point Remvyn at GitHub Enterprise.

To try sync locally without GitHub:

```bash
go run ./tools/devgithub        # fake GitHub on 127.0.0.1:2280 with octo/remvyn-vault
REMVYN_GITHUB_WEB=http://127.0.0.1:2280 REMVYN_GITHUB_API=http://127.0.0.1:2280 \
  REMVYN_GITHUB_CLIENT_ID=dev REMVYN_GITHUB_APP_SLUG=remvyn-dev REMVYN_DATA_DIR=/tmp/remvyn-a wails dev
```

## AI agents (Claude Code, Codex and other MCP clients)

Remvyn includes an [MCP](https://modelcontextprotocol.io) server, so Claude Code, Codex or any other MCP client can work on your servers without you putting SSH keys on the machine it runs on or pasting passwords into it.

```text
AI tool ──MCP (stdio)──▶ remvyn mcp ──unix socket (0600)──▶ Remvyn app ──SSH──▶ your servers
```

1. Open **AI agents** in the sidebar, turn on **Allow AI agents**, and switch on the servers agents may use (search finds a server by name, address or user; **On** shows only the ones you've opened). You can also set this while adding or editing a host: **Allow AI agents** in the host editor. Each server is:
   - **Off** (the default): the server is invisible to agents.
   - **Ask first** (what switching it on picks): every action appears in Remvyn with **Deny**, **Allow once** or **Allow for 30 min**. You also get a desktop notification. Unanswered requests are denied after 5 minutes.
   - **Always allow**: actions run without asking.
2. Under **Connect your AI tools**, click **Add** next to each tool you use. Remvyn finds Claude Code, Codex, Gemini CLI, Cursor, Claude Desktop, GitHub Copilot (VS Code), Windsurf and opencode (each shown with its logo), and writes Remvyn into that tool's own MCP config (Claude Code through `claude mcp add`; the others by editing their config file and keeping everything else in it). Restart the tool afterwards. If you move Remvyn, the row says so and **Update** fixes the path. **By hand** shows the command or JSON for doing it yourself, for example:

   ```bash
   claude mcp add --scope user remvyn -- /Applications/Remvyn.app/Contents/MacOS/Remvyn mcp
   codex mcp add remvyn -- /Applications/Remvyn.app/Contents/MacOS/Remvyn mcp
   ```

   Any other MCP client works with the same command (`<path to Remvyn> mcp`) over stdio.
3. Ask your agent something like "check disk space and nginx status on prod-web".

Tools: `list_hosts`, `run_command` (non-interactive, exit code, stdout and stderr, timeout up to 30 minutes), `read_file`, `write_file` (atomic, keeps permissions) and `list_dir`, over SFTP.

Safeguards:

- The agent never receives a password, key or passphrase. Remvyn connects with the vault's credentials and returns only the output.
- An agent alone can never make Remvyn trust a new host key. When you approve an action on a server whose key isn't trusted yet, Remvyn shows you the usual fingerprint check; on "Always allow" servers an unknown key is refused.
- Turning access off, locking Remvyn or auto-lock stops running commands, refuses pending requests and closes agent connections immediately.
- Every action is recorded on the page's **Activity** tab, with its command and output encrypted like your passwords.
- Agents' connections never forward your SSH keys unless you turn on **Agents can use forwarded keys** on the AI agents page, and only to hosts with forwarding on. Even then, every use of a key asks you first, including on "Always allow" servers, so an agent can't use a forwarded key to reach servers you haven't opened to it.
- The socket lives in the data folder and only your user account can open it. Access settings are per device and are never synced.

Remvyn has to be running for agents to reach it; otherwise the agent is told to ask you to open it.

## Run and build

```bash
# prerequisites: Go ≥ 1.26, Node ≥ 20
go install github.com/wailsapp/wails/v2/cmd/wails@latest
wails doctor

wails dev                     # hot-reload development
wails build                   # → build/bin/Remvyn.app (macOS)
wails build -platform darwin/universal   # Intel + Apple Silicon
packaging/linux/build.sh      # Linux x86_64 tarball, built in Docker (Ubuntu 22.04 base)
wails build -platform windows/amd64 -nsis -webview2 download   # Windows exe + installer (needs makensis)
open build/bin/Remvyn.app
```

Set `REMVYN_DATA_DIR` to use a different data folder. The default is the OS config dir plus `/Remvyn`, for example `~/Library/Application Support/Remvyn`.

### A local server to try it against

```bash
go run ./tools/devsshd -addr 127.0.0.1:2223 -user demo -password demo
```

This is the in-process test server: password auth, a tiny shell, SFTP over your real filesystem, and port forwarding. For a full shell, point Remvyn at any OpenSSH server.

## Keyboard shortcuts

On macOS these use ⌘. On Linux and Windows they use Ctrl+Shift, so plain Ctrl+W, Ctrl+K and so on still reach the remote shell.

| Action | Shortcut |
| --- | --- |
| Quick connect / new tab | ⌘T |
| Close tab (or the focused pane) | ⌘W |
| Local terminal | ⌘⌥T |
| Split right / down | ⌘D / ⌘⌥D |
| Focus the pane left / right / above / below | ⌘⌥ + arrow keys |
| Broadcast input to all panes (or all terminals) | ⌘⇧B |
| Accept a command suggestion / one word | → or End / Ctrl+→ |
| List matching past commands | Ctrl+Space |
| Choose / insert a path while typing one; list the current folder on any argument | ↑↓ / Tab |
| Next / previous tab | ⌘] / ⌘[ |
| Vault / tab 1–9 | ⌘0 / ⌘1–9 |
| Copy / paste in terminal | ⌘C / ⌘V (Ctrl+Shift+C/V elsewhere) |
| Find in terminal / clear | ⌘F / ⌘K |
| Server metrics panel | ⌘I |
| Lock Remvyn (with a master password) | ⌘L |
| Next / previous color scheme | ⌘⌥] / ⌘⌥[ |
| Larger / smaller terminal text | ⌘= / ⌘- |
| Settings / shortcuts | ⌘, / ⌘/ |
| Save in the file editor | ⌘S |
| SFTP: select all / copy / cut / paste | ⌘A / ⌘C / ⌘X / ⌘V |
| SFTP: rename / delete | F2 / Delete or ⌘⌫ |
| SFTP: filter this folder | ⌘F |

## Tests

```bash
go test -race ./...
cd frontend && npx tsc -b && npx oxlint src
```

`backend/testutil` runs a real SSH server in-process, so the end-to-end tests need no network or external `sshd`. They cover:

- PTY sessions: banner, input, resize, exit codes.
- Agent forwarding: listing keys, signatures (including RSA SHA-2) only after approval, "once" versus "for this connection", denials, a read-only agent, and settings that a stale form can't change. Against a real server, a shell hops to another SSH login with a key that only exists in Remvyn, and again after reconnecting to its tmux session.
- Persistent sessions: parsing the tmux probe and version checks. Against a real server with tmux (`REMVYN_TMUX_TEST=user:password@host:port`), a session survives a dropped connection, keeps its working directory and variables, replays its scrollback, doesn't rerun the startup command, and is removed when the tab is closed.
- Local shells: output, resize, exit status, closing, refusing duplicate or invalid session IDs, and following `cd` (in nested shells too) for path completion.
- Path completion: the helper shell's folder listing (POSIX sh and BusyBox) agrees with the local one, including hidden files, links to folders, odd names and missing folders; it answers request after request, resolves relative and `~/` folders, and keeps no state between them; a local shell's relative paths follow its `cd`. With `REMVYN_TMUX_TEST`, a tmux session reports the folder it `cd`'d into.
- Command history: encrypted storage, ordering and limits, forgetting, locked and foreign-key vaults, and parsing bash, zsh and fish history files.
- Updates: version comparison, choosing the asset for each platform, checking against a fake GitHub, rejecting a bad or missing checksum, and zip/tar extraction.
- Host-key trust on first use, and changed-key detection and rejection.
- Password flows: required, wrong, saved, and encrypted at rest.
- Key auth with an encrypted key, plus an unauthorized key being refused.
- Encrypted-key import and its passphrase handling.
- Recursive SFTP upload and download, byte-for-byte, plus rename, delete and transfer cancellation.
- File operations: local and remote text editing, copy and move, compress and extract round trips, zip-slip rejection, and shell quoting for remote commands.
- Local, remote and SOCKS forwarding.
- Remote desktops: the VNC WebSocket proxy (refusing a missing or wrong token, carrying binary data both ways, accepting one viewer, closing both ends), the RDP tunnel through the test SSH server, VNC directly and through SSH, ending when the SSH link drops or Remvyn locks, the password never reaching the `.rdp` file or FreeRDP's command line, RDP/VNC hosts refused for SSH-only features, and the new host fields surviving storage, sync and an upgrade of an older database.
- Forward teardown when the connection drops.
- Public-key install.
- Cancelling a connection while its host-key prompt is open.
- Persistence across restarts.
- `~/.ssh/config` import.
- Monitoring:
  - Parsing real-world `/proc`, `df`, Docker and systemd output, including containers and counter resets.
  - Live monitoring that reuses the terminal connection; direct connections, and their errors when credentials or host keys are missing.
  - Container actions and command-injection guards.
  - Background monitoring, history, alerts firing and resolving with notifications, and uptime checks.
  - A blocked notifier never stalls alert evaluation.
- Master password: set, lock, wrong/right unlock, restart locked, change, remove, and reset after a forgotten password.
- Password vault: items encrypted at rest, create/edit/delete, locked while Remvyn is locked, syncing between devices, and TOTP codes against the RFC 6238 vectors.
- AI agents: off by default, "Ask first" approvals and their timeout, never trusting a new host key, the kill switch, blocking while locked, and a full run over MCP.
- Sync, against an in-process fake GitHub (device flow and Git Data API) with two and three devices:
  - Sign-in, denied sign-in, app not installed, inaccessible and public repositories.
  - Creating and joining a vault, wrong vault password, and that nothing readable reaches the repository.
  - Hosts, passwords, keys, forwards and known hosts arriving intact; edits and deletions in both directions; newer-edit-wins conflicts; idle passes making no commits; retrying after a racing push.
  - Sync pausing while locked, password changes, and "clear all data" not propagating.

## Architecture

```text
main.go, app.go        Wails entry point and the bound App facade (dialogs, structured errors)
backend/
  core/                service layer wiring everything together (no Wails dependency)
  sshconn/             dialing, auth methods, keepalive, host-key verification and prompt broker
  terminal/            PTY shell sessions (SSH or local) streaming base64 output events; persistent SSH sessions via tmux;
                       folder listings for path completion through a helper shell per session
  files/               SFTP and local file operations, recursive transfers with progress, remote text
                       editing, copy/move/compress/extract, open with an installed editor
  forward/             -L / -R / SOCKS5 -D forwarding
  remotedesk/          VNC WebSocket proxy, RDP tunnel and launching the system's RDP app
  keys/                key generation, parsing and passphrases
  keyagent/            read-only SSH agent for agent forwarding, asking before each signature
  sshconfig/           ~/.ssh/config parser
  storage/             SQLite (modernc.org/sqlite, pure Go)
  models/              shared data types
  ids/                 ID generation
  security/            AES-256-GCM vault for secrets; master-password key wrapping (Argon2id)
  totp/                two-factor codes (RFC 6238) for password vault items
  vaultsync/           GitHub sync: device-flow sign-in, Git Data API remote, encrypted records, merge engine
  mcp/                 MCP server for AI agents: stdio protocol, `remvyn mcp` bridge, app socket
  mcpclients/          adds Remvyn to installed AI tools' MCP configs (Claude Code, Codex, Gemini CLI, Cursor, …)
  monitor/             agentless metrics collection (script, parser, per-host collectors)
  alerts/              alert rule evaluation, firing and resolving
  uptime/              HTTP/TCP uptime probes
  updater/             self-update from GitHub Releases: check, checksum-verified download, per-platform install and relaunch
  testutil/            in-process SSH server and fake GitHub for tests
tools/devsshd/         run the test server for manual testing
tools/devgithub/       run the fake GitHub for trying sync
packaging/             Linux tarball build (Docker) and Arch PKGBUILD
mobile/android/        Android companion app (Kotlin, Jetpack Compose, JSch)
branding/              logo, app icons and naming research (BRANDING.md)
frontend/src/          React + TypeScript + Tailwind + Zustand UI (xterm.js terminals, noVNC viewer)
```

Terminal tabs stay mounted while hidden, so switching tabs never loses scrollback. The frontend subscribes to a session's output events *before* asking the backend to connect, so the login banner is never missed.

## Security

- Passwords, private keys, key passphrases and password vault items are encrypted with AES-256-GCM before they are written to SQLite. Without a master password, the key lives in a separate `0600` file in the data folder, which protects against leaking the database file but not against someone who can read your home directory. With a master password, the key exists on disk only wrapped by an Argon2id-derived key, and in memory only while unlocked. Host names and other non-secret fields of hosts, keys and snippets are not encrypted; password vault items are encrypted in full, names included.
- Synced data is end-to-end encrypted with a key that only exists wrapped by your master password; GitHub stores ciphertext. Records are authenticated, so tampered or swapped files are rejected, but anyone with write access to the repository could delete synced items (and the deletion would sync); Git history keeps the old versions. The GitHub token and sync key are sealed with the local data key, so they're unusable while Remvyn is locked.
- Host keys are always verified. New hosts need explicit confirmation, and a changed key is flagged and rejected by default.
- Private keys never leave the Go backend; the UI only ever receives public metadata.
- AI agents get no access unless you turn it on and open individual servers. They never receive credentials, can't get a new host key trusted without you, and in "Ask first" mode every action waits for your approval. Output from a server can contain text written to mislead an agent (prompt injection), so prefer "Ask first" for servers that matter.
- With agent forwarding on, anything on that server (including root, or an attacker who controls it) can ask to use your keys while you're connected. Remvyn asks before every use and the private keys never leave it, but only turn forwarding on for servers you trust, and deny requests you didn't expect.
- Updates are only installed if they match the SHA-256 checksum GitHub publishes for the release file, which catches corrupt or swapped downloads. Builds aren't code-signed yet, so this trusts the GitHub repository's releases, the same as downloading by hand.
- Forwarding rules bind to `127.0.0.1` by default, and the UI warns before you bind to other interfaces.
- The VNC viewer's WebSocket listens on `127.0.0.1` behind a random 256-bit token and accepts one connection. An RDP tunnel's local port is open to other programs on this computer while its tab is open, like a forwarding rule. RDP passwords are never written to the `.rdp` file or put on FreeRDP's command line; on Windows, `cmdkey` receives the password as an argument and the credential is removed when the tab closes.

## Platform support

| Platform | Status |
| --- | --- |
| macOS (Apple Silicon) | Built and tested: macOS 26, Go 1.26, Wails 2.17. |
| Linux, including Arch/Omarchy | x86_64 release build (WebKitGTK 4.1, built on Ubuntu 22.04 so it runs on newer distros). Launch-tested in an Arch container; not yet tried on real hardware. |
| Windows | x64 release build (cross-compiled from macOS with an NSIS installer). Not yet tested on real hardware. SSH agent auth is not implemented on Windows. Local terminals use ConPTY, which needs Windows 10 1809 or later. Closing the window quits Remvyn, which stops AI agent access. |

## Known limitations

- No jump hosts / ProxyJump, X11 forwarding or Mosh yet. Agent forwarding only offers keys from Remvyn's keychain (not your system SSH agent), and skips keys whose passphrase isn't saved. Persistent sessions need tmux 3.0+ on the server; without it, a dropped connection still ends the shell. The Android app doesn't use persistent sessions yet. Hosts imported with `ProxyJump` are flagged during import.
- No session logging/recording.
- Sync needs a GitHub account and a private repository for the vault. Same-item conflicts keep the newer edit; there's no field-level merge. Hosts created separately on two devices with the same name are kept as two hosts. No Touch ID unlock yet.
- No team sharing.
- Monitoring only runs while Remvyn is open (no agent or tray mode yet) and supports Linux servers only.
- The "install public key" command assumes a POSIX shell on the server.
- RDP isn't embedded; it opens in the system's Remote Desktop app. Opening it on Windows (`cmdkey`/`mstsc`) and Linux (FreeRDP, Remmina) hasn't been tried on real machines yet. Versions of Remvyn before RDP and VNC support see those hosts as SSH hosts, and editing one there turns it back into an SSH host.

## Contributing

Bug reports, fixes and features are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) for setup, tests and what a pull request needs, and report security problems privately as described in [SECURITY.md](SECURITY.md). Everyone taking part follows the [Code of Conduct](CODE_OF_CONDUCT.md).

## License

[MIT](LICENSE)
