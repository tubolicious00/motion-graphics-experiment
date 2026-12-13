# Codex skills

Repository skills live under [`.agents/skills/`](.agents/skills/). Open this repository as the workspace in a new Codex Cloud chat so Codex can discover them. Name a skill in the prompt with `$skill-name`, or use the skill picker when available. The `name` in each `SKILL.md` is the invocation name. For example, invoke `$design-taste-frontend` from the `taste-skill` folder and `$ui-ux-pro-max` from the `ui-ux-promax` folder.

Read the chosen skill's `SKILL.md` before using it. Resolve its relative paths from that folder and follow the task's requirements and any nearer `AGENTS.md`. Use the skill's own setup instructions and included manifests or lockfiles. A checked-out skill can still require a browser, FFmpeg, Node.js, Python, an application such as After Effects, or an authenticated plugin. Use the dependency versions and runtime documented by that skill. Start from the repository copy when following older examples that use a home-directory skill path.

| Task | Starting skills |
| --- | --- |
| Automation ERA reels and project spotlights | `$automationera-reel-template`, `$automationera-motion-v2`, `$project-spotlight-extractor` |
| Motion graphics and video editing | `$motion-design`, `$remotion-best-practices`, `$hyperframes`, `$video-shotcraft`, `$short-form-edit` |
| Openly licensed images and audio | `$openverse` |
| Brand, UI and web design | `$brand`, `$design-system`, `$frontend-design`, `$impeccable` |
| Planning, debugging and review | `$brainstorming`, `$systematic-debugging`, `$requesting-code-review`, `$verification-before-completion` |
| Skill discovery and maintenance | `$find-skills`, `$writing-skills` |

Keep each skill's scripts, references, assets, license notices, and dependency files together when updating it. Supply API keys and tokens through Codex Cloud environment secrets or authorized service connections. Before committing an update, check the staged files for credentials, local configuration, generated caches, and private material.
