# OpenClaw Feishu Financial One Pager

Feishu (Lark) bot + Financial MCP + Auto-generated listed company One Pagers. In Feishu, @ the bot + company name to get a structured One Pager (business overview, financial summary, highlights, risks).

## Features

- **Feishu Bot**: Receives @ mentions, parses company name, generates and replies with One Pager
- **Financial MCP**: Provides `get_company_onepager` and `get_company_financial_summary` tools, callable from MCP-supported IDEs like Cursor
- **One Pager Generation**: AKShare real financial data + LLM-generated structured summary (business, financials, highlights, risks)

## Quick Start

### 1. Install Dependencies

```bash
cd openclaw
npm install

# For AKShare support, install Python dependencies
pip install -r scripts/requirements.txt
```

### 2. Configure Environment Variables

```bash
cp .env.example .env
# Edit .env with your configuration
```

Required variables:

| Variable | Description |
|----------|-------------|
| `FEISHU_APP_ID` | Feishu app App ID |
| `FEISHU_APP_SECRET` | Feishu app App Secret |
| `FEISHU_VERIFICATION_TOKEN` | Event subscription verification Token |
| `OPENAI_API_KEY` or `DASHSCOPE_API_KEY` | LLM API Key |
| `AKSHARE_ENABLED=true` | Enable AKShare real financial data (requires Python deps) |

### 3. Feishu App Configuration

1. Open [Feishu Open Platform](https://open.feishu.cn) and create a custom app
2. In **Permissions**, enable:
   - Get all messages in group / Get messages where user @ mentions the bot
   - Send messages as app
3. In **Events & Callbacks**:
   - Request URL: `https://your-domain/feishu/events` (use [ngrok](https://ngrok.com) for local dev)
   - Subscribe to event: `im.message.receive_v1`
4. Publish the app and add it to your group chat

### 4. Start the Service

```bash
# Development mode
pnpm dev

# Or start separately
pnpm feishu   # Feishu bot (default port 3000)
pnpm mcp      # MCP service (stdio, for Cursor etc.)
```

### 5. Usage

In a Feishu group chat, @ the bot and enter a listed company name, e.g.:

```
@Financial Assistant Kweichow Moutai
@Financial Assistant CATL
```

The bot will reply with the company's One Pager.

---

## MCP Integration with Cursor

The project includes `.cursor/mcp.json`, or add manually in Cursor settings:

```json
{
  "mcpServers": {
    "feishu-financial": {
      "command": "npx",
      "args": ["tsx", "src/mcp/server.ts"],
      "cwd": "${workspaceFolder}",
      "env": {
        "OPENAI_API_KEY": "your-api-key"
      }
    }
  }
}
```

Restart Cursor to use `get_company_onepager` and `get_company_financial_summary` tools.

---

## Project Structure

```
openclaw/
├── src/
│   ├── index.ts           # Main entry
│   ├── types.ts           # One Pager type definitions
│   ├── feishu/
│   │   └── server.ts      # Feishu bot HTTP service
│   ├── mcp/
│   │   └── server.ts      # Financial MCP service
│   └── onepager/
│       ├── generator.ts   # One Pager generation (LLM + AKShare)
│       ├── akshare.ts     # AKShare data calls
│       └── formatter.ts   # Feishu message formatting
├── scripts/
│   ├── akshare_fetch.py   # AKShare financial data script
│   └── requirements.txt  # Python dependencies
├── .env.example
├── .cursor/mcp.json
├── package.json
└── README.md
```

---

## AKShare Financial Data

When AKShare is enabled, One Pager uses real financial data (East Money) for the financial summary.

1. Install Python deps: `pip install -r scripts/requirements.txt`
2. Set in `.env`: `AKSHARE_ENABLED=true`
3. A-shares only; HK/US stocks require separate extension

---

## Optional: Using OpenClaw

OpenClaw supports Feishu with **WebSocket long connection**, **no cloudflared needed**. See [docs/OPENCLAW_SETUP.md](docs/OPENCLAW_SETUP.md).

---

## FAQ

**Q: Feishu event subscription verification fails?**  
A: Ensure the request URL is publicly accessible and GET `/feishu/events` returns 200.

**Q: Bot doesn't receive messages?**  
A: Check that `im.message.receive_v1` is subscribed and message permissions are granted.

**Q: One Pager generation is slow?**  
A: Feishu requires response within 3 seconds. This implementation returns 200 immediately, then generates and sends asynchronously to meet the requirement.
