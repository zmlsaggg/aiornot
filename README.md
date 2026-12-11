# AI or Not

A privacy-first browser tool for inspecting **AI-like code-style signals**. Paste source or open a local text/code file; the analysis runs in your browser and never uploads the source.

## What it does
- Supports JavaScript, TypeScript, Python, Go, Rust, Java, C/C++, PHP and plain text samples.
- Shows individual explainable signals instead of an opaque verdict.
- Reports sample size, approximate language detection and a qualitative confidence label.
- Opens local source files up to 100 KB and exports a JSON report.
- No account, API key, server, build step or runtime dependency.

## Run locally
Open `index.html` in a browser or serve this directory with any static HTTP server. The analyzer is in `analyzer.js`.

## Tests
Run `node --test` with Node.js 20+.

## Important limitations
This is an experimental heuristic scanner, **not an AI detector and not a calibrated probability**. Style patterns are weak evidence: human code can trigger them, generated code can avoid them, and formatting/language/framework conventions distort results. A confidence label describes sample size only; it is not confidence about authorship. Never use results for hiring, grading, moderation or other high-stakes decisions.

MIT
