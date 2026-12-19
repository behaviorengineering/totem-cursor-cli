# Cursor CLI harness for Totem

This VS Code extension is a **Totem harness** only. It contributes `cursor-cli` on `contributes.totemHarnesses`. Totem installs it from the Extensions view, pins the Cursor CLI into this extension's `pin/` folder, and starts `agent acp` over ACP.

## Requirements

- Network for the pinned CLI install (Totem runs this during **Set up a harness…**)
- Cursor CLI sign-in: `agent login` on your PATH after pin, or the pinned `pin/bin/agent login`

## Install in Totem

1. Pack a vsix (see below) or download a release artifact.
2. In Totem, open **Extensions**.
3. Choose **Install from VSIX…** and pick `totem-cursor-cli-0.1.0.vsix`.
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
| Sign-in | `./scripts/ensure-and-login.js` (pins CLI, then `agent login` when available) |
| Ready | `.totem-cli-ready` on the extension folder |

Totem does not ship Cursor. The CLI is installed under `pin/` during set-up.

## License

MIT. See [LICENSE](LICENSE).