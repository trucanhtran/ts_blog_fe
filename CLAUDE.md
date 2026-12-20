@AGENTS.md

## Claude Code notes

- The project rules are in `AGENTS.md` above; follow them for every change.
- Before opening or merging a pull request, run the project's review skill on the diff:
  `/ts-review` (defined in `.claude/skills/ts-review/SKILL.md`).
- The owner writes in Vietnamese: answer in Vietnamese, but keep code, commits, PRs and Jira
  issues in English.
- To check UI changes, run `npm run dev` and open http://localhost:3001 in a browser; test both
  mock mode and real-API mode when the change touches data.
- Jira and Confluence are reached through the Atlassian MCP server when it is configured
  (`claude mcp add --transport http -s user atlassian https://mcp.atlassian.com/v2/mcp`).
