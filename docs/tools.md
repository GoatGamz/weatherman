# Developer tools

Only what this project needs. All free.

| Tool | What it does | When | Setup |
| --- | --- | --- | --- |
| Context7 MCP | Gives Codex current docs for React, Vite, FastAPI, so it doesn't write outdated code | Now | `codex mcp add context7 -- npx -y @upstash/context7-mcp` |
| Impeccable (design skill) | Design rules and commands (`/audit`, `/polish`) that steer AI away from generic-looking UI | Phase 5-6 | `npx impeccable install --providers=codex --scope=project`, then in Codex `$impeccable init` and approve its hook in `/hooks` |
| Ponytail (Codex plugin) | Makes Codex write only the code a task needs (no extra layers or packages); adds `/ponytail-review` for diffs | Now | `codex plugin marketplace add DietrichGebert/ponytail` then `codex plugin add ponytail@ponytail`, trust its hooks in `/hooks` |
| Playwright MCP | Lets Codex open the app in a real browser, click through it and check phone sizes | Phase 6+ | `codex mcp add playwright -- npx @playwright/mcp@latest` |
| FastAPI /docs | Built-in page to test every backend endpoint by clicking | Phase 7 | Already included: http://localhost:8000/docs |
| MarkItDown | Converts Word/PDF files to Markdown so AI tools can read them (e.g. the assessment .docx) | Once, optional | `pip install 'markitdown[docx]'` then `markitdown file.docx > ASSESSMENT.md` |
| ccusage | Shows how much Codex usage you've spent | Optional | `npx ccusage` |

After adding an MCP server, restart Codex and type `/mcp` to check it is connected.

Skipped on purpose: GitHub MCP (the `gh` CLI already covers it), Figma MCP (free tier is 20 calls a month), Postman (FastAPI /docs is enough), token-saving tools (this project is small; output compressors also remove the explanations you are learning from).

Also checked and skipped (December 2026):

- Taste Skill and Anthropic's frontend-design skill: good, but overlap with Impeccable, and Taste Skill targets marketing websites, not app screens. Use one design skill.
- unslop: rewrites AI-sounding prose, not designs. Maybe for a final README polish.
- Codex plugin for Claude Code / "Claude x Codex loop" skills: two agents reviewing each other; adds cost and hides the learning. Revisit after submission.
- HyperFrames: turns HTML into MP4 videos. The demo video must be a screen recording with your own explanation.
- last30days: researches recent Reddit/X posts; needs paid API keys. Not related to building this app.
