# AI or Not
A privacy-first browser code signal analyzer. Paste a snippet and get an explainable **AI-like pattern score**.

- Runs locally; source code is never uploaded.
- Heuristics for generic naming, repetitive lines, comment patterns, uniform formatting and boilerplate error handling.
- Signal-by-signal explanations.
- No account, API key, build step or runtime dependency.

Open `index.html` or serve this folder with any static HTTP server.

**Limitations:** This is not proof of AI authorship and not a calibrated probability. Human code can trigger the same heuristics; generated code can avoid them. Results are weak for short snippets and framework boilerplate. Do not use for hiring, grading, moderation or other high-stakes decisions.

MIT
