# Issue Tracker: GitHub

Issues and specs for Moko Store live in `monkotto-dev/moko-store` GitHub Issues, accessed via `gh` CLI (authenticated as `monkotto-dev`) or the `github-monkotto` MCP server.

## Conventions
- **Create an issue:** `gh issue create --repo monkotto-dev/moko-store --title "..." --body "..."`
- **Read an issue:** `gh issue view <number> --repo monkotto-dev/moko-store --comments`
- **List open issues:** `gh issue list --repo monkotto-dev/moko-store --state open --json number,title,labels`
- **Apply labels:** `gh issue edit <number> --repo monkotto-dev/moko-store --add-label "..."`
