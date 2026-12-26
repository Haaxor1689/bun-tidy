# Bun Tidy (Fork)

Lint and format in VS Code with the `bun lint` and `bun fmt` commands of your project.

This is Haaxor1689's fork of [Bun Tidy](https://github.com/yilmazarmagan/bun-tidy), originally created by Armagan Yilmaz. It is not made, endorsed or supported by the Bun team.

## Features

- **Format:** on save or with **Format Document**. Works for TypeScript, JavaScript, JSON, CSS, SCSS, Less, HTML, Markdown, YAML, TOML, GraphQL, Vue and Svelte.
- **Lint:** problems in TypeScript and JavaScript files while you type.
- **Quick fixes:** fix one problem from the light bulb, or all problems in the file at once.
- **Your configuration:** Bun Tidy runs the Bun on your computer. It discovers Oxc, ESLint, Prettier and Bun configuration files in the workspace.

## Requirements

- Bun 1.5.0 or later. Bun Tidy looks in the `PATH` and then in `~/.bun/bin`.

Formatting works in trusted workspace folders without a `bunfig.toml`. Linting is enabled when the file's directory or an ancestor within the workspace has a Bun `[lint]` section, an Oxlint or ESLint config file, or `eslintConfig` in `package.json`.

```toml
[lint.rules]
eqeqeq = "error"

[fmt]
singleQuote = true
```

For formatting, Bun runs from the file's directory and discovers configuration according to Bun's rules. For linting, it runs from the nearest directory with a lint configuration. Bun determines configuration precedence and supported rules.

## Format and fix on save

Add this to your VS Code settings:

```json
{
  "[typescript]": {
    "editor.defaultFormatter": "haaxor1689.bun-tidy",
    "editor.formatOnSave": true
  },
  "editor.codeActionsOnSave": {
    "source.fixAll.bunTidy": "explicit"
  }
}
```

If other projects use a different formatter, put `editor.defaultFormatter` in the `.vscode/settings.json` of each project.

## Status bar

**✓ Bun Tidy** shows that at least one tool is on for the active file. The tooltip lists the tools. Click the entry to show the output, which has the result and the time of each run.

## Settings

| Setting                 | Default  | Description                                                          |
| ----------------------- | -------- | -------------------------------------------------------------------- |
| `bunTidy.format.enable` | `true`   | Format files with `bun fmt`.                                         |
| `bunTidy.lint.enable`   | `true`   | Show `bun lint` problems.                                            |
| `bunTidy.lint.run`      | `onType` | `onType`: shortly after you stop typing. `onSave`: on open and save. |
| `bunTidy.bunPath`       | empty    | Path of the Bun executable.                                          |

## Commands

- **Bun Tidy: Fix All Lint Problems**
- **Bun Tidy: Show Output**

## Problems

- **Formatting does not run:** select Bun Tidy as the default formatter and check that the file is in a trusted workspace.
- **Linting does not run:** make sure a supported lint configuration exists in the workspace.
- **Bun Tidy is red in the status bar:** click it to show the output. Usually `bunfig.toml` or the file has a syntax error.
- **Restricted Mode:** Bun Tidy does not run in an untrusted workspace, because lint configurations and plugins can run workspace code.

## Development

```sh
bun install
bun run check      # lint, format check, types and unit tests
bun run test:e2e   # tests in a real VS Code, without a window
bun run package    # bun-tidy.vsix
```

## License

[MIT](LICENSE)
