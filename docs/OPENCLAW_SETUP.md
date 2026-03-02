# Using OpenClaw with Feishu

OpenClaw supports Feishu with **WebSocket long connection**, **no ngrok/cloudflared** required for public exposure.

---

## 1. Install OpenClaw

```bash
curl -fsSL https://openclaw.ai/install.sh | bash
```

Or via npm:

```bash
npm install -g @openclaw/cli
```

---

## 2. Install Feishu Plugin

```bash
openclaw plugins install @openclaw/feishu
```

---

## 3. Configure Feishu

### 1. Add Feishu Channel

```bash
openclaw channels add
```

Select **Feishu**, enter your **App ID** and **App Secret** (same as in `.env`).

### 2. Or Edit Config Directly

Edit `~/.openclaw/openclaw.json`:

```json
{
  "channels": {
    "feishu": {
      "enabled": true,
      "dmPolicy": "pairing",
      "accounts": {
        "main": {
          "appId": "cli_yourAppID",
          "appSecret": "yourAppSecret",
          "botName": "Financial Assistant"
        }
      }
    }
  }
}
```

### 3. Feishu Open Platform Configuration

1. **Event Subscription**: Choose **Use long connection to receive events** (WebSocket), add `im.message.receive_v1`
2. **No request URL needed** (no cloudflared required)
3. Same permissions as before: `im:message:receive_v1`, `im:message:send_as_bot`

---

## 4. Connect Financial MCP (Real-time Data)

### 1. Configure mcporter

In `~/.mcporter/mcporter.json`, configure feishu-financial MCP (**args must use absolute path**):

```json
{
  "mcpServers": {
    "feishu-financial": {
      "command": "npx",
      "args": ["tsx", "/absolute/path/openclaw/src/mcp/server.ts"],
      "cwd": "/absolute/path/openclaw",
      "env": {
        "DASHSCOPE_API_KEY": "your-key",
        "AKSHARE_ENABLED": "true",
        "PYTHON_PATH": "/absolute/path/openclaw/.venv/bin/python"
      }
    }
  }
}
```

### 2. Add company-onepager Skill

The project includes `skills/company-onepager/SKILL.md`. Enable in `~/.openclaw/openclaw.json`:

```json
{
  "skills": {
    "load": { "extraDirs": ["/absolute/path/openclaw/skills"] },
    "entries": { "company-onepager": { "enabled": true } }
  }
}
```

### 3. Verify

```bash
mcporter call feishu-financial.get_company_onepager company_name=BYD
```

If JSON is returned, MCP is working. OpenClaw Agent will automatically call it when users @ the bot + company name, returning **AKShare real-time financial data**.

---

## 5. Start

```bash
openclaw gateway
```

Or for first-time setup:

```bash
openclaw onboard
```

---

## 6. Current Approach vs OpenClaw

| Aspect | Current (Self-hosted) | OpenClaw |
|--------|----------------------|----------|
| Feishu integration | Webhook + cloudflared | WebSocket long connection |
| Public exposure | Requires ngrok/cloudflared | Not needed |
| One Pager logic | Direct generator call | Via MCP tools |
| Config complexity | Medium | Requires OpenClaw install |

---

## 7. Optional: Keep Current Approach

The current self-hosted setup works fine and can be kept. If you want to:

- Remove cloudflared dependency
- Use OpenClaw's Agent capabilities
- Add more channels (Telegram, Discord, etc.)

Follow the steps above to migrate to OpenClaw.
