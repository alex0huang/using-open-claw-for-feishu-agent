# OpenClaw Demo Preparation

---

## Quick Reference (1 min before demo)

| Phase | Action | Key Commands/Input |
|-------|--------|-------------------|
| Intro | Describe project | — |
| Feishu | Start service → Send message in Feishu | `pnpm feishu` → `@Financial Assistant Kweichow Moutai` |
| MCP | Cursor chat request | `Get me CATL's One Pager` |
| Wrap-up | Describe implementation | — |

---

## Full Demo Script

### Intro (~30 sec)

> Hi, today I'm demoing the OpenClaw project. It's a Feishu bot plus financial MCP service. The core feature is auto-generating One Pagers for listed companies.
>
> Users just @ the bot in a Feishu group chat and enter a company name to get a structured business overview, financial summary, highlights, and risk analysis. The same capability is also available in Cursor and other IDEs via MCP tools.
>
> I'll demo in two parts: first the Feishu bot, then the MCP tools.

---

### Feishu Demo

> First, start the Feishu service with `pnpm feishu`.
>
> When you see "Feishu bot listening on http://localhost:3000", the service is up.
>
> Open Feishu and go to a group that has the bot. I'll type "@Financial Assistant Kweichow Moutai".
>
> Feishu requires a response within 3 seconds, so we return 200 immediately and generate asynchronously. The user sees the reply in 10–30 seconds.
>
> Here's the generated One Pager: business overview, core products, financial summary, highlights, and risks. With AKShare enabled, financial data comes from East Money.

---

### MCP Demo

> The project has `.cursor/mcp.json` configured; Cursor loads it automatically.
>
> I'll type in chat: "Get me CATL's One Pager".
>
> The AI calls `get_company_onepager` and returns the structured One Pager. You can look up financials without leaving the IDE.
>
> Feishu and MCP share the same `generateOnePager` logic; only the output format differs.

---

### Implementation Summary (~2 min)

> Core is the `generateOnePager` function. If AKShare is enabled, we first call a Python script to fetch East Money financial data, then send company name plus data to the LLM. The LLM outputs business, financials, highlights, and risks in a fixed JSON structure.
>
> On the Feishu side, Express listens on `/feishu/events`. On message events we return 200 first, then asynchronously call the generator and send the result via the Feishu API.
>
> On the MCP side, we use the Model Context Protocol SDK to register two tools. When called, they invoke `generateOnePager` internally.
>
> Design points: shared generation logic for Feishu and MCP; "200 first, then async" for Feishu's 3-second limit; optional AKShare real data vs LLM estimates.

---

## Pre-Demo Checklist

- [ ] Dependencies installed: `npm install`, `pip install -r scripts/requirements.txt`
- [ ] `.env` configured (Feishu App ID/Secret, LLM API Key, AKSHARE_ENABLED)
- [ ] Feishu app published and added to demo group
- [ ] Local service reachable (ngrok for `/feishu/events` if local)
- [ ] Network stable for OpenAI/DashScope and East Money data

### Quick Verify

```bash
pnpm feishu
```
