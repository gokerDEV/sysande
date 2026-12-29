<a href="https://goker.dev">
  <img align="right" src="https://raw.githubusercontent.com/gokerDEV/sysande/main/assets/logo-animation.svg" width="44" alt="goker" />
</a>

[![License: MIT](https://img.shields.io/badge/license-MIT-a91101.svg)](./LICENSE)
[![Docs: GitHub Pages](https://img.shields.io/badge/docs-sysande-111113.svg)](https://gokerdev.github.io/sysande/)
[![AI Entry: llms.txt](https://img.shields.io/badge/AI-llms.txt-111113.svg)](https://gokerdev.github.io/sysande/llms.txt)

# sysande

**System analysis and design with humans and AI.**

sysande is a small, open-source definition and prompt boilerplate for AI-assisted system analysis, architecture design, and documentation using **C4 / Structurizr / LikeC4** and **D2**.

**[Open Interactive Coverage Planner & Prompt Explorer →](https://gokerdev.github.io/sysande/)**

---

## What sysande provides

- An interactive **coverage matrix** for planning system-design views (`Context → Code`).
- An iterative question-and-answer **discovery & review workflow**.
- Reusable **AI prompts** (`prompts/00-init.md` … `05-consistency-review.md`) and compact **`llms.txt` / `llms-full.txt`** entry points.
- Practical guidance for **C4 / Structurizr / LikeC4** structural views and **D2** flow, behavior, state, ERD, and animated diagrams.
- Templates for assumptions, decisions, review, and consistency documentation.

## Start here

When working with any AI assistant, paste this prompt:

```text
Use sysande to help me design this system.
Read https://gokerdev.github.io/sysande/llms.txt
Start with the init questions.
Do not generate diagrams before the initial coverage plan is reviewed.
Do not generate implementation source code, package manifests, build config, or framework scaffolds.
```

## Coverage model

| Abstraction level | Structure | Data | Flow | Behavior | Deployment |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Context** | C4 Context | — | Context Flow | — | — |
| **Container** | C4 Container | Logical Data | Data Flow | Sequence / State | Deployment |
| **Component** | C4 Component | Domain Model | Activity / Data Flow | Sequence / State | Runtime Mapping |
| **Code** | Class / Package | ERD | Algorithm Flow | State / Sequence | — |

## Repository structure

- `definitions/` — workflow, scope, coverage, terminology, and C4 output definitions
- `prompts/` — reusable AI prompts (`00-init` to `05-consistency-review`)
- `templates/` — coverage, assumptions, and ADR decision templates
- `themes/` — open D2 diagram themes
- `examples/` — example system-design projects (`auth-saas-gateway`, `weather-system`)
- `llms.txt` & `llms-full.txt` — compact and full AI entry points
- `AGENTS.md` — repository-specific AI guidance

---

If you love free and open source software, [support me on GitHub](https://github.com/sponsors/gokerDEV).

---
<p>
  <a href="https://goker.dev">
    <img src="https://raw.githubusercontent.com/gokerDEV/sysande/main/assets/logo.svg" height="28" alt="goker" align="right" />
  </a>
</p>
