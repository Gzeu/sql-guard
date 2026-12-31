# SQL Guard

[![CI](https://github.com/gzeu/sql-guard/actions/workflows/ci.yml/badge.svg)](https://github.com/gzeu/sql-guard/actions/workflows/ci.yml)
[![Node.js 20+](https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Zero dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)](package.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

> Lint SQL migration scripts for destructive statements, unbounded writes and SELECT * before deployment.

![Workbench](assets/screenshot-desktop.png)

_Interactive workbench — open `index.html` or enable GitHub Pages._

## Features

- Flags DROP/TRUNCATE and unscoped DELETE or UPDATE
- Detects SELECT * and unbounded ALTER TABLE patterns
- Reports statement line numbers and a strict CI gate
- Offline browser workbench with copy/download

## Quick start

```bash
git clone https://github.com/gzeu/sql-guard.git
cd sql-guard
npm test
node cli.js --help
```

## Usage

Analyze a file or stdin (text or JSON):

```bash
node cli.js sample.txt
node cli.js - --json < input.txt
node cli.js sample.txt --strict
```

Exit code is `1` in `--strict` mode when a `high` severity finding is present, otherwise `0`.

### CLI

```bash
node cli.js <path|-> [--json] [--strict] [--max-lines N]
```

### Library API

```js
import { analyze, formatText, formatJson } from "./src/core.js";

const report = analyze(sampleText);
console.log(formatText(report));
console.log(formatJson(report));
```

## Browser workbench

Open `index.html` locally (or enable GitHub Pages) for the interactive, offline workbench. No data leaves your browser.

## Development

```bash
npm test
```

## License

MIT — see [LICENSE](LICENSE). Security policy: [SECURITY.md](SECURITY.md).

---

## Related local-first tools

- [config-diff](https://github.com/Gzeu/config-diff)
- [env-hygiene](https://github.com/Gzeu/env-hygiene)
- [commit-guard](https://github.com/Gzeu/commit-guard)

Built as part of the local-first, zero-dependency toolkit family: deterministic CLI + browser workbench, no accounts or API keys.
