# Visual

## Set up and test changes

From the repository root, run:

```powershell
node tools.mjs install
node tools.mjs run test
```

`tools.mjs` uses npm to provision Node.js 24.24.0 and pnpm 10.34.10 in your user cache, then runs the requested pnpm command. You need Node.js and npm available on `PATH` for the first run.

To run the full project checks before sharing a change:

```powershell
node tools.mjs run check
```

`check` runs build, lint, architecture, tests, and formatting checks.

## View the page

There is no browser app or development server in this repository yet, so there is no page to open. The root package currently provides the project checks above; a page launch command can be added once the app is in this repository.
