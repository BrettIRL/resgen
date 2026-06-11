# resgen

This is resgen, it's a cli to generate my resume. Why? Well, why not? It's more fun this way. 😉

## Install

Requires Node 24+ and pnpm.

```sh
pnpm install
```

This downloads Chromium for Puppeteer and builds `dist/`.

## Usage

Typical flow: `scaffold` → edit `data.json` → `preview` while you iterate → `validate` to catch regressions, then `generate` for the final PDF.

Four subcommands, all with sensible defaults so flags are optional. Run `resgen <command> --help` for the per-command flag list.

### `resgen generate`

Render `data.json` through `template.ejs` and write the result. PDF output goes through Puppeteer. HTML output is the raw rendered markup.

Flags:

- `-d, --data <file>` — resume data (default: `data.json`)
- `-t, --template <file>` — EJS template (default: `template.ejs`)
- `-o, --output <file>` — output path; if it has no extension, `--filetype` is appended (default: `resume`)
- `-f, --filetype <pdf|html>` — output format (default: `pdf`)
- `-O, --open` — open the output in the system's default viewer after writing (default: `false`)

Examples:

```sh
resgen generate                 # write resume.pdf
resgen generate -f html         # write resume.html
resgen generate -o ~/documents/resumt.pdf # custom output path
resgen generate -O              # render and open resume.pdf
```

### `resgen preview`

Start a preview server.

Flags:

- `-d, --data <file>` — resume data (default: `data.json`)
- `-t, --template <file>` — EJS template (default: `template.ejs`)
- `-p, --port <number>` — port to listen on (default: `3000`)

Example:

```sh
resgen preview            # http://localhost:3000
resgen preview -p 8080    # custom port
```

### `resgen scaffold`

Write a barebones `data.json` you can edit to start a new resume. The placeholder conforms to the `Resume` schema, so `resgen validate` will pass on it out of the box.

Flags:

- `-o, --output <file>` — where to write (default: `data.json`)

### `resgen validate`

Schema-check `data.json` against the `Resume` interface. With `-t/--template`, also dry-runs the EJS render to catch template-time errors.

Flags:

- `-d, --data <file>` — resume data (default: `data.json`)
- `-t, --template <file>` — also dry-run the EJS render (optional)

Examples:

```sh
resgen validate                  # schema check only
resgen validate -t template.ejs  # schema + render check
```
