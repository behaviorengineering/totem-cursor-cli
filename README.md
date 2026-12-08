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