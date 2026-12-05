# Cursor CLI harness for Totem

This VS Code extension is a **Totem harness** only. It contributes `cursor-cli` on `contributes.totemHarnesses`. Totem installs it from the Extensions view and starts Cursor's `agent acp` process over ACP. There is no activation code in this package.

## Requirements

- [Cursor CLI](https://cursor.com/docs/cli) on your PATH as `agent`
- Confirm with: `which agent`
- Sign in before chatting: `agent login`

## Install in Totem

1. Pack a vsix (see below) or download a release artifact.
2. In Totem, open **Extensions**.
3. Choose **Install from VSIX…** and pick `totem-cursor-cli-0.1.0.vsix`.
4. On the new chat page, use **Set up a harness…**, pick **Cursor CLI**, choose a logo colour, and complete sign-in when Totem opens a terminal (`agent login`).

## Pack the vsix

```sh
npx --yes @vscode/vsce package
```

## How Totem runs this harness

| Field | Value |
| --- | --- |
| Harness id | `cursor-cli` |
| Program | `agent` |
| Arguments | `acp` |
| Sign-in | `agent login` (run in Totem's terminal during set-up) |

Totem does not ship Cursor. This extension does not bundle the CLI.

## License

MIT. See [LICENSE](LICENSE).