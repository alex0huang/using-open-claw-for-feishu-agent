# OpenClaw Financial MCP Configuration

## Option 1: Via mcporter (Recommended)

OpenClaw manages MCP tools through **mcporter**.

### 1. Create mcporter config

```bash
mkdir -p ~/.mcporter
```

Edit `~/.mcporter/mcporter.json` (create if not exists):

```json
{
  "mcpServers": {
    "feishu-financial": {
      "command": "npx",
      "args": ["tsx", "src/mcp/server.ts"],
      "cwd": "/path/to/openclaw",
      "env": {
        "DASHSCOPE_API_KEY": "sk-your-key",
        "AKSHARE_ENABLED": "true",
        "PYTHON_PATH": "/path/to/openclaw/.venv/bin/python"
      }
    }
  }
}
```

### 2. Environment variables (optional, avoid hardcoding keys)

In `~/.mcporter/mcporter.json` you can use `${VAR}` to reference env vars:

```json
"env": {
  "DASHSCOPE_API_KEY": "${DASHSCOPE_API_KEY}",
  "AKSHARE_ENABLED": "true",
  "PYTHON_PATH": "/path/to/openclaw/.venv/bin/python"
}
```

Then run:
```bash
export DASHSCOPE_API_KEY="sk-your-key"
```

### 3. Install mcporter skill

```bash
openclaw skills install mcporter
# or
openclaw clawdhub install mcporter
```

### 4. Restart gateway

```bash
openclaw gateway restart
```

---

## Option 2: Configure in openclaw.json (if supported)

Some versions may support MCP config under `agents` or `tools` in `~/.openclaw/openclaw.json`. See official docs.

---

## Verify

In OpenClaw TUI or Feishu, ask:

```
Generate Kweichow Moutai's One Pager
```

Or:

```
Use get_company_onepager to look up CATL
```

If the Agent calls the tool and returns, config is successful.
