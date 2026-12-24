# Cursor CLI harness for Totem

This VS Code extension is a **Totem harness** only. It contributes `cursor-cli` on `contributes.totemHarnesses`. Totem installs it from the Extensions view, pins the Cursor CLI into this extension's `pin/` folder, and starts `agent acp` over ACP.

## Requirements

- Network for the pinned CLI install (Totem runs this during **Set up a harness…**)
- Cursor CLI sign-in: `agent login` on your PATH after pin, or the pinned `pin/bin/agent login`

## Install in Totem

1. Pack a vsix (see below) or download a release artifact.
2. In Totem, open **Extensions**.
3. Choose **Install from VSIX…** and pick `totem-cursor-cli-0.1.2.vsix`.
4. On the new chat page, use **Set up a harness…**, pick **Cursor CLI**, choose a logo colour, and complete sign-in when Totem opens a terminal (`scripts/ensure-and-login.js`).

## Install the Cursor CLI by system

Totem runs the install for you during **Set up a harness…**. If it fails, or you want to do it yourself, follow the section for your system, then choose **Set up a harness…** again and sign in.

### macOS and Linux

Run this in a terminal:

```sh
curl -fsSL https://cursor.com/install | bash
```

The installer puts the CLI under `~/.local/share/cursor-agent`. The extension links the newest build into its `pin/bin/agent`. To sign in without Totem, run `agent login`.

### Windows

Not supported yet. The extension installs with `bash` and `curl`, so on Windows it stops and says so. Use Totem on macOS or Linux for this harness.

## Pack the vsix

```sh
npx --yes @vscode/vsce package
```

## Run unit tests

```sh
npm install --save-dev mocha chai ts-node typescript @types/mocha @types/chai
npm test
```

Real `ensureCli` tests need network unless `TOTEM_SKIP_CLI_ENSURE=1` (they skip curl install).

## How Totem runs this harness

| Field | Value |
| --- | --- |
| Harness id | `cursor-cli` |
| Program | `./wrapper.js` |
| Arguments | `acp` |
| Sign-in | `./scripts/ensure-and-login.js` (pins CLI, then `agent login` when available; hands the sign-in link to `BROWSER` when it is set) |
| Status | `./scripts/status.js` (`agent status --format json`, printed as `{ "signedIn": ..., "account": ... }`) |
| Sign out | `./scripts/sign-out.js` (`agent logout`) |
| Instance folder | `TOTEM_CURSOR_HOME` |
| Ready | `.totem-cli-ready` on the extension folder |

### Each instance signs in on its own

Cursor keeps its sign-in in the Keychain under one fixed name, so two accounts cannot sit side by side there. For a named instance, Totem sets `TOTEM_CURSOR_HOME` to the instance's folder, and the wrapper and the scripts run Cursor with:

- `HOME` set to a `home` folder inside the instance's folder, holding a link to each entry of your real home, so git, gh and ssh still find their settings
- a `.cursor` folder of its own in that home, linking to your real `~/.cursor` except `auth.json`
- `AGENT_CLI_CREDENTIAL_STORE=file`, so Cursor keeps the instance's sign-in in that `auth.json`

The default instance has no folder, so it keeps your real home and the Keychain sign-in.

When `BROWSER` is set, the sign-in script runs `agent login` with `NO_OPEN_BROWSER=1` and passes the link Cursor prints to `BROWSER`, since Cursor ignores `BROWSER` itself. Totem uses this to open each instance's sign-in in a browser of its own.

### Chat folders are trusted

Cursor asks you to trust a folder before it works there, and it cannot ask while Totem runs it in the background. The wrapper starts `agent --trust acp`, so **every folder you chat in is trusted without asking**. Cursor then uses that folder's own settings, so open only folders whose contents you trust.

Totem does not ship Cursor. The CLI is installed under `pin/` during set-up.

## License

MIT. See [LICENSE](LICENSE).