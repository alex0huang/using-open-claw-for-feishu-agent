# OpenClaw 配置财报 MCP

## 方式一：通过 mcporter（推荐）

OpenClaw 通过 **mcporter** 管理 MCP 工具。

### 1. 创建 mcporter 配置

```bash
mkdir -p ~/.mcporter
```

编辑 `~/.mcporter/mcporter.json`（若不存在则新建）：

```json
{
  "mcpServers": {
    "feishu-financial": {
      "command": "npx",
      "args": ["tsx", "src/mcp/server.ts"],
      "cwd": "/Users/huangjiasheng/Desktop/openclaw",
      "env": {
        "DASHSCOPE_API_KEY": "sk-你的Key",
        "AKSHARE_ENABLED": "true",
        "PYTHON_PATH": "/Users/huangjiasheng/Desktop/openclaw/.venv/bin/python"
      }
    }
  }
}
```

### 2. 配置环境变量（可选，避免硬编码 Key）

在 `~/.mcporter/mcporter.json` 中可用 `${VAR}` 引用环境变量：

```json
"env": {
  "DASHSCOPE_API_KEY": "${DASHSCOPE_API_KEY}",
  "AKSHARE_ENABLED": "true",
  "PYTHON_PATH": "/Users/huangjiasheng/Desktop/openclaw/.venv/bin/python"
}
```

然后执行：
```bash
export DASHSCOPE_API_KEY="sk-你的Key"
```

### 3. 安装 mcporter skill

```bash
openclaw skills install mcporter
# 或
openclaw clawdhub install mcporter
```

### 4. 重启网关

```bash
openclaw gateway restart
```

---

## 方式二：在 openclaw.json 中配置（若支持）

部分版本可能支持在 `~/.openclaw/openclaw.json` 的 `agents` 或 `tools` 下配置 MCP，可参考官方文档。

---

## 验证

在 OpenClaw TUI 或飞书中问：

```
帮我生成贵州茅台的 One Pager
```

或：

```
用 get_company_onepager 工具查一下宁德时代
```

若 Agent 能调用工具并返回，则配置成功。
